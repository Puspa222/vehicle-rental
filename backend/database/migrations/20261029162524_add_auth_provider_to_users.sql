-- Modify "users" table
ALTER TABLE "public"."users" ALTER COLUMN "password" DROP NOT NULL, ADD COLUMN "auth_provider" character varying(20) NOT NULL DEFAULT 'email';
-- Create "forgot_password" table
CREATE TABLE "public"."forgot_password" (
  "id" character varying(16) NOT NULL,
  "email" character varying(100) NOT NULL,
  "otp_hash" character varying(255) NOT NULL,
  "expires_at" timestamptz NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id"),
  CONSTRAINT "forgot_password_email_key" UNIQUE ("email")
);
