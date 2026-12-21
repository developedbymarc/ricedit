import cors from "cors";
import express, { type Express, type Request, type Response } from "express";
import multer from "multer";
import { prisma } from "./configuration/Database.ts";
import { objectStorage } from "./configuration/ObjectStorage.ts";
import { Environment } from './configuration/Environment.ts';
import { decodeJwt } from "./middleware/auth.ts";
import authRouter from "./routes/auth.ts";
import optionsRouter from "./routes/options.ts";
import profileRouter from "./routes/profile.ts";
import setupRouter from "./routes/setup.ts";
import { actionFailure, actionSuccess } from "./utils/actionResult.ts";

const app: Express = express();
app.use((req, res, next) => {
  const origin = req.get("origin");
  if (origin && origin !== Environment.corsOrigin) {
    res.status(403).json(actionFailure("Origin is not allowed"));
    return;
  }
  next();
});
app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, !origin || origin === Environment.corsOrigin);
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(decodeJwt);

app.get("/", (_req: Request, res: Response) => {
  res.json(actionSuccess({ message: "ricedit API" }));
});

app.use("/auth", authRouter);
app.use("/options", optionsRouter);
app.use("/profile", profileRouter);
app.use("/setup", setupRouter);

app.use((_req, res) => {
  res.status(404).json(actionFailure("Not found"));
});

app.use(
  (
    error: unknown,
    req: Request,
    res: Response,
    _next: (error?: unknown) => void,
  ) => {
    console.error("[http] request failed", {
      method: req.method,
      path: req.path,
      error,
    });
    const uploadError =
      error instanceof multer.MulterError ? error : undefined;
    let statusCode = 500;
    if (uploadError) {
      statusCode = uploadError.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    } else if (
      error !== null &&
      typeof error === "object" &&
      "status" in error &&
      typeof error.status === "number" &&
      error.status >= 400 &&
      error.status < 600
    ) {
      statusCode = error.status;
    }
    const message =
      uploadError?.code === "LIMIT_FILE_SIZE"
        ? "Thumbnail file is too large"
        : uploadError
          ? "Invalid thumbnail upload"
        : statusCode < 500
          ? "Invalid request"
          : "Internal server error";
    res.status(statusCode).json(actionFailure(message));
  },
);

await objectStorage.ensurePublicBucket();

const server = app.listen(Environment.port, "0.0.0.0");
server.on("close", () => void prisma.$disconnect());
