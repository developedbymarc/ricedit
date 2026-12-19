import { randomUUID, timingSafeEqual } from "node:crypto";
import { Router } from "express";
import type { Request } from "express";
import { parseCookie } from "cookie";
import { z } from "zod";
import { prisma } from "../configuration/Database.ts";
import { Environment } from "../configuration/Environment.ts";
import { validateSchema } from "../middleware/validateSchema.ts";
import { AccessTokenService } from "../services/application_services/AccessTokenService.ts";
import { OTPService } from "../services/application_services/OTPService.ts";
import { PasswordService } from "../services/application_services/PasswordService.ts";
import { RefreshTokenService } from "../services/application_services/RefreshTokenService.ts";
import { EmailService } from "../services/external_services/EmailService.ts";
import { actionFailure, actionSuccess } from "../utils/actionResult.ts";
import { clearAuthCookies, setAuthCookies } from "../utils/authCookies.ts";

const router = Router();
const accessTokenService = new AccessTokenService(
  Environment.accessTokenSecret,
  Environment.accessTokenTtlSeconds,
);
const refreshTokenService = new RefreshTokenService(Environment.refreshTokenSecret);
const otpService = new OTPService(Environment.refreshTokenSecret);
const passwordService = new PasswordService();
const emailService = new EmailService({
  host: Environment.smtpHost,
  port: Environment.smtpPort,
  secure: Environment.smtpSecure,
  user: Environment.smtpUser,
  password: Environment.smtpPassword,
  from: Environment.smtpFrom,
});

const emailSchema = z.email().trim().max(320);
const passwordSchema = z.string().min(6).max(128);
const signUpSchema = z
  .strictObject({
    userName: z.string().trim().min(2).max(24),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
const signInSchema = z.strictObject({
  email: emailSchema,
  password: z.string().min(1).max(128),
});
const changePasswordSchema = z
  .strictObject({
    currentPassword: z.string().min(1).max(128),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
const requestResetSchema = z.strictObject({ email: emailSchema });
const confirmResetSchema = z
  .strictObject({
    email: emailSchema,
    otp: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{6}$/),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SessionResult = {
  accessToken: string;
  accessTokenId: string;
  accessExpiresAt: Date;
  refreshToken: string;
  refreshTokenId: string;
};

function createSessionTokens(userId: string): SessionResult & { familyId: string } {
  const access = accessTokenService.issue(userId);
  const refresh = refreshTokenService.issue();
  return {
    accessToken: access.token,
    accessTokenId: access.jti,
    accessExpiresAt: access.expiresAt,
    refreshToken: refresh.token,
    refreshTokenId: randomUUID(),
    familyId: randomUUID(),
  };
}

function requestMetadata(req: Request) {
  return {
    ipAddress: (req.ip || "unknown").slice(0, 45),
    userAgent: (req.get("user-agent") || "unknown").slice(0, 256),
  };
}

function safeUser(user: {
  id: string;
  userName: string;
  email: string;
  bio: string;
}) {
  return { id: user.id, userName: user.userName, email: user.email, bio: user.bio };
}

function constantTimeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left, "hex");
  const rightBuffer = Buffer.from(right, "hex");
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error !== null &&
    typeof error === "object" &&
    "code" in error &&
    error.code === "P2002"
  );
}

function setSessionCookies(res: Parameters<typeof setAuthCookies>[0], session: SessionResult) {
  setAuthCookies(res, session.accessToken, session.refreshToken);
}

async function saveSession(
  userId: string,
  session: SessionResult & { familyId: string },
  metadata: ReturnType<typeof requestMetadata>,
  isPersistent: boolean,
) {
  const now = new Date();
  const refreshExpiresAt = new Date(
    now.getTime() + Environment.refreshTokenTtlSeconds * 1000,
  );
  await prisma.$transaction([
    prisma.accessToken.create({
      data: {
        jti: session.accessTokenId,
        userId,
        familyId: session.familyId,
        createdAt: now,
        expiresAt: session.accessExpiresAt,
      },
    }),
    prisma.refreshToken.create({
      data: {
        id: session.refreshTokenId,
        userId,
        familyId: session.familyId,
        tokenHash: refreshTokenService.hash(session.refreshToken),
        isPersistent,
        createdAt: now,
        expiresAt: refreshExpiresAt,
        ...metadata,
      },
    }),
  ]);
}

router.post(
  "/sign-up",
  validateSchema(signUpSchema),
  async (req, res) => {
    const input = signUpSchema.parse(req.body);
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { normalizedEmail } });
    if (existing) {
      res
        .status(409)
        .json(actionFailure("An account with this email already exists"));
      return;
    }

    let user;
    try {
      user = await prisma.user.create({
        data: {
          userName: input.userName,
          email: input.email.trim(),
          normalizedEmail,
          passwordHash: await passwordService.hash(input.password),
          bio: "",
        },
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        res
          .status(409)
          .json(actionFailure("An account with this email already exists"));
        return;
      }
      throw error;
    }
    res.status(201).json(actionSuccess({ user: safeUser(user) }));
  },
);

router.post(
  "/sign-in",
  validateSchema(signInSchema),
  async (req, res) => {
    const input = signInSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { normalizedEmail: input.email.trim().toLowerCase() },
    });
    if (!user || !(await passwordService.verify(input.password, user.passwordHash))) {
      res.status(401).json(actionFailure("Email or password incorrect"));
      return;
    }

    const session = createSessionTokens(user.id);
    await saveSession(user.id, session, requestMetadata(req), true);
    setSessionCookies(res, session);
    res.json(actionSuccess({ user: safeUser(user) }));
  },
);

