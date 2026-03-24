import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Menu from './pages/Menu';
import OrderTracking from './pages/OrderTracking';
import Search from './pages/Search';
import TableBooking from './pages/TableBooking';
import OwnerLogin from './pages/owner/OwnerLogin';
import OwnerLayout from './pages/owner/OwnerLayout';
import LiveOrders from './pages/owner/LiveOrders';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';

// Owner Dashboard Components
import OwnerDashboardOverview from './pages/owner/OwnerDashboardOverview';
import MenuManagement from './pages/owner/MenuManagement';
import TableManagement from './pages/owner/TableManagement';
import CouponManagement from './pages/owner/CouponManagement';
import ProfileSettings from './pages/owner/ProfileSettings';

// Admin Dashboard Components
import RestaurantManagement from './pages/admin/RestaurantManagement';
import PlanManagement from './pages/admin/PlanManagement';

function App() {
  return (
    <div className="min-h-screen bg-beige-50 text-brand-brown font-sans">
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/search" element={<Search />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/menu/:id" element={<Menu />} />
        <Route path="/restaurant/:id" element={<Menu />} />
        <Route path="/tracking" element={<OrderTracking />} />
        <Route path="/booking" element={<TableBooking />} />

        {/* Dashboard Routes */}
        <Route path="/owner-login" element={<OwnerLogin />} />
        
        <Route path="/owner" element={
          <ProtectedRoute allowedRoles={['restaurant']}>
            <OwnerLayout />
          </ProtectedRoute>
        }>
          <Route path="dashboard" element={<OwnerDashboardOverview />} />
          <Route path="orders" element={<LiveOrders />} />
          <Route path="menu" element={<MenuManagement />} />
          <Route path="tables" element={<TableManagement />} />
          <Route path="coupons" element={<CouponManagement />} />
          <Route path="profile" element={<ProfileSettings />} />
        </Route>

        {/* Super Admin Routes */}
        <Route path="/admin-login" element={<AdminLogin />} />
        
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['superadmin']}>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="restaurants" element={<RestaurantManagement />} />
          <Route path="plans" element={<PlanManagement />} />
        </Route>

      </Routes>
    </div>
  );
}

export default App;
