-- Modify "business_address" table
ALTER TABLE "public"."business_address" ADD CONSTRAINT "uq_business_address_business_details" UNIQUE ("business_detail_id");
