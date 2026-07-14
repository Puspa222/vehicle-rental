-- Modify "business_details" table
ALTER TABLE "public"."business_details" ADD COLUMN "pan_photo" text NULL, ADD COLUMN "registration_photo" text NULL;
-- Create "ai_summary" table
CREATE TABLE "public"."ai_summary" (
  "id" character varying(16) NOT NULL,
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  "deleted_at" timestamptz NULL,
  "business_id" character varying(16) NOT NULL,
  "answer" text NOT NULL,
  "summary" jsonb NOT NULL DEFAULT '[]',
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_ai_summary_business" UNIQUE ("business_id"),
  CONSTRAINT "fk_ai_summary_business_details" FOREIGN KEY ("business_id") REFERENCES "public"."business_details" ("id") ON UPDATE CASCADE ON DELETE CASCADE
);
-- Create index "idx_ai_summary_deleted_at" to table: "ai_summary"
CREATE INDEX "idx_ai_summary_deleted_at" ON "public"."ai_summary" ("deleted_at");
