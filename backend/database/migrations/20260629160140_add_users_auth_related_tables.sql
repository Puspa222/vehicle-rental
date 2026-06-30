-- Create "signup_pending" table
CREATE TABLE "public"."signup_pending" (
  "id" character varying(16) NOT NULL,
  "email" character varying(100) NOT NULL,
  "otp_hash" character varying(255) NOT NULL,
  "expires_at" timestamptz NOT NULL
);
-- Create "users" table
CREATE TABLE "public"."users" (
  "id" character varying(16) NOT NULL,
  "email" character varying(100) NOT NULL,
  "password" character varying(255) NOT NULL,
  "full_name" character varying(100) NULL,
  "role" character varying(20) NOT NULL,
  "is_verified" boolean NOT NULL DEFAULT false,
  "refresh_token" character varying(255) NOT NULL,
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  "deleted_at" timestamptz NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "users_email_key" UNIQUE ("email")
);
-- Create index "idx_users_deleted_at" to table: "users"
CREATE INDEX "idx_users_deleted_at" ON "public"."users" ("deleted_at");
