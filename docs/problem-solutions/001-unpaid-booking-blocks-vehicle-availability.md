# Fix: Unpaid Bookings Blocking Vehicle Availability

**Date:** 2026-10-10  
**Category:** Payment Flow / Booking Logic  
**Severity:** Critical — caused permanent vehicle stock loss

---

## Problem

When a user clicks "Book Now", the system was:
1. **Creating a booking record** in the database with status `PENDING` / `UNPAID`
2. **Decrementing vehicle availability** (`available_number`) immediately
3. Redirecting the user to Khalti payment page

If the user **abandoned payment** (closed the tab, pressed back, etc.):
- The booking remained with `PENDING`/`UNPAID` status forever
- The vehicle stock was **permanently reduced** — those vehicles became "ghost reserved"
- No mechanism existed to recover the lost availability

---

## Root Cause

The `CreateBooking` service function was treating booking creation and vehicle stock decrement as a single atomic step — before payment was even attempted. This meant the system "promised" vehicles to unpaid bookings.

---

## Solution: "Pay First, Book Later"

**Principle:** Don't commit resources (vehicle stock) until payment is confirmed.

### Changes

#### 1. `CreateBooking` — Stop decrementing stock early

**File:** `backend/service/booking/service.go`

The transaction in `CreateBooking` no longer touches vehicle availability. It only creates a booking record as a "payment intent placeholder" with `PENDING`/`UNPAID` status.

```diff
 err = s.repo.Transaction(ctx, func(bookingRepo *repository.BookingRepository) error {
-    vehicleRepo := s.vehicleRepo.WithTx(bookingRepo.GetDB())
-    vehicle.AvailableNumber = vehicle.AvailableNumber - booking.BookedVehicleQuantity
-    if _, err := vehicleRepo.UpdateVehicle(ctx, vehicle); err != nil { return err }
+    // Stock is NOT decremented here.
+    // It will be decremented only upon successful payment verification.
     resBooking, err := bookingRepo.CreateBooking(ctx, booking)
     ...
 })
```

#### 2. `VerifyPayment` — Decrement stock only on success

**File:** `backend/service/booking/service.go`

On payment success (`Completed`):
- Re-checks vehicle availability (stock may have changed during payment)
- Decrements vehicle stock
- Sets booking to `BOOKED` / `PAID`

On payment failure/cancellation:
- Sets booking to `CANCELLED` / `FAILED`
- No vehicle stock to restore (it was never decremented)

#### 3. Clean Architecture — Add `UpdatePaymentStatus` to repository

**File:** `backend/repository/booking.go`

Previously, the service layer was calling `bookingRepo.GetDB()` directly to update `payment_status` — violating the repository pattern.

Added a proper repository method:

```go
func (r *BookingRepository) UpdatePaymentStatus(
    ctx context.Context,
    bookingID string,
    paymentStatus string,
) error { ... }
```

#### 4. Hide abandoned bookings from listings

**File:** `backend/packages/models/booking.go`

Default booking list queries now exclude `PENDING`/`UNPAID` bookings:

```go
} else if strings.TrimSpace(f.BookingStatus) == "" {
    query = query.Where("NOT (booking_status = 'PENDING' AND payment_status = 'UNPAID')")
}
```

#### 5. Payment verification page (Web)

**Files:** `web/src/pages/customer/PaymentVerifyPage.tsx`, `web/src/App.tsx`

New route at `/customer/payment/verify` handles the Khalti redirect callback, calls `verifyPayment(pidx)`, and shows success/failure UI.

#### 6. Default RETURN_URL

**File:** `backend/packages/pkg/framework/env.go`

Set default `ReturnURL` to `http://localhost:3000/customer/payment/verify`.

> **Production:** Set the `RETURN_URL` env variable to your deployed URL.

---

## Flow (After Fix)

```
User clicks "Book Now"
  → Backend creates booking (PENDING/UNPAID), stock UNCHANGED
  → Khalti payment initiated, user redirected

If user pays:
  → Khalti redirects to /customer/payment/verify?pidx=xxx
  → Backend verifies payment with Khalti
  → Backend re-checks vehicle availability
  → Backend decrements stock + sets BOOKED/PAID
  → User sees success page

If user abandons:
  → Booking stays PENDING/UNPAID (hidden from lists)
  → Vehicle stock is untouched
  → No damage done
```

---

## Files Modified

| File | Change |
|------|--------|
| `backend/service/booking/service.go` | CreateBooking no longer decrements stock; VerifyPayment handles it |
| `backend/repository/booking.go` | Added `UpdatePaymentStatus()` method |
| `backend/packages/models/booking.go` | Filter out abandoned PENDING/UNPAID bookings |
| `backend/packages/pkg/framework/env.go` | Default ReturnURL |
| `web/src/pages/customer/PaymentVerifyPage.tsx` | New payment verification page |
| `web/src/App.tsx` | Added payment/verify route |
