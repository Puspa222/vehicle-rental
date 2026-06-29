-- Modify "users" table
ALTER TABLE "public"."users" ADD COLUMN "refresh_token" character varying(255) NOT NULL;
