-- Sign-in moves to Clerk. The app keeps its own User row (profile + role) keyed by clerkId.
-- Legacy password, lockout, TOTP and session columns/tables are no longer used.

ALTER TABLE "User" ADD COLUMN "clerkId" TEXT;
ALTER TABLE "User" ALTER COLUMN "passwordHash" DROP NOT NULL;
ALTER TABLE "User"
  DROP COLUMN "failedLogins",
  DROP COLUMN "lockedUntil",
  DROP COLUMN "tokenVersion",
  DROP COLUMN "lastLoginAt",
  DROP COLUMN "totpSecretEnc",
  DROP COLUMN "totpEnabledAt",
  DROP COLUMN "totpLastStep";

CREATE UNIQUE INDEX "User_clerkId_key" ON "User"("clerkId");

DROP TABLE IF EXISTS "UserSession";
DROP TABLE IF EXISTS "OtpVerification";
DROP TYPE IF EXISTS "OtpPurpose";
