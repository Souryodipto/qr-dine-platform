import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/shared/ProtectedRoute';
import ErrorBoundary from './components/shared/ErrorBoundary';
import LoadingSpinner from './components/shared/LoadingSpinner';

// Lazy-loaded pages for code splitting
const LandingPage = lazy(() => import('./pages/LandingPage'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const RestaurantLogin = lazy(() => import('./pages/restaurant/RestaurantLogin'));
const RestaurantRegister = lazy(() => import('./pages/restaurant/RestaurantRegister'));
const RestaurantDashboard = lazy(() => import('./pages/restaurant/RestaurantDashboard'));
const CustomerMenu = lazy(() => import('./pages/customer/CustomerMenu'));
const OrderConfirmation = lazy(() => import('./pages/customer/OrderConfirmation'));

// Page loading fallback
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center" style={{ background: '#0C0A09' }}>
    <LoadingSpinner size="lg" text="Loading..." />
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Landing */}
          <Route path="/" element={<LandingPage />} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/*" element={
            <ProtectedRoute role="superadmin">
              <AdminDashboard />
            </ProtectedRoute>
          } />

          {/* Restaurant Routes */}
          <Route path="/restaurant/login" element={<RestaurantLogin />} />
          <Route path="/restaurant/register" element={<RestaurantRegister />} />
          <Route path="/restaurant/*" element={
            <ProtectedRoute role="restaurant">
              <RestaurantDashboard />
            </ProtectedRoute>
          } />

          {/* Customer Routes (Public) */}
          <Route path="/menu/:slug" element={
            <CartProvider>
              <CustomerMenu />
            </CartProvider>
          } />
          <Route path="/order-confirmation" element={<OrderConfirmation />} />

          {/* 404 */}
          <Route path="*" element={
            <div className="min-h-screen flex items-center justify-center" style={{ background: '#0C0A09' }}>
              <div className="text-center">
                <h1 className="text-6xl font-bold text-amber-500 mb-4" style={{ fontFamily: 'Outfit' }}>404</h1>
                <p className="text-stone-400 text-lg mb-6">Page not found</p>
                <a href="/" className="btn-primary inline-block">Go Home</a>
              </div>
            </div>
          } />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
