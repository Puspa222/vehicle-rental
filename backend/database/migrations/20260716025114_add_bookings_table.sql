-- Modify "vehicle" table
ALTER TABLE "public"."vehicle" ADD PRIMARY KEY ("id");
-- Create "booking" table
CREATE TABLE "public"."booking" (
  "id" character varying(16) NOT NULL,
  "user_id" character varying(16) NOT NULL,
  "vehicle_id" character varying(16) NOT NULL,
  "business_id" character varying(16) NOT NULL,
  "pick_up_date" timestamptz NOT NULL,
  "return_date" timestamptz NOT NULL,
  "pricing_type" character varying(20) NOT NULL,
  "price_per_unit" numeric(10,2) NOT NULL,
  "rental_duration" integer NOT NULL,
  "booked_vehicle_quantity" integer NOT NULL DEFAULT 1,
  "total_cost" numeric(10,2) NOT NULL,
  "booking_status" character varying(20) NOT NULL DEFAULT 'BOOKED',
  "payment_status" character varying(20) NOT NULL DEFAULT 'UNPAID',
  "remarks" text NULL,
  "created_at" timestamptz NULL DEFAULT now(),
  "updated_at" timestamptz NULL DEFAULT now(),
  "deleted_at" timestamptz NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_booking_business" FOREIGN KEY ("business_id") REFERENCES "public"."business_details" ("id") ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT "fk_booking_user" FOREIGN KEY ("user_id") REFERENCES "public"."users" ("id") ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT "fk_booking_vehicle" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicle" ("id") ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT "chk_booked_vehicle_quantity" CHECK (booked_vehicle_quantity > 0),
  CONSTRAINT "chk_booking_dates" CHECK (return_date > pick_up_date),
  CONSTRAINT "chk_price_per_unit" CHECK (price_per_unit >= (0)::numeric),
  CONSTRAINT "chk_rental_duration" CHECK (rental_duration > 0),
  CONSTRAINT "chk_total_cost" CHECK (total_cost >= (0)::numeric)
);
