import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  getAdminDashboard, getRestaurants, createRestaurant, toggleRestaurant,
  deleteRestaurant, resetRestaurantPassword, getAdminOrders, logout
} from '../../api/api';
import { formatCurrency, formatCurrencyShort, formatDateTime } from '../../utils/formatCurrency';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import {
  IconDashboard, IconStore, IconOrders, IconSettings, IconLogout, IconPlus,
  IconSearch, IconTrash, IconLock, IconCheck, IconX, IconUser, IconMail,
  IconPhone, IconMapPin, IconAnalytics, IconMoney, IconFilter
} from '../../components/shared/Icons';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const navigate = useNavigate();

  const tabs = [
    { id: 'overview', label: 'Overview', icon: IconDashboard },
    { id: 'restaurants', label: 'Restaurants', icon: IconStore },
    { id: 'orders', label: 'Orders', icon: IconOrders },
    { id: 'settings', label: 'Settings', icon: IconSettings }
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
    toast.success('Logged out');
  };

  return (
    <div className="min-h-screen" style={{ background: '#0C0A09' }}>
      {/* Sidebar */}
      <div className="fixed left-0 top-0 w-64 h-full sidebar z-10 hidden lg:flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-700 rounded-xl flex items-center justify-center">
              <IconDashboard size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-sm" style={{ fontFamily: 'Outfit' }}>QR Dine</h1>
              <p className="text-xs text-stone-500">Super Admin</p>
            </div>
          </div>
          <nav className="space-y-1">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`sidebar-item w-full text-left ${activeTab === tab.id ? 'sidebar-item-active' : ''}`}>
                <tab.icon size={18} />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="mt-auto p-6">
          <button onClick={handleLogout}
            className="sidebar-item w-full text-left hover:!text-red-400 hover:!bg-red-500/10">
            <IconLogout size={18} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between p-3 bg-stone-950 border-b border-stone-800/50 sticky top-0 z-10 overflow-x-auto">
        <div className="flex gap-1">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === tab.id ? 'bg-amber-600 text-white' : 'text-stone-400 hover:bg-stone-800'
              }`}>
              <tab.icon size={14} /> {tab.label}
            </button>
          ))}
          <button onClick={handleLogout} className="px-3 py-2 rounded-lg text-xs text-stone-400 hover:bg-red-500/10">
            <IconLogout size={14} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="lg:ml-64 p-4 lg:p-8">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && <OverviewTab key="overview" />}
          {activeTab === 'restaurants' && <RestaurantsTab key="restaurants" />}
          {activeTab === 'orders' && <OrdersTab key="orders" />}
          {activeTab === 'settings' && <SettingsTab key="settings" />}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ====== OVERVIEW TAB ======
const OverviewTab = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminDashboard()
      .then(res => setData(res.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" text="Loading dashboard..." />;
  if (!data) return null;

  const stats = [
    { label: 'Total Restaurants', value: data.totalRestaurants, icon: IconStore, color: 'text-amber-400', bg: 'bg-amber-600/10 border-amber-600/20' },
    { label: 'Active', value: data.activeRestaurants, icon: IconCheck, color: 'text-emerald-400', bg: 'bg-emerald-600/10 border-emerald-600/20' },
    { label: 'Total Orders', value: data.orderStats.total, icon: IconOrders, color: 'text-blue-400', bg: 'bg-blue-600/10 border-blue-600/20' },
    { label: 'Total Revenue', value: formatCurrencyShort(data.totalRevenue), icon: IconMoney, color: 'text-amber-400', bg: 'bg-amber-600/10 border-amber-600/20' },
    { label: 'Today Orders', value: data.orderStats.today, icon: IconAnalytics, color: 'text-stone-300', bg: 'bg-stone-700/50 border-stone-700' },
    { label: 'This Week', value: data.orderStats.thisWeek, icon: IconAnalytics, color: 'text-stone-300', bg: 'bg-stone-700/50 border-stone-700' }
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <h2 className="text-2xl font-bold text-stone-100 mb-8" style={{ fontFamily: 'Outfit' }}>Dashboard Overview</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
        {stats.map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="premium-card p-4">
            <div className={`w-9 h-9 rounded-lg ${stat.bg} border flex items-center justify-center mb-3`}>
              <stat.icon size={16} className={stat.color} />
            </div>
            <div className="text-2xl font-bold text-stone-100">{stat.value}</div>
            <div className="text-xs text-stone-500 mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {data.perRestaurantRevenue.length > 0 && (
        <div className="premium-card p-6 mb-8">
          <h3 className="text-base font-semibold text-stone-100 mb-5" style={{ fontFamily: 'Outfit' }}>Revenue by Restaurant</h3>
          <div className="space-y-3">
            {data.perRestaurantRevenue.map((r, i) => (
              <div key={i} className="flex items-center justify-between py-2.5 border-b border-stone-700/30 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-stone-700/50 flex items-center justify-center">
                    <IconStore size={14} className="text-stone-400" />
                  </div>
                  <div>
                    <p className="font-medium text-stone-200 text-sm">{r.name}</p>
                    <p className="text-xs text-stone-500">{r.orders} orders</p>
                  </div>
                </div>
                <p className="font-semibold text-amber-400 text-sm">{formatCurrency(r.revenue)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="premium-card p-6">
        <h3 className="text-base font-semibold text-stone-100 mb-5" style={{ fontFamily: 'Outfit' }}>Recent Orders</h3>
        <div className="space-y-3">
          {data.recentOrders.map((order, i) => (
            <div key={i} className="flex items-center justify-between py-2.5 border-b border-stone-700/30 last:border-0">
              <div>
                <p className="font-medium text-stone-200 text-sm">#{order.orderNumber} — {order.customerName}</p>
                <p className="text-xs text-stone-500">{order.restaurantId?.name} · {order.tableName}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-stone-100 text-sm">{formatCurrency(order.totalAmount)}</p>
                <p className="text-xs text-stone-500">{formatDateTime(order.createdAt)}</p>
              </div>
            </div>
          ))}
          {data.recentOrders.length === 0 && <p className="text-stone-500 text-center py-6 text-sm">No orders yet</p>}
        </div>
      </div>
    </motion.div>
  );
};

// ====== RESTAURANTS TAB ======
const RestaurantsTab = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showCredentials, setShowCredentials] = useState(null);
  const [search, setSearch] = useState('');

  const loadRestaurants = () => {
    setLoading(true);
    getRestaurants({ search })
      .then(res => setRestaurants(res.data.restaurants))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadRestaurants(); }, [search]);

  const handleCreate = async (formData) => {
    try {
      const res = await createRestaurant(formData);
      toast.success('Restaurant created!');
      setShowCredentials(res.data.credentials);
      setShowCreateForm(false);
      loadRestaurants();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create');
    }
  };

  const handleToggle = async (id) => { await toggleRestaurant(id); loadRestaurants(); };
  const handleDelete = async (id) => {
    if (confirm('Are you sure? This will soft-delete the restaurant.')) {
      await deleteRestaurant(id); toast.success('Restaurant deleted'); loadRestaurants();
    }
  };
  const handleResetPassword = async (id) => {
    const res = await resetRestaurantPassword(id);
    setShowCredentials({ password: res.data.newPassword }); toast.success('Password reset');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <h2 className="text-2xl font-bold text-stone-100" style={{ fontFamily: 'Outfit' }}>Restaurants</h2>
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500"><IconSearch size={16} /></div>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..."
              className="input-premium !pl-9 !py-2.5 !text-sm" />
          </div>
          <button onClick={() => setShowCreateForm(true)}
            className="btn-primary !py-2.5 flex items-center gap-2 whitespace-nowrap">
            <IconPlus size={16} /> Add New
          </button>
        </div>
      </div>

      {/* Credentials Modal */}
      {showCredentials && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="premium-card p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-stone-100 mb-2" style={{ fontFamily: 'Outfit' }}>Login Credentials</h3>
            <p className="text-sm text-stone-500 mb-5">Save these credentials — password is shown only once!</p>
            {showCredentials.email && (
              <div className="mb-3">
                <p className="text-xs text-stone-500 mb-1">Email</p>
                <p className="text-sm text-stone-200 font-mono bg-stone-900 px-3 py-2 rounded-lg">{showCredentials.email}</p>
              </div>
            )}
            <div className="mb-6">
              <p className="text-xs text-stone-500 mb-1">Password</p>
              <p className="text-sm text-amber-400 font-mono bg-stone-900 px-3 py-2 rounded-lg">{showCredentials.password}</p>
            </div>
            <button onClick={() => setShowCredentials(null)}
              className="w-full py-2.5 btn-primary">Got it, Close</button>
          </motion.div>
        </div>
      )}

      {showCreateForm && <CreateRestaurantModal onClose={() => setShowCreateForm(false)} onCreate={handleCreate} />}

      {loading ? <LoadingSpinner /> : (
        <div className="grid gap-4">
          {restaurants.map((r) => (
            <motion.div key={r._id} layout className="premium-card p-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-stone-700/50 flex items-center justify-center shrink-0 overflow-hidden">
                    {r.logo ? <img src={r.logo} alt="" className="w-full h-full object-cover" /> : <IconStore size={18} className="text-stone-400" />}
                  </div>
                  <div>
                    <h3 className="text-stone-100 font-semibold text-sm">{r.name}</h3>
                    <p className="text-xs text-stone-500">{r.city} · {r.cuisineTags?.join(', ')}</p>
                    <p className="text-xs text-stone-600">{r.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${r.isActive ? 'bg-emerald-600/15 text-emerald-400 border border-emerald-600/20' : 'bg-red-600/15 text-red-400 border border-red-600/20'}`}>
                    {r.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <span className="text-xs text-stone-500">{r.totalOrders || 0} orders</span>
                  <span className="text-xs text-amber-400 font-medium">{formatCurrency(r.totalRevenue || 0)}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-stone-700/30">
                <button onClick={() => handleToggle(r._id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${r.isActive ? 'bg-amber-600/10 text-amber-400 border-amber-600/20 hover:bg-amber-600/20' : 'bg-emerald-600/10 text-emerald-400 border-emerald-600/20 hover:bg-emerald-600/20'}`}>
                  {r.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button onClick={() => handleResetPassword(r._id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600/10 text-blue-400 border border-blue-600/20 hover:bg-blue-600/20 transition-all flex items-center gap-1">
                  <IconLock size={12} /> Reset Password
                </button>
                <button onClick={() => handleDelete(r._id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-600/10 text-red-400 border border-red-600/20 hover:bg-red-600/20 transition-all flex items-center gap-1">
                  <IconTrash size={12} /> Delete
                </button>
              </div>
            </motion.div>
          ))}
          {restaurants.length === 0 && (
            <div className="premium-card p-16 text-center">
              <IconStore size={40} className="text-stone-700 mx-auto mb-3" />
              <p className="text-stone-500">No restaurants yet. Click "Add New" to create one.</p>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

// Create Restaurant Modal
const CreateRestaurantModal = ({ onClose, onCreate }) => {
  const [form, setForm] = useState({ name: '', ownerName: '', email: '', phone: '', city: '', cuisineTags: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate({ ...form, cuisineTags: form.cuisineTags.split(',').map(t => t.trim()).filter(Boolean) });
  };

  const fields = [
    { key: 'name', label: 'Restaurant Name', required: true, icon: IconStore },
    { key: 'ownerName', label: 'Owner Name', required: true, icon: IconUser },
    { key: 'email', label: 'Email', type: 'email', required: true, icon: IconMail },
    { key: 'phone', label: 'Phone', icon: IconPhone },
    { key: 'city', label: 'City', icon: IconMapPin },
    { key: 'cuisineTags', label: 'Cuisine Tags (comma-separated)', placeholder: 'Indian, Italian, Cafe' },
  ];

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="premium-card p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-stone-100" style={{ fontFamily: 'Outfit' }}>Create Restaurant</h3>
          <button onClick={onClose} className="text-stone-500 hover:text-stone-300"><IconX size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map(field => (
            <div key={field.key}>
              <label className="block text-xs font-medium text-stone-400 mb-1.5">{field.label}</label>
              <div className="relative">
                {field.icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500"><field.icon size={16} /></div>}
                <input type={field.type || 'text'} value={form[field.key]}
                  onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                  placeholder={field.placeholder || field.label}
                  required={field.required}
                  className={`input-premium !py-2.5 !text-sm ${field.icon ? '!pl-9' : ''}`} />
              </div>
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 btn-secondary">Cancel</button>
            <button type="submit" className="flex-1 py-2.5 btn-primary">Create</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// ====== ORDERS TAB ======
const OrdersTab = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', paymentStatus: '' });

  useEffect(() => {
    setLoading(true);
    getAdminOrders(filters)
      .then(res => setOrders(res.data.orders))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <h2 className="text-2xl font-bold text-stone-100 mb-8" style={{ fontFamily: 'Outfit' }}>All Orders</h2>
      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500"><IconFilter size={14} /></div>
          <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}
            className="input-premium !pl-9 !py-2.5 !text-sm !w-auto appearance-none pr-8 cursor-pointer">
            <option value="">All Statuses</option>
            <option value="new">New</option>
            <option value="preparing">Preparing</option>
            <option value="ready">Ready</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <select value={filters.paymentStatus} onChange={e => setFilters({ ...filters, paymentStatus: e.target.value })}
          className="input-premium !py-2.5 !text-sm !w-auto appearance-none pr-8 cursor-pointer">
          <option value="">All Payments</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="space-y-3">
          {orders.map(order => (
            <div key={order._id} className="premium-card p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className="text-stone-100 font-semibold text-sm">#{order.orderNumber}</span>
                  <span className="text-stone-500 text-xs">{order.restaurantId?.name}</span>
                </div>
                <span className="text-sm font-semibold text-amber-400">{formatCurrency(order.totalAmount)}</span>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-stone-500">
                <span className="flex items-center gap-1"><IconUser size={12} /> {order.customerName}</span>
                <span>{order.tableName}</span>
                <span>{formatDateTime(order.createdAt)}</span>
                <span className={`px-2 py-0.5 rounded-full font-medium ${order.paymentStatus === 'paid' ? 'bg-emerald-600/15 text-emerald-400' : 'bg-amber-600/15 text-amber-400'}`}>
                  {order.paymentStatus}
                </span>
                <span className={`px-2 py-0.5 rounded-full font-medium ${
                  order.orderStatus === 'new' ? 'bg-yellow-600/15 text-yellow-400' :
                  order.orderStatus === 'preparing' ? 'bg-blue-600/15 text-blue-400' :
                  order.orderStatus === 'ready' ? 'bg-emerald-600/15 text-emerald-400' : 'bg-stone-600/15 text-stone-400'
                }`}>
                  {order.orderStatus}
                </span>
              </div>
            </div>
          ))}
          {orders.length === 0 && <p className="text-stone-500 text-center py-16 text-sm">No orders found</p>}
        </div>
      )}
    </motion.div>
  );
};

// ====== SETTINGS TAB ======
const SettingsTab = () => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <h2 className="text-2xl font-bold text-stone-100 mb-8" style={{ fontFamily: 'Outfit' }}>Platform Settings</h2>
      <div className="premium-card p-6 max-w-lg">
        <div className="space-y-6">
          <div>
            <label className="block text-xs font-medium text-stone-400 mb-2">Platform Fee</label>
            <p className="text-3xl font-bold text-amber-400" style={{ fontFamily: 'Outfit' }}>{process.env.PLATFORM_FEE_PERCENT || '5'}%</p>
            <p className="text-xs text-stone-600 mt-1">Configured via PLATFORM_FEE_PERCENT in .env</p>
          </div>
          <div className="divider" />
          <div>
            <label className="block text-xs font-medium text-stone-400 mb-2">Platform Name</label>
            <p className="text-lg text-stone-200 font-medium">QR Dine</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;
