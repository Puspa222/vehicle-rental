CREATE SCHEMA IF NOT EXISTS "public";

--Users
CREATE TABLE "public"."users" (
    "id" VARCHAR(16) NOT NULL,
    "email" VARCHAR(100) UNIQUE NOT NULL,
    "password" VARCHAR(255),
    "full_name" VARCHAR(100),
    "role" VARCHAR(20) NOT NULL DEFAULT 'customer',
    "is_verified" BOOLEAN NOT NULL DEFAULT FALSE,
    "refresh_token" VARCHAR(255) NOT NULL,
    "auth_provider" VARCHAR(20) NOT NULL DEFAULT 'email',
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

CREATE TABLE public.forgot_password (
    id character varying(16) PRIMARY KEY,
    email varchar(100) NOT NULL UNIQUE,
    otp_hash varchar(255) NOT NULL,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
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

CREATE TABLE "public"."business_owner_details" (
    "id" VARCHAR(16) NOT NULL,
    "user_id" VARCHAR(16) NOT NULL,
    "first_name" VARCHAR(50) NOT NULL,
    "middle_name" VARCHAR(50) NULL,
    "last_name" VARCHAR(50) NOT NULL,
    "address" TEXT NOT NULL,
    "contact_number1" VARCHAR(20),
    "contact_number2" VARCHAR(20),
    "citizenship_front" TEXT,
    "citizenship_back" TEXT,
    "created_at" TIMESTAMPTZ,
    "updated_at" TIMESTAMPTZ,
    "deleted_at" TIMESTAMPTZ,

    PRIMARY KEY ("id"),

    CONSTRAINT "uq_business_owner_user" UNIQUE ("user_id"),

    CONSTRAINT "fk_business_owner_user"
        FOREIGN KEY ("user_id")
        REFERENCES "users"("id")
        ON DELETE CASCADE
);

CREATE TABLE "public"."business_details" (
    "id" VARCHAR(16) NOT NULL,
    "owner_id" VARCHAR(16) NOT NULL,

    "business_name" VARCHAR(150) NOT NULL,
    "business_photo" TEXT,

    "pan_number" VARCHAR(50) NOT NULL,
    "registration_number" VARCHAR(100) NOT NULL,

    "pan_photo" TEXT,
    "registration_photo" TEXT,

    "details_completed" BOOLEAN NOT NULL DEFAULT FALSE,
    "kyc_status" VARCHAR(20) NOT NULL DEFAULT 'PENDING',

    "average_rating" NUMERIC(3,2) NOT NULL DEFAULT 0.00,
    "total_reviews" INTEGER NOT NULL DEFAULT 0,

    "created_at" TIMESTAMPTZ,
    "updated_at" TIMESTAMPTZ,
    "deleted_at" TIMESTAMPTZ,

    PRIMARY KEY ("id"),

    CONSTRAINT "fk_business_owner"
        FOREIGN KEY ("owner_id")
        REFERENCES "business_owner_details"("id")
        ON DELETE CASCADE
);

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
    "location_url" TEXT,
    "latitude" DECIMAL(10,8) NOT NULL,
    "longitude" DECIMAL(11,8) NOT NULL,
    "business_detail_id" character varying(16) NULL,
    CONSTRAINT "uq_business_address_business_details" UNIQUE ("business_detail_id"),
    PRIMARY KEY ("id"),
    CONSTRAINT "fk_business_address_business_details" FOREIGN KEY ("business_detail_id") REFERENCES "public"."business_details" ("id") ON UPDATE CASCADE ON DELETE
    SET NULL
);
CREATE INDEX "idx_addresses_deleted_at" ON "public"."business_address" ("deleted_at");

CREATE TABLE "public"."vehicle" (
    "id" character varying(16) NOT NULL,
    "created_at" timestamptz NULL,
    "updated_at" timestamptz NULL,
    "deleted_at" timestamptz NULL,
    "type" character varying(50) NOT NULL,
    "fuel_type" character varying(50) NOT NULL,
    "photos" jsonb,
    "total_number" integer NULL,
    "available_number" integer NULL,
    "company" character varying(100) NULL,
    "model" character varying(100) NULL,
    "pricing_type" character varying(100) NULL,
    "amount" integer NOT NULL,
    "note" TEXT,
    PRIMARY KEY ("id"),
    "business_id" character varying(16) NULL,
    CONSTRAINT "fk_vehicle_business_details" FOREIGN KEY("business_id") REFERENCES "public"."business_details"("id") ON UPDATE CASCADE ON DELETE
    SET NULL
);
CREATE INDEX "idx_vehicle_deleted_at" ON "public"."vehicle" ("deleted_at");

CREATE TABLE "public"."ai_summary" (
    "id"          character varying(16) NOT NULL,
    "created_at"  timestamptz NULL,
    "updated_at"  timestamptz NULL,
    "deleted_at"  timestamptz NULL,
    "business_id" character varying(16) NOT NULL,
    "answer"      TEXT NOT NULL,
    "summary"     jsonb NOT NULL DEFAULT '[]',
    PRIMARY KEY ("id"),
    CONSTRAINT "uq_ai_summary_business" UNIQUE ("business_id"),
    CONSTRAINT "fk_ai_summary_business_details"
        FOREIGN KEY ("business_id")
        REFERENCES "public"."business_details" ("id")
        ON UPDATE CASCADE ON DELETE CASCADE
);
CREATE INDEX "idx_ai_summary_deleted_at" ON "public"."ai_summary" ("deleted_at");

CREATE TABLE "public"."booking" (
    id                        character varying(16) NOT NULL,
    user_id                   VARCHAR(16) NOT NULL,
    vehicle_id                VARCHAR(16) NOT NULL,
    business_id               VARCHAR(16) NOT NULL,
    pick_up_date              TIMESTAMPTZ NOT NULL,
    return_date               TIMESTAMPTZ NOT NULL,
    pricing_type              VARCHAR(20) NOT NULL,
    price_per_unit            NUMERIC(10,2) NOT NULL,
    rental_duration           INTEGER NOT NULL,
    booked_vehicle_quantity   INTEGER NOT NULL DEFAULT 1,
    total_cost                NUMERIC(10,2) NOT NULL,
    booking_status            VARCHAR(20) NOT NULL DEFAULT 'BOOKED',
    payment_status            VARCHAR(20) NOT NULL DEFAULT 'UNPAID',
    remarks                   TEXT,
    created_at                TIMESTAMPTZ DEFAULT NOW(),
    updated_at                TIMESTAMPTZ DEFAULT NOW(),
    deleted_at                TIMESTAMPTZ,
    PRIMARY KEY (id),

    CONSTRAINT fk_booking_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_booking_vehicle
        FOREIGN KEY (vehicle_id)
        REFERENCES vehicle(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_booking_business
        FOREIGN KEY (business_id)
        REFERENCES business_details(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT chk_booking_dates
        CHECK (return_date > pick_up_date),

    CONSTRAINT chk_rental_duration
        CHECK (rental_duration > 0),

    CONSTRAINT chk_booked_vehicle_quantity
        CHECK (booked_vehicle_quantity > 0),

    CONSTRAINT chk_price_per_unit
        CHECK (price_per_unit >= 0),

    CONSTRAINT chk_total_cost
        CHECK (total_cost >= 0)
);

-- Reviews
CREATE TABLE "public"."reviews" (
    "id"            character varying(16) NOT NULL,
    "user_id"       VARCHAR(16) NOT NULL,
    "business_id"   VARCHAR(16) NOT NULL,
    "rating"        SMALLINT NOT NULL,
    "review"        TEXT,
    "created_at"    TIMESTAMPTZ DEFAULT NOW(),
    "updated_at"    TIMESTAMPTZ DEFAULT NOW(),
    "deleted_at"    TIMESTAMPTZ,

    PRIMARY KEY ("id"),

    CONSTRAINT "fk_reviews_user"
        FOREIGN KEY ("user_id")
        REFERENCES "public"."users"("id")
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT "fk_reviews_business"
        FOREIGN KEY ("business_id")
        REFERENCES "public"."business_details"("id")
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT "chk_rating_range"
        CHECK (rating >= 1 AND rating <= 5),

    CONSTRAINT "uq_user_business_review" UNIQUE ("user_id", "business_id")
);

CREATE INDEX "idx_reviews_deleted_at" ON "public"."reviews" ("deleted_at");

CREATE TABLE IF NOT EXISTS "public"."payments" (
    "id" VARCHAR(16) NOT NULL,
    "booking_id" VARCHAR(16) NOT NULL,
    "user_id" VARCHAR(16) NOT NULL,
    "pidx" VARCHAR(255) UNIQUE NOT NULL,
    "transaction_id" VARCHAR(255),
    "amount_paisa" BIGINT NOT NULL,
    "payment_gateway" VARCHAR(50) NOT NULL DEFAULT 'KHALTI',
    "payment_status" VARCHAR(50) NOT NULL DEFAULT 'INITIATED', -- INITIATED, COMPLETED, FAILED, CANCELED
    "payment_url" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ DEFAULT NOW(),
    "deleted_at" TIMESTAMPTZ,
    PRIMARY KEY ("id"),

    CONSTRAINT "fk_payment_booking"
        FOREIGN KEY ("booking_id")
        REFERENCES "booking"("id")
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT "fk_payment_user"
        FOREIGN KEY ("user_id")
        REFERENCES "users"("id")
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS "idx_payments_pidx" ON "public"."payments" ("pidx");
CREATE INDEX IF NOT EXISTS "idx_payments_booking_id" ON "public"."payments" ("booking_id");