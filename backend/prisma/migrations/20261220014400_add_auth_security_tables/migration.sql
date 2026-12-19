CREATE TABLE "AccessToken" (
    "jti" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "familyId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "revokedAt" TIMESTAMPTZ,

    CONSTRAINT "AccessToken_pkey" PRIMARY KEY ("jti")
);

CREATE TABLE "PasswordResetOtp" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" VARCHAR(64) NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "consumedAt" TIMESTAMPTZ,

    CONSTRAINT "PasswordResetOtp_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AccessToken_userId_expiresAt_idx" ON "AccessToken"("userId", "expiresAt");
CREATE INDEX "PasswordResetOtp_userId_expiresAt_idx" ON "PasswordResetOtp"("userId", "expiresAt");
CREATE INDEX "AccessToken_familyId_idx" ON "AccessToken"("familyId");
CREATE UNIQUE INDEX "Distro_normalizedName_key" ON "Distro"("normalizedName");
CREATE UNIQUE INDEX "DEWM_normalizedName_key" ON "DEWM"("normalizedName");
CREATE UNIQUE INDEX "Shell_normalizedName_key" ON "Shell"("normalizedName");
CREATE UNIQUE INDEX "Terminal_normalizedName_key" ON "Terminal"("normalizedName");
CREATE UNIQUE INDEX "QueueStatus_normalizedName_key" ON "QueueStatus"("normalizedName");
CREATE UNIQUE INDEX "Verdict_normalizedName_key" ON "Verdict"("normalizedName");
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");

ALTER TABLE "AccessToken" ADD CONSTRAINT "AccessToken_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PasswordResetOtp" ADD CONSTRAINT "PasswordResetOtp_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
