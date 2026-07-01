-- Modify "users" table
ALTER TABLE "public"."users" ALTER COLUMN "role" SET DEFAULT 'customer';
-- Create "role_permissions" table
CREATE TABLE "public"."role_permissions" (
  "id" character varying(16) NOT NULL,
  "role" character varying(20) NOT NULL,
  "resource" character varying(50) NOT NULL,
  "action" character varying(50) NOT NULL,
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "role_permissions_role_resource_action_key" UNIQUE ("role", "resource", "action")
);
