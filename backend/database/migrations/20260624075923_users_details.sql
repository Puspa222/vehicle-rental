-- Modify "users" table
ALTER TABLE "public"."users" ALTER COLUMN "id" TYPE character varying(16), ALTER COLUMN "id" DROP DEFAULT, DROP COLUMN "name", ALTER COLUMN "email" TYPE character varying(100), ALTER COLUMN "created_at" TYPE timestamptz, ALTER COLUMN "created_at" DROP DEFAULT, ADD COLUMN "password" character varying(255) NOT NULL, ADD COLUMN "role" character varying(20) NOT NULL, ADD COLUMN "is_verified" boolean NOT NULL DEFAULT false, ADD COLUMN "updated_at" timestamptz NULL, ADD COLUMN "deleted_at" timestamptz NULL;
-- Create index "idx_users_deleted_at" to table: "users"
CREATE INDEX "idx_users_deleted_at" ON "public"."users" ("deleted_at");
-- Create "auth_token" table
CREATE TABLE "public"."auth_token" (
  "user_id" character varying(16) NOT NULL,
  "access_token" character varying NULL,
  "refresh_token" character varying NULL,
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  PRIMARY KEY ("user_id"),
  CONSTRAINT "fk_auth_token_user" FOREIGN KEY ("user_id") REFERENCES "public"."users" ("id") ON UPDATE CASCADE ON DELETE CASCADE
);
-- Create "email_verifications" table
CREATE TABLE "public"."email_verifications" (
  "id" character varying(16) NOT NULL,
  "user_id" character varying(16) NOT NULL,
  "otp" character varying(10) NOT NULL,
  "expires_at" timestamptz NOT NULL,
  "verified_at" timestamptz NULL,
  "created_at" timestamptz NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_email_verifications_user" FOREIGN KEY ("user_id") REFERENCES "public"."users" ("id") ON UPDATE NO ACTION ON DELETE CASCADE
);
