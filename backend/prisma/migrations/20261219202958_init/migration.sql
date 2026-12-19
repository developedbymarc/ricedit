-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "userName" VARCHAR(24) NOT NULL,
    "bio" VARCHAR(120) NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "normalizedEmail" VARCHAR(320) NOT NULL,
    "passwordHash" VARCHAR(256) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Distro" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(128) NOT NULL,
    "normalizedName" VARCHAR(128) NOT NULL,

    CONSTRAINT "Distro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DEWM" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(128) NOT NULL,
    "normalizedName" VARCHAR(128) NOT NULL,

    CONSTRAINT "DEWM_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Shell" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(128) NOT NULL,
    "normalizedName" VARCHAR(128) NOT NULL,

    CONSTRAINT "Shell_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Terminal" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(128) NOT NULL,
    "normalizedName" VARCHAR(128) NOT NULL,

    CONSTRAINT "Terminal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QueueStatus" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(64) NOT NULL,
    "normalizedName" VARCHAR(64) NOT NULL,

    CONSTRAINT "QueueStatus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Verdict" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(32) NOT NULL,
    "normalizedName" VARCHAR(32) NOT NULL,

    CONSTRAINT "Verdict_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefreshToken" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "familyId" TEXT NOT NULL,
    "replacedById" TEXT,
    "tokenHash" VARCHAR(128) NOT NULL,
    "isPersistent" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "revokedAt" TIMESTAMPTZ,
    "ipAddress" VARCHAR(45) NOT NULL,
    "userAgent" VARCHAR(256) NOT NULL,

    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Setup" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "ownerId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "repoUrl" TEXT NOT NULL,
    "thumbnailBlobPath" TEXT NOT NULL,
    "distroId" INTEGER NOT NULL,
    "dewmId" INTEGER NOT NULL,
    "shellId" INTEGER NOT NULL,
    "terminalId" INTEGER NOT NULL,

    CONSTRAINT "Setup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "note" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "setupId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "distroId" INTEGER NOT NULL,
    "verdictId" INTEGER NOT NULL,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QueueEntry" (
    "userId" UUID NOT NULL,
    "setupId" UUID NOT NULL,
    "queueStatusId" INTEGER NOT NULL,

    CONSTRAINT "QueueEntry_pkey" PRIMARY KEY ("userId","setupId")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_normalizedEmail_key" ON "User"("normalizedEmail");

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Setup" ADD CONSTRAINT "Setup_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Setup" ADD CONSTRAINT "Setup_distroId_fkey" FOREIGN KEY ("distroId") REFERENCES "Distro"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Setup" ADD CONSTRAINT "Setup_dewmId_fkey" FOREIGN KEY ("dewmId") REFERENCES "DEWM"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Setup" ADD CONSTRAINT "Setup_shellId_fkey" FOREIGN KEY ("shellId") REFERENCES "Shell"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Setup" ADD CONSTRAINT "Setup_terminalId_fkey" FOREIGN KEY ("terminalId") REFERENCES "Terminal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_setupId_fkey" FOREIGN KEY ("setupId") REFERENCES "Setup"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_distroId_fkey" FOREIGN KEY ("distroId") REFERENCES "Distro"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_verdictId_fkey" FOREIGN KEY ("verdictId") REFERENCES "Verdict"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QueueEntry" ADD CONSTRAINT "QueueEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QueueEntry" ADD CONSTRAINT "QueueEntry_setupId_fkey" FOREIGN KEY ("setupId") REFERENCES "Setup"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QueueEntry" ADD CONSTRAINT "QueueEntry_queueStatusId_fkey" FOREIGN KEY ("queueStatusId") REFERENCES "QueueStatus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
