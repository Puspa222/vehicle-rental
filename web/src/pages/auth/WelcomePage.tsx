import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Car, Store } from 'lucide-react';

export function WelcomePage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center animate-fade-in">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Welcome to Sarathi</h1>
        <p className="text-slate-600">How would you like to use the platform?</p>
      </div>

      <div className="grid grid-cols-1 gap-4 w-full">
        <button
          onClick={() => navigate('/login?role=customer')}
          className="flex items-center gap-4 p-4 rounded-2xl border border-slate-300 bg-slate-100 hover:bg-slate-200 hover:border-primary-500 transition-all text-left group"
        >
          <div className="w-12 h-12 bg-primary-500/10 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-primary-500/20">
            <Car className="w-6 h-6 text-primary-500" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Customer</h3>
            <p className="text-sm text-slate-600 mt-1">Rent vehicles for your journey</p>
          </div>
        </button>

        <button
          onClick={() => navigate('/login?role=partner')}
          className="flex items-center gap-4 p-4 rounded-2xl border border-slate-300 bg-slate-100 hover:bg-slate-200 hover:border-accent transition-all text-left group"
        >
          <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-accent/20">
            <Store className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Partner</h3>
            <p className="text-sm text-slate-600 mt-1">List your vehicles for rent</p>
          </div>
        </button>
      </div>
    </div>
  );
}
