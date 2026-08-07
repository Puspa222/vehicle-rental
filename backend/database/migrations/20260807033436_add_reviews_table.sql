-- Modify "business_details" table
ALTER TABLE "public"."business_details" ADD COLUMN "average_rating" numeric(3,2) NOT NULL DEFAULT 0.00, ADD COLUMN "total_reviews" integer NOT NULL DEFAULT 0;
-- Create "reviews" table
CREATE TABLE "public"."reviews" (
  "id" character varying(16) NOT NULL,
  "user_id" character varying(16) NOT NULL,
  "business_id" character varying(16) NOT NULL,
  "rating" smallint NOT NULL,
  "review" text NULL,
  "created_at" timestamptz NULL DEFAULT now(),
  "updated_at" timestamptz NULL DEFAULT now(),
  "deleted_at" timestamptz NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_user_business_review" UNIQUE ("user_id", "business_id"),
  CONSTRAINT "fk_reviews_business" FOREIGN KEY ("business_id") REFERENCES "public"."business_details" ("id") ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT "fk_reviews_user" FOREIGN KEY ("user_id") REFERENCES "public"."users" ("id") ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT "chk_rating_range" CHECK ((rating >= 1) AND (rating <= 5))
);
-- Create index "idx_reviews_deleted_at" to table: "reviews"
CREATE INDEX "idx_reviews_deleted_at" ON "public"."reviews" ("deleted_at");