router.post("/refresh", async (req, res) => {
  const refreshToken = parseCookie(req.headers.cookie ?? "").refreshToken;
  if (!refreshToken) {
    clearAuthCookies(res);
    res.status(401).json(actionFailure("Unauthorized"));
    return;
  }

  const tokenHash = refreshTokenService.hash(refreshToken);
  const rotated = await prisma.$transaction(async (tx) => {
    const current = await tx.refreshToken.findFirst({ where: { tokenHash } });
    if (!current) return null;

    const now = new Date();
    if (current.revokedAt || current.expiresAt <= now) {
      await tx.refreshToken.updateMany({
        where: { familyId: current.familyId, revokedAt: null },
        data: { revokedAt: now },
      });
      await tx.accessToken.updateMany({
        where: { familyId: current.familyId, revokedAt: null },
        data: { revokedAt: now },
      });
      return null;
    }

    const claimed = await tx.refreshToken.updateMany({
      where: { id: current.id, revokedAt: null, expiresAt: { gt: now } },
      data: { revokedAt: now },
    });
    if (claimed.count !== 1) {
      await tx.refreshToken.updateMany({
        where: { familyId: current.familyId, revokedAt: null },
        data: { revokedAt: now },
      });
      await tx.accessToken.updateMany({
        where: { familyId: current.familyId, revokedAt: null },
        data: { revokedAt: now },
      });
      return null;
    }

    const access = accessTokenService.issue(current.userId);
    const nextRefresh = refreshTokenService.issue();
    const nextId = randomUUID();
    const nextExpiresAt = new Date(
      now.getTime() + Environment.refreshTokenTtlSeconds * 1000,
    );
    await tx.refreshToken.create({
      data: {
        id: nextId,
        userId: current.userId,
        familyId: current.familyId,
        replacedById: null,
        tokenHash: nextRefresh.tokenHash,
        isPersistent: current.isPersistent,
        createdAt: now,
        expiresAt: nextExpiresAt,
        ...requestMetadata(req),
      },
    });
    await tx.refreshToken.update({
      where: { id: current.id },
      data: { replacedById: nextId },
    });
    await tx.accessToken.create({
      data: {
        jti: access.jti,
        userId: current.userId,
        familyId: current.familyId,
        createdAt: now,
        expiresAt: access.expiresAt,
      },
    });
    return {
      accessToken: access.token,
      accessTokenId: access.jti,
      accessExpiresAt: access.expiresAt,
      refreshToken: nextRefresh.token,
      refreshTokenId: nextId,
    };
  });

  if (!rotated) {
    clearAuthCookies(res);
    res.status(401).json(actionFailure("Unauthorized"));
    return;
  }
  setSessionCookies(res, rotated);
  res.json(actionSuccess(null));
});

