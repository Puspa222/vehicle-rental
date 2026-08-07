-- Create "payments" table
CREATE TABLE "public"."payments" (
  "id" character varying(16) NOT NULL,
  "booking_id" character varying(16) NOT NULL,
  "user_id" character varying(16) NOT NULL,
  "pidx" character varying(255) NOT NULL,
  "transaction_id" character varying(255) NULL,
  "amount_paisa" bigint NOT NULL,
  "payment_gateway" character varying(50) NOT NULL DEFAULT 'KHALTI',
  "payment_status" character varying(50) NOT NULL DEFAULT 'INITIATED',
  "payment_url" text NULL,
  "created_at" timestamptz NULL DEFAULT now(),
  "updated_at" timestamptz NULL DEFAULT now(),
  "deleted_at" timestamptz NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "payments_pidx_key" UNIQUE ("pidx"),
  CONSTRAINT "fk_payment_booking" FOREIGN KEY ("booking_id") REFERENCES "public"."booking" ("id") ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT "fk_payment_user" FOREIGN KEY ("user_id") REFERENCES "public"."users" ("id") ON UPDATE CASCADE ON DELETE CASCADE
);
-- Create index "idx_payments_booking_id" to table: "payments"
CREATE INDEX "idx_payments_booking_id" ON "public"."payments" ("booking_id");
-- Create index "idx_payments_pidx" to table: "payments"
CREATE INDEX "idx_payments_pidx" ON "public"."payments" ("pidx");
