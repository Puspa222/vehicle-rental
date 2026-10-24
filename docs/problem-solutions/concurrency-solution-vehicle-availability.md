# Concurrency Issue & Solution for Vehicle Booking

## Problem Statement
When a vehicle has `AvailableNumber = 1`, two users (User A and User B) may view the availability as 1 simultaneously. If both attempt to book the vehicle at the same time, without proper concurrency control the system could allow both bookings, resulting in an over‑booking scenario.

## Existing Flow (Before Fix)
1. **CreateBooking** – Checks `vehicle.AvailableNumber` against the requested quantity but **does not** decrement the stock.
2. **VerifyPayment** – After successful payment, the vehicle stock is decremented using a normal `SELECT` followed by an `UPDATE`.
3. When two payments are verified concurrently, both can read the same `AvailableNumber = 1` and both will think the vehicle is still available, leading to double booking.

## Solution Overview
We introduce **row‑level locking** during the verification step:
- Added a new repository method `GetVehicleByIDForUpdate` that issues a `SELECT … FOR UPDATE` query (via GORM's `clause.Locking{Strength: "UPDATE"}`).
- Updated `VerifyPayment` in `backend/service/booking/service.go` to call this new method, ensuring the vehicle row is locked while we verify payment and update the stock.
- The lock is held for the duration of the transaction, guaranteeing serialized access and preventing race conditions.

## Code Changes
1. **backend/repository/vehicle.go** – Imported `gorm.io/gorm/clause` and added:
   ```go
   // GetVehicleByIDForUpdate fetches a vehicle row with a FOR UPDATE lock to prevent concurrent modifications.
   func (r *VehicleRepository) GetVehicleByIDForUpdate(ctx context.Context, id string) (*models.Vehicle, error) {
       var vehicle models.Vehicle
       if err := r.db.
           WithContext(ctx).
           Clauses(clause.Locking{Strength: "UPDATE"}).
           Preload("Business").
           Preload("Business.Owner").
           Where("id = ?", id).
           First(&vehicle).Error; err != nil {
           r.logger.Error("[vehicle] error: GetVehicleByIDForUpdate::", err)
           return nil, common.HandleDBError(err, domainerror.ErrVehicle)
       }
       return &vehicle, nil
   }
   ```
2. **backend/service/booking/service.go** – Updated verification logic:
   ```go
   // Verify vehicle availability before finalizing booking
   vehicle, err := vehicleRepo.GetVehicleByIDForUpdate(ctx, booking.VehicleID)
   ```

## Result
- The second concurrent request will block on the row lock until the first transaction commits.
- After the first transaction decrements `AvailableNumber`, the second sees the updated value and, if insufficient, returns `ErrRequestedVehicleNumberUnavailable`.
- Over‑booking is prevented, ensuring data integrity.

## Further Considerations
- Keep row‑level locking for any other operations that modify vehicle stock.
- If scalability becomes a concern, consider optimistic locking (version column) as an alternative.