router.post("/log-out", async (req, res) => {
  const now = new Date();
  const familyIds = new Set<string>();
  const refreshToken = parseCookie(req.headers.cookie ?? "").refreshToken;
  if (refreshToken) {
    const token = await prisma.refreshToken.findFirst({
      where: { tokenHash: refreshTokenService.hash(refreshToken) },
      select: { familyId: true },
    });
    if (token) familyIds.add(token.familyId);
  }
  if (req.auth) familyIds.add(req.auth.tokenFamilyId);

  if (familyIds.size > 0) {
    await prisma.$transaction([
      prisma.refreshToken.updateMany({
        where: { familyId: { in: [...familyIds] }, revokedAt: null },
        data: { revokedAt: now },
      }),
      prisma.accessToken.updateMany({
        where: { familyId: { in: [...familyIds] }, revokedAt: null },
        data: { revokedAt: now },
      }),
    ]);
  }

  clearAuthCookies(res);
  res.json(actionSuccess(null));
});

router.post(
  "/reset-password",
  validateSchema(requestResetSchema),
  async (req, res) => {
    const input = requestResetSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { normalizedEmail: input.email.trim().toLowerCase() },
    });
    if (user) {
      const { token, tokenHash } = otpService.issue();
      const now = new Date();
      const expiresAt = new Date(
        now.getTime() + Environment.passwordResetOtpTtlSeconds * 1000,
      );
      await prisma.$transaction([
        prisma.passwordResetOtp.updateMany({
          where: { userId: user.id, consumedAt: null },
          data: { consumedAt: now },
        }),
        prisma.passwordResetOtp.create({
          data: { userId: user.id, tokenHash, createdAt: now, expiresAt },
        }),
      ]);
      try {
        await emailService.sendPasswordResetOtp(user.email, token);
      } catch (error) {
        await prisma.passwordResetOtp.updateMany({
          where: { userId: user.id, tokenHash, consumedAt: null },
          data: { consumedAt: new Date() },
        });
        throw error;
      }
    }
    res.status(202).json(
      actionSuccess({
        message:
          "If an account exists for this email, a password reset code has been sent.",
      }),
    );
  },
);

router.post(
  "/confirm-password-reset",
  validateSchema(confirmResetSchema),
  async (req, res) => {
    const input = confirmResetSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { normalizedEmail: input.email.trim().toLowerCase() },
    });
    if (!user) {
      res.status(400).json(actionFailure("Invalid or expired reset code"));
      return;
    }

    const now = new Date();
    const activeOtps = await prisma.passwordResetOtp.findMany({
      where: {
        userId: user.id,
        consumedAt: null,
        expiresAt: { gt: now },
        attemptCount: { lt: 5 },
      },
      orderBy: { createdAt: "desc" },
    });
    const submittedHash = otpService.hash(input.otp);
    const matchingOtp = activeOtps.find((otp) =>
      constantTimeEqual(otp.tokenHash, submittedHash),
    );
    if (!matchingOtp) {
      const latestOtp = activeOtps[0];
      if (latestOtp) {
        await prisma.passwordResetOtp.update({
          where: { id: latestOtp.id },
          data: {
            attemptCount: { increment: 1 },
            ...(latestOtp.attemptCount >= 4 ? { consumedAt: now } : {}),
          },
        });
      }
      res.status(400).json(actionFailure("Invalid or expired reset code"));
      return;
    }

    const passwordHash = await passwordService.hash(input.newPassword);
    const reset = await prisma.$transaction(async (tx) => {
      const consumed = await tx.passwordResetOtp.updateMany({
        where: {
          id: matchingOtp.id,
          consumedAt: null,
          expiresAt: { gt: now },
          attemptCount: { lt: 5 },
        },
        data: { consumedAt: now },
      });
      if (consumed.count !== 1) return false;

      await tx.user.update({
        where: { id: user.id },
        data: { passwordHash },
      });
      await tx.passwordResetOtp.updateMany({
        where: { userId: user.id, consumedAt: null },
        data: { consumedAt: now },
      });
      await tx.refreshToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: now },
      });
      await tx.accessToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: now },
      });
      return true;
    });
    if (!reset) {
      res.status(400).json(actionFailure("Invalid or expired reset code"));
      return;
    }
    clearAuthCookies(res);
    res.json(actionSuccess(null));
  },
);

router.post(
  "/change-password",
  validateSchema(changePasswordSchema),
  async (req, res) => {
    const input = changePasswordSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user || !(await passwordService.verify(input.currentPassword, user.passwordHash))) {
      res.status(400).json(actionFailure("Current password is incorrect"));
      return;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await passwordService.hash(input.newPassword) },
    });
    res.json(actionSuccess(null));
  },
);

export default router;
