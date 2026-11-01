import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuth } from './hooks/useAuth';

// Layouts
import { AuthLayout } from './components/layout/AuthLayout';
import { CustomerLayout } from './components/layout/CustomerLayout';
import { PartnerLayout } from './components/layout/PartnerLayout';

// UI
import { ToastContainer } from './components/ui/Toast';
import { ConfirmDialog } from './components/ui/ConfirmDialog';

// Auth Pages
import { WelcomePage } from './pages/auth/WelcomePage';
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import { OtpPage } from './pages/auth/OtpPage';
import { CreateAccountPage } from './pages/auth/CreateAccountPage';
import { GoogleCallbackPage } from './pages/auth/GoogleCallbackPage';

// Customer Pages
import { HomePage } from './pages/customer/HomePage';
import { RentalsPage } from './pages/customer/RentalsPage';
import { CustomerVehiclesPage } from './pages/customer/CustomerVehiclesPage';
import { CustomerBookingsPage } from './pages/customer/BookingsPage';
import { ProfilePage } from './pages/customer/ProfilePage';
import { BusinessDetailPage } from './pages/customer/BusinessDetailPage';
import { VehicleDetailPage } from './pages/customer/VehicleDetailPage';
import { PaymentVerifyPage } from './pages/customer/PaymentVerifyPage';

// Partner Pages
import { DashboardPage } from './pages/partner/DashboardPage';
import { VehiclesPage } from './pages/partner/VehiclesPage';
import { VehicleAddPage } from './pages/partner/VehicleAddPage';
import { VehicleEditPage } from './pages/partner/VehicleEditPage';
import { PartnerBookingsPage } from './pages/partner/BookingsPage';
import { ReviewsPage } from './pages/partner/ReviewsPage';
import { BusinessProfilePage } from './pages/partner/BusinessProfilePage';
import { KycVerificationPage } from './pages/partner/KycVerificationPage';
import { RoleBusinessOwner, RoleCustomer } from './lib/constants';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ children, allowedRole }: { children: React.ReactNode; allowedRole: string }) {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/welcome" replace />;
  }
  
  if (user.role !== allowedRole) {
    return <Navigate to={user.role === RoleBusinessOwner ? '/partner' : '/customer'} replace />;
  }

  return <>{children}</>;
}

export default function App() {
  const { user } = useAuth();

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ToastContainer />
        <ConfirmDialog />
        <Routes>
          {/* Root Redirect */}
          <Route 
            path="/" 
            element={<Navigate to={user ? (user.role === RoleBusinessOwner ? '/partner' : '/customer') : '/welcome'} replace />} 
          />

          {/* Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/welcome" element={<WelcomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/otp" element={<OtpPage />} />
            <Route path="/create-account" element={<CreateAccountPage />} />
            <Route path="/api/auth/callback/google" element={<GoogleCallbackPage />} />
            <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />
          </Route>

          {/* Customer Routes */}
          <Route 
            path="/customer" 
            element={<ProtectedRoute allowedRole={RoleCustomer}><CustomerLayout /></ProtectedRoute>}
          >
            <Route index element={<HomePage />} />
            <Route path="rentals" element={<RentalsPage />} />
            <Route path="vehicles" element={<CustomerVehiclesPage />} />
            <Route path="bookings" element={<CustomerBookingsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="business/:id" element={<BusinessDetailPage />} />
            <Route path="vehicle/:id" element={<VehicleDetailPage />} />
            <Route path="payment/verify" element={<PaymentVerifyPage />} />
          </Route>

          {/* Partner Routes */}
          <Route 
            path="/partner" 
            element={<ProtectedRoute allowedRole={RoleBusinessOwner}><PartnerLayout /></ProtectedRoute>}
          >
            <Route index element={<DashboardPage />} />
            <Route path="vehicles" element={<VehiclesPage />} />
            <Route path="vehicle-add" element={<VehicleAddPage />} />
            <Route path="vehicle-edit/:id" element={<VehicleEditPage />} />
            <Route path="bookings" element={<PartnerBookingsPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
            <Route path="profile" element={<BusinessProfilePage />} />
            <Route path="kyc" element={<KycVerificationPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
