-- Create "business_owner_details" table
CREATE TABLE "public"."business_owner_details" (
  "id" character varying(16) NOT NULL,
  "user_id" character varying(16) NOT NULL,
  "first_name" character varying(50) NOT NULL,
  "middle_name" character varying(50) NULL,
  "last_name" character varying(50) NOT NULL,
  "address" text NOT NULL,
  "contact_number1" character varying(20) NULL,
  "contact_number2" character varying(20) NULL,
  "citizenship_front" text NULL,
  "citizenship_back" text NULL,
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  "deleted_at" timestamptz NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_business_owner_user" UNIQUE ("user_id"),
  CONSTRAINT "fk_business_owner_user" FOREIGN KEY ("user_id") REFERENCES "public"."users" ("id") ON UPDATE NO ACTION ON DELETE CASCADE
);
-- Create "business_details" table
CREATE TABLE "public"."business_details" (
  "id" character varying(16) NOT NULL,
  "owner_id" character varying(16) NOT NULL,
  "business_name" character varying(150) NOT NULL,
  "business_photo" text NULL,
  "pan_number" character varying(50) NOT NULL,
  "registration_number" character varying(100) NOT NULL,
  "details_completed" boolean NOT NULL DEFAULT false,
  "kyc_status" character varying(20) NOT NULL DEFAULT 'PENDING',
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  "deleted_at" timestamptz NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_business_owner" FOREIGN KEY ("owner_id") REFERENCES "public"."business_owner_details" ("id") ON UPDATE NO ACTION ON DELETE CASCADE
);
-- Create "business_address" table
CREATE TABLE "public"."business_address" (
  "id" character varying(16) NOT NULL,
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  "deleted_at" timestamptz NULL,
  "province" character varying(100) NULL,
  "district" character varying(100) NULL,
  "local_body" character varying(100) NULL,
  "ward_no" character varying(15) NULL,
  "tole" character varying(100) NULL,
  "zip_code" character varying(30) NULL,
  "latitude" numeric(10,8) NOT NULL,
  "longitude" numeric(11,8) NOT NULL,
  "business_detail_id" character varying(16) NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_business_address_business_details" FOREIGN KEY ("business_detail_id") REFERENCES "public"."business_details" ("id") ON UPDATE CASCADE ON DELETE SET NULL
);
-- Create index "idx_addresses_deleted_at" to table: "business_address"
CREATE INDEX "idx_addresses_deleted_at" ON "public"."business_address" ("deleted_at");
