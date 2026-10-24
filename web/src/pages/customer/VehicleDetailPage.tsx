import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { formatCurrency } from '@/lib/utils';
import { ArrowLeft, Car, Info, Plus, Minus } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

function getRentalDurationInHours(pricingType: string, duration: number): number {
  switch (pricingType.toLowerCase()) {
    case 'hourly': return duration;
    case 'daily': return duration * 24;
    case 'weekly': return duration * 24 * 7;
    case 'monthly': return duration * 24 * 30;
    default: return duration;
  }
}

export function VehicleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success, error } = useToast();
  
  const { data: vehicle, isLoading } = useQuery({
    queryKey: ['vehicle', id],
    queryFn: () => api.vehicles.getById(id!),
    enabled: !!id,
  });

  const [quantity, setQuantity] = useState(1);
  const [rentalDuration, setRentalDuration] = useState(1);
  const [pickUpDate, setPickUpDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(d.getHours() + 2);
    return d;
  });
  const [remarks, setRemarks] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  // Auto-correct quantity if it exceeds availability
  useEffect(() => {
    if (vehicle && quantity > vehicle.available_number) {
      setQuantity(Math.max(1, vehicle.available_number));
    }
  }, [vehicle, quantity]);

  if (isLoading || !vehicle) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" className="text-primary-500" />
      </div>
    );
  }

  const durationInHours = getRentalDurationInHours(vehicle.pricing_type, rentalDuration);
  const returnDate = new Date(pickUpDate.getTime() + durationInHours * 60 * 60 * 1000);
  const totalCost = vehicle.amount * rentalDuration * quantity;

  const handleBook = async () => {
    if (quantity < 1 || quantity > vehicle.available_number) {
      error(`Please select a valid quantity (max ${vehicle.available_number})`);
      return;
    }
    if (rentalDuration < 1) {
      error('Rental duration must be at least 1');
      return;
    }
    
    setBookingLoading(true);
    try {
      const res = await api.bookings.create({
        vehicle_id: vehicle.id,
        booked_vehicle_quantity: quantity,
        pick_up_date: pickUpDate.toISOString(),
        return_date: returnDate.toISOString(),
        rental_duration: rentalDuration,
        remarks: remarks || 'No additional remarks',
      });
      
      success('Booking created successfully');
      if (res.payment_url) {
        window.location.href = res.payment_url;
      } else {
        navigate('/customer/bookings');
      }
    } catch (e: any) {
      error(e.message || 'Failed to create booking');
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto animate-fade-in">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Col: Details */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-card">
            <div className="aspect-[4/3] bg-slate-100 relative">
              {vehicle.photos?.[0] ? (
                <img src={vehicle.photos[0]} alt={vehicle.model} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-600">
                  <Car className="w-16 h-16" />
                </div>
              )}
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">
                    {vehicle.company} {vehicle.model}
                  </h1>
                  <p className="text-slate-600">{vehicle.type} • {vehicle.fuel_type}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-accent">{formatCurrency(vehicle.amount)}</p>
                  <p className="text-sm text-slate-500">per {vehicle.pricing_type.toLowerCase()}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 mb-4 bg-primary-500/10 text-primary-400 p-3 rounded-xl border border-primary-500/20">
                <Info className="w-5 h-5" />
                <span>{vehicle.available_number} vehicles available right now.</span>
              </div>
              
              {vehicle.note && (
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <h3 className="text-sm font-semibold text-slate-700 mb-2">Description</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{vehicle.note}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Booking Form */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-card h-fit sticky top-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Book this vehicle</h2>
          
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Number of Vehicles</label>
              <div className="flex items-center gap-4">
                <button 
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 disabled:opacity-50 transition-colors hover:bg-slate-200"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <span className="text-xl font-semibold text-slate-900 w-8 text-center">{quantity}</span>
                <button 
                  type="button"
                  onClick={() => setQuantity(Math.min(vehicle.available_number, quantity + 1))}
                  disabled={quantity >= vehicle.available_number}
                  className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 disabled:opacity-50 transition-colors hover:bg-slate-200"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Rental Duration ({vehicle.pricing_type})
              </label>
              <div className="flex items-center gap-4">
                <button 
                  type="button"
                  onClick={() => setRentalDuration(Math.max(1, rentalDuration - 1))}
                  disabled={rentalDuration <= 1}
                  className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 disabled:opacity-50 transition-colors hover:bg-slate-200"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <span className="text-xl font-semibold text-slate-900 w-8 text-center">{rentalDuration}</span>
                <button 
                  type="button"
                  onClick={() => setRentalDuration(rentalDuration + 1)}
                  className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 transition-colors hover:bg-slate-200"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Pick-up Date & Time</label>
              <DatePicker
                selected={pickUpDate}
                onChange={(date: Date | null) => { if (date) setPickUpDate(date) }}
                showTimeSelect
                dateFormat="MMMM d, yyyy h:mm aa"
                minDate={new Date()}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 focus:border-primary-500 outline-none transition-colors"
                wrapperClassName="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Return Date & Time (Calculated)</label>
              <div className="w-full bg-slate-50/50 border border-slate-200/50 rounded-xl p-3 text-slate-600">
                {returnDate.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
              </div>
            </div>

            <Input
              label="Remarks / Special Requests"
              placeholder="Any specific requirements..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />

            <div className="pt-4 border-t border-slate-200 mt-2">
              <div className="flex justify-between items-center mb-6">
                <span className="text-slate-700">Total Cost</span>
                <span className="text-2xl font-bold text-accent">{formatCurrency(totalCost)}</span>
              </div>
              
              <Button 
                className="w-full" 
                size="lg" 
                onClick={handleBook}
                loading={bookingLoading}
                disabled={vehicle.available_number < 1}
              >
                {vehicle.available_number > 0 ? 'Confirm Booking' : 'Not Available'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
