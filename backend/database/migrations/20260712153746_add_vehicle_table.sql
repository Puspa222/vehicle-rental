-- Create "vehicle" table
CREATE TABLE "public"."vehicle" (
  "id" character varying(16) NOT NULL,
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  "deleted_at" timestamptz NULL,
  "type" character varying(50) NOT NULL,
  "fuel_type" character varying(50) NOT NULL,
  "photos" jsonb NULL,
  "total_number" integer NULL,
  "available_number" integer NULL,
  "company" character varying(100) NULL,
  "model" character varying(100) NULL,
  "pricing_type" character varying(100) NULL,
  "amount" integer NOT NULL,
  "note" text NULL,
  "business_id" character varying(16) NULL,
  CONSTRAINT "fk_vehicle_business_details" FOREIGN KEY ("business_id") REFERENCES "public"."business_details" ("id") ON UPDATE CASCADE ON DELETE SET NULL
);
-- Create index "idx_vehicle_deleted_at" to table: "vehicle"
CREATE INDEX "idx_vehicle_deleted_at" ON "public"."vehicle" ("deleted_at");
