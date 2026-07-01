CREATE SCHEMA IF NOT EXISTS "public";

--Users
CREATE TABLE "public"."users" (
    "id" VARCHAR(16) NOT NULL,
    "email" VARCHAR(100) UNIQUE NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "full_name" VARCHAR(100),
    "role" VARCHAR(20) NOT NULL DEFAULT 'customer',
    "is_verified" BOOLEAN NOT NULL DEFAULT FALSE,
    "refresh_token" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMPTZ,
    "updated_at" TIMESTAMPTZ,
    "deleted_at" TIMESTAMPTZ,
    PRIMARY KEY ("id")
);

CREATE INDEX "idx_users_deleted_at"
ON "public"."users" ("deleted_at");

CREATE TABLE "public"."signup_pending"(
    "id" character varying(16) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "otp_hash" VARCHAR(255) NOT NULL, 
    "expires_at" timestamptz NOT NULL
);

CREATE TABLE "public"."role_permissions" (
    "id" VARCHAR(16) PRIMARY KEY,
    "role" VARCHAR(20) NOT NULL,
    "resource" VARCHAR(50) NOT NULL,
    "action" VARCHAR(50) NOT NULL,
    "created_at" TIMESTAMPTZ,
    "updated_at" TIMESTAMPTZ,
    UNIQUE(role, resource, action)
);