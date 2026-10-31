import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { CheckCircle2, XCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { PaymentVerifyResponseDTO } from '@/lib/types';
import { PaymentStatusCompleted, PaymentStatusPaid } from '@/lib/constants';

export function PaymentVerifyPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const pidx = searchParams.get('pidx') || searchParams.get('idx') || '';

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<PaymentVerifyResponseDTO | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const verify = useCallback(async () => {
    if (!pidx) {
      setErrorMsg('No payment identifier (pidx) provided in the return URL.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await api.bookings.verifyPayment(pidx);
      setResult(res);
    } catch (err: any) {
      setErrorMsg(err.message || 'Payment verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [pidx]);

  useEffect(() => {
    verify();
  }, [verify]);

  const isSuccess =
    result?.payment_status === PaymentStatusCompleted ||
    result?.payment_status === PaymentStatusPaid ||
    result?.booking?.payment_status === PaymentStatusPaid;

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-100 p-8 shadow-card text-center animate-fade-in">
        {loading ? (
          <div className="py-12 space-y-4">
            <Spinner size="lg" className="mx-auto text-primary-500" />
            <h2 className="text-xl font-bold text-slate-800">Verifying Payment...</h2>
            <p className="text-slate-500 text-sm">Please wait while we confirm your payment with Khalti.</p>
          </div>
        ) : isSuccess ? (
          <div className="space-y-6">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-slate-900">Payment Successful!</h2>
              <p className="text-slate-600 text-sm mt-1">Your booking has been confirmed.</p>
            </div>

            {result?.booking && (
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-left space-y-3">
                <div className="flex justify-between items-center text-sm border-b border-slate-200/60 pb-2">
                  <span className="text-slate-500">Booking ID</span>
                  <span className="font-semibold text-slate-800">{result.booking.id}</span>
                </div>
                <div className="flex justify-between items-center text-sm border-b border-slate-200/60 pb-2">
                  <span className="text-slate-500">Total Paid</span>
                  <span className="font-bold text-accent">{formatCurrency(result.booking.total_cost)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Status</span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                    Confirmed
                  </span>
                </div>
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => navigate('/customer/vehicles')}
              >
                Browse Vehicles
              </Button>
              <Button
                className="flex-1 gap-2"
                onClick={() => navigate('/customer/bookings')}
              >
                <span>View My Bookings</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <XCircle className="w-12 h-12" />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-slate-900">Payment Unsuccessful</h2>
              <p className="text-slate-600 text-sm mt-1">
                {errorMsg || result?.message || 'The payment was canceled or could not be completed.'}
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-200/60 rounded-2xl p-4 text-left text-sm text-amber-800 flex gap-3 items-start">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <span>
                No charges were completed and your vehicle reservation was not created. You can try booking again at any time.
              </span>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => navigate('/customer/vehicles')}
              >
                Explore Vehicles
              </Button>
              <Button
                className="flex-1"
                onClick={() => navigate(-1 as any)}
              >
                Try Again
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
