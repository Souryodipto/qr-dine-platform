import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import {
  getProfile, updateProfile, uploadLogo, uploadCover, changePassword,
  getCategories, createCategory, updateCategory, toggleCategory, deleteCategory, reorderCategories,
  getAllMenuItems, createMenuItem, updateMenuItem, toggleMenuItem, deleteMenuItem,
  getTables, createTable, createTablesBulk, updateTable, toggleTable, deleteTable, regenerateQR,
  deactivateAllTables, activateAllTables,
  getLiveOrders, updateOrderStatus, getOrderStats,
  getAnalytics, logout
} from '../../api/api';
import { formatCurrency, getDietIcon, getStatusEmoji, getStatusColor, formatDateTime, formatTime } from '../../utils/formatCurrency';
import { useSocket } from '../../hooks/useSocket';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import {
  IconOrders, IconMenu, IconTables, IconProfile, IconAnalytics, IconSettings,
  IconLogout, IconPlus, IconTrash, IconEdit, IconRefresh, IconX, IconCheck,
  IconEye, IconEyeOff, IconUpload, IconQR, IconMoney, IconUser, IconStore,
  IconLock, IconImage, IconBell, DietVeg, DietNonVeg, DietVegan, getDietComponent,
  IconStar, IconChefHat
} from '../../components/shared/Icons';

const RestaurantDashboard = () => {
  const [activeTab, setActiveTab] = useState('orders');
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    getProfile().then(res => setProfile(res.data)).catch(() => {});
  }, []);

  const tabs = [
    { id: 'orders', label: 'Live Orders', icon: IconOrders },
    { id: 'menu', label: 'Menu', icon: IconMenu },
    { id: 'tables', label: 'Tables & QR', icon: IconTables },
    { id: 'profile', label: 'Profile', icon: IconProfile },
    { id: 'analytics', label: 'Analytics', icon: IconAnalytics },
    { id: 'settings', label: 'Settings', icon: IconSettings }
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/restaurant/login');
    toast.success('Logged out');
  };

  return (
    <div className="min-h-screen" style={{ background: '#0C0A09' }}>
      {/* Sidebar */}
      <div className="fixed left-0 top-0 w-64 h-full sidebar z-10 hidden lg:flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl flex items-center justify-center overflow-hidden">
              {profile?.logo ? <img src={profile.logo} className="w-full h-full object-cover" alt="" /> : <IconStore size={18} className="text-white" />}
            </div>
            <div>
              <h1 className="text-white font-bold text-sm truncate" style={{ fontFamily: 'Outfit' }}>{profile?.name || 'Restaurant'}</h1>
              <p className="text-xs text-stone-500">Dashboard</p>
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
                activeTab === tab.id ? 'bg-emerald-600 text-white' : 'text-stone-400 hover:bg-stone-800'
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
          {activeTab === 'orders' && <LiveOrdersTab key="orders" restaurantId={profile?._id} />}
          {activeTab === 'menu' && <MenuTab key="menu" />}
          {activeTab === 'tables' && <TablesTab key="tables" restaurantSlug={profile?.slug} />}
          {activeTab === 'profile' && <ProfileTab key="profile" profile={profile} setProfile={setProfile} />}
          {activeTab === 'analytics' && <AnalyticsTab key="analytics" currency={profile?.currency} />}
          {activeTab === 'settings' && <SettingsTab key="settings" />}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ====== LIVE ORDERS TAB ======
const LiveOrdersTab = ({ restaurantId }) => {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const audioRef = useRef(null);
  const { onNewOrder } = useSocket(restaurantId);

  const loadOrders = useCallback(() => {
    Promise.all([getLiveOrders(), getOrderStats()])
      .then(([ordersRes, statsRes]) => { setOrders(ordersRes.data); setStats(statsRes.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  useEffect(() => {
    const unsub = onNewOrder((order) => {
      setOrders(prev => [order, ...prev]);
      toast.success(`New order #${order.orderNumber} from ${order.tableName}!`, { duration: 5000 });
      try { audioRef.current?.play(); } catch (e) {}
      document.title = `🔔 New Order! — QR Dine`;
      setTimeout(() => { document.title = 'QR Dine — Dashboard'; }, 5000);
    });
    return unsub;
  }, [onNewOrder]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, orderStatus: newStatus } : o));
      toast.success(`Order updated to ${newStatus}`);
    } catch (err) { toast.error('Failed to update status'); }
  };

  if (loading) return <LoadingSpinner size="lg" text="Loading orders..." />;

  const statusOrder = ['new', 'preparing', 'ready', 'completed'];
  const statusStyles = {
    new: { border: 'border-l-yellow-500', dot: 'status-dot-new', bg: 'bg-yellow-600/15 text-yellow-400 border-yellow-600/20' },
    preparing: { border: 'border-l-blue-500', dot: 'status-dot-preparing', bg: 'bg-blue-600/15 text-blue-400 border-blue-600/20' },
    ready: { border: 'border-l-emerald-500', dot: 'status-dot-ready', bg: 'bg-emerald-600/15 text-emerald-400 border-emerald-600/20' },
    completed: { border: 'border-l-stone-600', dot: 'status-dot-completed', bg: 'bg-stone-600/15 text-stone-400 border-stone-600/20' }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <audio ref={audioRef} preload="auto">
        <source src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbsGczIj2NxN3LdEQrPYWw2difWjI3dp2t2bRkNCsxi6rUsX9LKDGFsMOrf0grL32xwq6HUi4qe7XJtYdTMCl4tcW2kVg0KHO3ybuUXDEocrrKv5VfNSVwt8nDmmI3JXO4" />
      </audio>

      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-stone-100" style={{ fontFamily: 'Outfit' }}>Live Orders</h2>
        <button onClick={loadOrders} className="btn-secondary !py-2 flex items-center gap-2 text-sm">
          <IconRefresh size={14} /> Refresh
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
          <div className="premium-card p-4 text-center">
            <div className="text-xl font-bold text-stone-100">{stats.todayOrders}</div>
            <div className="text-xs text-stone-500 mt-1">Today's Orders</div>
          </div>
          <div className="premium-card p-4 text-center">
            <div className="text-xl font-bold text-amber-400">{formatCurrency(stats.todayRevenue)}</div>
            <div className="text-xs text-stone-500 mt-1">Today's Revenue</div>
          </div>
          {Object.entries(stats.statusCounts).map(([status, count]) => (
            <div key={status} className="premium-card p-4 text-center">
              <div className="text-xl font-bold text-stone-100">{count}</div>
              <div className="text-xs text-stone-500 mt-1 flex items-center justify-center gap-1.5">
                <span className={`status-dot ${statusStyles[status]?.dot || ''}`} /> {status}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-4">
        {orders.map(order => (
          <motion.div key={order._id} layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            className={`premium-card p-5 border-l-4 ${statusStyles[order.orderStatus]?.border || 'border-l-stone-600'}`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-stone-700/50 flex items-center justify-center">
                  <IconTables size={14} className="text-stone-400" />
                </div>
                <div>
                  <span className="text-stone-100 font-semibold text-sm">{order.tableName}</span>
                  <span className="text-stone-500 text-xs ml-2">#{order.orderNumber}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${order.paymentStatus === 'paid' ? 'bg-emerald-600/15 text-emerald-400 border-emerald-600/20' : 'bg-amber-600/15 text-amber-400 border-amber-600/20'}`}>
                  {order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                </span>
                <span className="text-xs text-stone-500">{formatTime(order.createdAt)}</span>
              </div>
            </div>

            <div className="space-y-1 mb-3 pb-3 border-b border-stone-700/30">
              {order.items.map((item, i) => {
                const DietIcon = getDietComponent(item.dietType);
                return (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-stone-300 flex items-center gap-2">
                      <DietIcon size={14} /> {item.quantity}× {item.name}
                    </span>
                    <span className="text-stone-500">{formatCurrency(item.unitPrice * item.quantity)}</span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-sm mb-3">
              <span className="text-stone-500 flex items-center gap-1.5"><IconUser size={14} /> {order.customerName}</span>
              <span className="text-stone-100 font-semibold">Total: {formatCurrency(order.totalAmount)}</span>
            </div>

            {order.specialInstructions && (
              <div className="bg-amber-600/10 text-amber-300 text-xs px-3 py-2 rounded-lg mb-3 border border-amber-600/15">
                {order.specialInstructions}
              </div>
            )}

            <div className="flex gap-2 flex-wrap">
              {statusOrder.map(status => (
                <button key={status} onClick={() => handleStatusUpdate(order._id, status)}
                  disabled={order.orderStatus === status}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                    order.orderStatus === status
                      ? statusStyles[status].bg + ' border'
                      : 'bg-stone-800 text-stone-400 border-stone-700 hover:bg-stone-700'
                  }`}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
          </motion.div>
        ))}
        {orders.length === 0 && (
          <div className="premium-card p-16 text-center">
            <IconOrders size={40} className="text-stone-700 mx-auto mb-3" />
            <p className="text-stone-500">No orders today yet. Orders will appear here in real-time!</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ====== MENU TAB ======
const MenuTab = () => {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showItemForm, setShowItemForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [newCatName, setNewCatName] = useState('');

  const loadData = () => {
    setLoading(true);
    Promise.all([getCategories(), getAllMenuItems()])
      .then(([catRes, itemRes]) => { setCategories(catRes.data); setItems(itemRes.data); })
      .catch(() => toast.error('Failed to load menu'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const handleAddCategory = async () => {
    if (!newCatName.trim()) return;
    await createCategory({ name: newCatName });
    setNewCatName(''); loadData(); toast.success('Category added');
  };

  const handleToggleCat = async (id) => { await toggleCategory(id); loadData(); };
  const handleDeleteCat = async (id) => {
    try { await deleteCategory(id); loadData(); toast.success('Deleted'); }
    catch(e) { toast.error(e.response?.data?.message || 'Cannot delete'); }
  };
  const handleToggleItem = async (id) => { await toggleMenuItem(id); loadData(); };
  const handleDeleteItem = async (id) => { await deleteMenuItem(id); loadData(); toast.success('Deleted'); };

  const handleSaveItem = async (formData, isEdit) => {
    try {
      if (isEdit) await updateMenuItem(editItem._id, formData);
      else await createMenuItem(formData);
      setShowItemForm(false); setEditItem(null); loadData();
      toast.success(isEdit ? 'Item updated' : 'Item added');
    } catch(e) { toast.error('Failed to save item'); }
  };

  if (loading) return <LoadingSpinner size="lg" text="Loading menu..." />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-stone-100" style={{ fontFamily: 'Outfit' }}>Menu Management</h2>
        <button onClick={() => { setEditItem(null); setShowItemForm(true); }}
          className="btn-primary !py-2.5 flex items-center gap-2">
          <IconPlus size={16} /> Add Item
        </button>
      </div>

      <div className="flex gap-3 mb-8">
        <input value={newCatName} onChange={e => setNewCatName(e.target.value)} placeholder="New category name..."
          className="input-premium !py-2.5 !text-sm flex-1"
          onKeyDown={e => e.key === 'Enter' && handleAddCategory()} />
        <button onClick={handleAddCategory} className="btn-secondary !py-2.5 text-sm whitespace-nowrap">Add Category</button>
      </div>

      {showItemForm && (
        <MenuItemFormModal categories={categories} editItem={editItem}
          onClose={() => { setShowItemForm(false); setEditItem(null); }}
          onSave={handleSaveItem} />
      )}

      {categories.map(cat => {
        const catItems = items.filter(i => i.categoryId === cat._id);
        return (
          <div key={cat._id} className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <h3 className={`text-base font-semibold ${cat.isVisible ? 'text-stone-100' : 'text-stone-500 line-through'}`} style={{ fontFamily: 'Outfit' }}>{cat.name}</h3>
                <span className="text-xs text-stone-600">({catItems.length} items)</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleToggleCat(cat._id)}
                  className="text-xs px-2.5 py-1.5 rounded-lg bg-stone-800 text-stone-400 hover:bg-stone-700 border border-stone-700/50 flex items-center gap-1">
                  {cat.isVisible ? <><IconEyeOff size={12} /> Hide</> : <><IconEye size={12} /> Show</>}
                </button>
                <button onClick={() => handleDeleteCat(cat._id)}
                  className="text-xs px-2.5 py-1.5 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 border border-red-600/20 flex items-center gap-1">
                  <IconTrash size={12} />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {catItems.map(item => {
                const DietIcon = getDietComponent(item.dietType);
                return (
                  <div key={item._id} className={`premium-card p-4 ${!item.isAvailable ? 'opacity-50' : ''}`}>
                    <div className="flex items-start gap-3">
                      {item.imageUrl && (
                        <img src={item.imageUrl} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <DietIcon size={14} />
                          <h4 className="text-stone-100 font-medium text-sm truncate">{item.name}</h4>
                          {item.isBestSeller && <IconStar size={12} className="text-amber-400 shrink-0" />}
                          {item.isChefSpecial && <IconChefHat size={12} className="text-violet-400 shrink-0" />}
                        </div>
                        <p className="text-xs text-stone-500 line-clamp-2">{item.description}</p>
                        <p className="text-amber-400 font-semibold text-sm mt-1">{formatCurrency(item.price)}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3 pt-3 border-t border-stone-700/30">
                      <button onClick={() => { setEditItem(item); setShowItemForm(true); }}
                        className="text-xs px-2.5 py-1.5 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 border border-blue-600/20 flex items-center gap-1">
                        <IconEdit size={12} /> Edit
                      </button>
                      <button onClick={() => handleToggleItem(item._id)}
                        className="text-xs px-2.5 py-1.5 rounded-lg bg-amber-600/10 text-amber-400 hover:bg-amber-600/20 border border-amber-600/20">
                        {item.isAvailable ? 'Unavail' : 'Avail'}
                      </button>
                      <button onClick={() => handleDeleteItem(item._id)}
                        className="text-xs px-2.5 py-1.5 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20 border border-red-600/20">
                        <IconTrash size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            {catItems.length === 0 && <p className="text-stone-600 text-sm py-4 text-center">No items in this category</p>}
          </div>
        );
      })}
      {categories.length === 0 && (
        <div className="premium-card p-16 text-center">
          <IconMenu size={40} className="text-stone-700 mx-auto mb-3" />
          <p className="text-stone-500">Create your first category to start adding menu items.</p>
        </div>
      )}
    </motion.div>
  );
};

// Menu Item Form Modal
const MenuItemFormModal = ({ categories, editItem, onClose, onSave }) => {
  const [form, setForm] = useState({
    name: editItem?.name || '', description: editItem?.description || '',
    price: editItem?.price || '', categoryId: editItem?.categoryId || categories[0]?._id || '',
    dietType: editItem?.dietType || 'veg', isBestSeller: editItem?.isBestSeller || false,
    isChefSpecial: editItem?.isChefSpecial || false,
  });
  const [image, setImage] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([key, val]) => formData.append(key, val));
    if (image) formData.append('image', image);
    onSave(formData, !!editItem);
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="premium-card p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-stone-100" style={{ fontFamily: 'Outfit' }}>{editItem ? 'Edit' : 'Add'} Menu Item</h3>
          <button onClick={onClose} className="text-stone-500 hover:text-stone-300"><IconX size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-400 mb-1.5">Name</label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required
              className="input-premium !py-2.5 !text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-400 mb-1.5">Description</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2}
              className="input-premium !py-2.5 !text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-400 mb-1.5">Price</label>
              <input type="number" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required
                className="input-premium !py-2.5 !text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-400 mb-1.5">Category</label>
              <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}
                className="input-premium !py-2.5 !text-sm cursor-pointer">
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-400 mb-1.5">Diet Type</label>
            <div className="flex gap-2">
              {[{ val: 'veg', label: 'Veg', Icon: DietVeg }, { val: 'non-veg', label: 'Non-Veg', Icon: DietNonVeg }, { val: 'vegan', label: 'Vegan', Icon: DietVegan }].map(d => (
                <button key={d.val} type="button" onClick={() => setForm({ ...form, dietType: d.val })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border flex items-center gap-2 ${
                    form.dietType === d.val ? 'bg-emerald-600/15 text-emerald-400 border-emerald-600/30' : 'bg-stone-800 text-stone-400 border-stone-700 hover:bg-stone-700'
                  }`}>
                  <d.Icon size={14} /> {d.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm text-stone-300 cursor-pointer">
              <input type="checkbox" checked={form.isBestSeller} onChange={e => setForm({ ...form, isBestSeller: e.target.checked })}
                className="w-4 h-4 rounded accent-amber-500" /> <IconStar size={14} className="text-amber-400" /> Best Seller
            </label>
            <label className="flex items-center gap-2 text-sm text-stone-300 cursor-pointer">
              <input type="checkbox" checked={form.isChefSpecial} onChange={e => setForm({ ...form, isChefSpecial: e.target.checked })}
                className="w-4 h-4 rounded accent-violet-500" /> <IconChefHat size={14} className="text-violet-400" /> Chef's Special
            </label>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-400 mb-1.5">Image</label>
            <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])}
              className="w-full text-sm text-stone-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:bg-amber-600 file:text-white file:border-0 file:text-sm file:font-medium hover:file:bg-amber-700 file:cursor-pointer" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 btn-secondary">Cancel</button>
            <button type="submit" className="flex-1 py-2.5 btn-primary">{editItem ? 'Update' : 'Add Item'}</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// ====== TABLES TAB ======
const TablesTab = ({ restaurantSlug }) => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bulkCount, setBulkCount] = useState(6);
  const [previewQR, setPreviewQR] = useState(null);
  const frontendUrl = window.location.origin;

  const loadTables = () => {
    setLoading(true);
    getTables().then(res => setTables(res.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { loadTables(); }, []);

  const handleBulkCreate = async () => { await createTablesBulk({ count: bulkCount }); toast.success(`${bulkCount} tables created!`); loadTables(); };
  const handleToggle = async (id) => { await toggleTable(id); loadTables(); };
  const handleDelete = async (id) => { await deleteTable(id); loadTables(); toast.success('Table deleted'); };
  const handleRegenerateQR = async (id) => {
    if (confirm('This will invalidate the existing QR code. Continue?')) {
      await regenerateQR(id); loadTables(); toast.success('QR regenerated');
    }
  };

  if (loading) return <LoadingSpinner size="lg" text="Loading tables..." />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <h2 className="text-2xl font-bold text-stone-100 mb-8" style={{ fontFamily: 'Outfit' }}>Tables & QR Codes</h2>

      <div className="premium-card p-5 mb-8">
        <h3 className="text-stone-100 text-sm font-semibold mb-3">Quick Setup</h3>
        <div className="flex gap-3 items-end flex-wrap">
          <div>
            <label className="block text-xs text-stone-500 mb-1">Number of tables</label>
            <input type="number" min="1" max="100" value={bulkCount} onChange={e => setBulkCount(parseInt(e.target.value))}
              className="input-premium !w-24 !py-2 !text-sm" />
          </div>
          <button onClick={handleBulkCreate} className="btn-primary !py-2 text-sm flex items-center gap-2">
            <IconPlus size={14} /> Generate Tables & QRs
          </button>
          <button onClick={() => { activateAllTables(); loadTables(); toast.success('All activated'); }}
            className="btn-secondary !py-2 text-xs">Activate All</button>
          <button onClick={() => { deactivateAllTables(); loadTables(); toast.success('All deactivated'); }}
            className="btn-secondary !py-2 text-xs">Deactivate All</button>
        </div>
      </div>

      {previewQR && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setPreviewQR(null)}>
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-8 max-w-sm w-full text-center" onClick={e => e.stopPropagation()}>
            <p className="text-stone-500 text-sm mb-2">{previewQR.restaurantName || 'Your Restaurant'}</p>
            <div className="flex justify-center mb-4">
              <QRCodeSVG value={`${frontendUrl}/menu/${restaurantSlug}?table=${previewQR.tableNumber}`} size={200} level="H"
                includeMargin fgColor="#1C1917" />
            </div>
            <p className="text-2xl font-bold text-stone-800 mb-1" style={{ fontFamily: 'Outfit' }}>{previewQR.tableName}</p>
            <p className="text-stone-500 text-sm">Scan to view menu & order</p>
            <p className="text-stone-400 text-xs mt-1">No app needed · Opens instantly</p>
            <button onClick={() => setPreviewQR(null)} className="mt-5 px-6 py-2.5 bg-stone-800 text-white rounded-xl text-sm font-medium">Close</button>
          </motion.div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {tables.map(table => (
          <motion.div key={table._id} layout className={`premium-card p-4 text-center relative ${!table.isActive ? 'opacity-50' : ''}`}>
            <div className={`absolute top-3 right-3 w-2.5 h-2.5 rounded-full ${table.isActive ? 'bg-emerald-500' : 'bg-red-500'}`} />
            <div className="cursor-pointer" onClick={() => setPreviewQR(table)}>
              <QRCodeSVG value={`${frontendUrl}/menu/${restaurantSlug}?table=${table.tableNumber}`} size={100} level="M"
                className="mx-auto mb-3" fgColor={table.isActive ? '#F5F5F4' : '#78716C'} bgColor="transparent" />
            </div>
            <p className="text-stone-100 font-semibold text-sm mb-1">{table.tableName}</p>
            <p className="text-xs text-stone-500 mb-3">#{table.tableNumber}</p>
            <div className="flex flex-wrap gap-1 justify-center">
              <button onClick={() => handleToggle(table._id)} className="text-[10px] px-2 py-1 rounded-lg bg-stone-800 text-stone-400 hover:bg-stone-700 border border-stone-700/50">
                {table.isActive ? 'Disable' : 'Enable'}
              </button>
              <button onClick={() => setPreviewQR(table)} className="text-[10px] px-2 py-1 rounded-lg bg-stone-800 text-stone-400 hover:bg-stone-700 border border-stone-700/50">
                <IconEye size={10} />
              </button>
              <button onClick={() => handleRegenerateQR(table._id)} className="text-[10px] px-2 py-1 rounded-lg bg-blue-600/10 text-blue-400 border border-blue-600/20 hover:bg-blue-600/20">
                <IconRefresh size={10} />
              </button>
              <button onClick={() => handleDelete(table._id)} className="text-[10px] px-2 py-1 rounded-lg bg-red-600/10 text-red-400 border border-red-600/20 hover:bg-red-600/20">
                <IconTrash size={10} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
      {tables.length === 0 && (
        <div className="premium-card p-16 text-center">
          <IconQR size={40} className="text-stone-700 mx-auto mb-3" />
          <p className="text-stone-500">No tables yet. Use Quick Setup to create tables with QR codes.</p>
        </div>
      )}
    </motion.div>
  );
};

// ====== PROFILE TAB ======
const ProfileTab = ({ profile, setProfile }) => {
  const [form, setForm] = useState(profile || {});
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (profile) setForm(profile); }, [profile]);

  const handleSave = async () => {
    setSaving(true);
    try { const res = await updateProfile(form); setProfile(res.data.restaurant); toast.success('Profile updated!'); }
    catch(e) { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const handleImageUpload = async (type, file) => {
    const fd = new FormData(); fd.append('image', file);
    try {
      const res = type === 'logo' ? await uploadLogo(fd) : await uploadCover(fd);
      setProfile(prev => ({ ...prev, [type === 'logo' ? 'logo' : 'coverImage']: res.data.imageUrl }));
      toast.success(`${type} uploaded!`);
    } catch(e) { toast.error('Upload failed'); }
  };

  if (!form) return <LoadingSpinner />;

  const fields = [
    { key: 'name', label: 'Restaurant Name' }, { key: 'description', label: 'Description / Tagline' },
    { key: 'phone', label: 'Phone' }, { key: 'address', label: 'Address' },
    { key: 'city', label: 'City' }, { key: 'pincode', label: 'Pincode' },
    { key: 'estimatedPrepTime', label: 'Estimated Prep Time' }, { key: 'customMessage', label: 'Custom Message' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <h2 className="text-2xl font-bold text-stone-100 mb-8" style={{ fontFamily: 'Outfit' }}>Restaurant Profile</h2>
      <div className="max-w-2xl space-y-6">
        <div className="premium-card p-5">
          <h3 className="text-stone-100 font-semibold text-sm mb-4">Branding</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-stone-500 mb-2">Logo</label>
              {profile?.logo && <img src={profile.logo} alt="" className="w-20 h-20 rounded-xl object-cover mb-2" />}
              <input type="file" accept="image/*" onChange={e => handleImageUpload('logo', e.target.files[0])}
                className="text-xs text-stone-400 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:bg-amber-600 file:text-white file:border-0 file:text-xs file:cursor-pointer" />
            </div>
            <div>
              <label className="block text-xs text-stone-500 mb-2">Cover Image</label>
              {profile?.coverImage && <img src={profile.coverImage} alt="" className="w-full h-20 rounded-xl object-cover mb-2" />}
              <input type="file" accept="image/*" onChange={e => handleImageUpload('cover', e.target.files[0])}
                className="text-xs text-stone-400 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:bg-amber-600 file:text-white file:border-0 file:text-xs file:cursor-pointer" />
            </div>
          </div>
        </div>

        <div className="premium-card p-5">
          <h3 className="text-stone-100 font-semibold text-sm mb-4">Details</h3>
          <div className="space-y-4">
            {fields.map(field => (
              <div key={field.key}>
                <label className="block text-xs text-stone-500 mb-1.5">{field.label}</label>
                <input value={form[field.key] || ''} onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                  className="input-premium !py-2.5 !text-sm" />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-stone-500 mb-1.5">Tax %</label>
                <input type="number" value={form.taxPercent || 5} onChange={e => setForm({ ...form, taxPercent: parseFloat(e.target.value) })}
                  className="input-premium !py-2.5 !text-sm" />
              </div>
              <div>
                <label className="block text-xs text-stone-500 mb-1.5">Brand Color</label>
                <input type="color" value={form.brandColor || '#D97706'} onChange={e => setForm({ ...form, brandColor: e.target.value })}
                  className="w-full h-10 bg-stone-800 border border-stone-700 rounded-xl cursor-pointer" />
              </div>
            </div>
          </div>
          <button onClick={handleSave} disabled={saving}
            className="mt-6 w-full py-3 btn-primary disabled:opacity-50">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// ====== ANALYTICS TAB ======
const AnalyticsTab = ({ currency }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalytics().then(res => setData(res.data)).catch(() => toast.error('Failed to load analytics')).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" text="Loading analytics..." />;
  if (!data) return null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <h2 className="text-2xl font-bold text-stone-100 mb-8" style={{ fontFamily: 'Outfit' }}>Analytics</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Total Orders', value: data.summary.allTime.totalOrders || 0, color: 'text-stone-100', icon: IconOrders },
          { label: 'Total Revenue', value: formatCurrency(data.summary.allTime.totalRevenue || 0, currency), color: 'text-amber-400', icon: IconMoney },
          { label: 'Avg Order Value', value: formatCurrency(data.summary.allTime.avgOrderValue || 0, currency), color: 'text-emerald-400', icon: IconAnalytics },
          { label: 'Unique Customers', value: data.summary.uniqueCustomers, color: 'text-blue-400', icon: IconUser },
        ].map((stat, i) => (
          <div key={i} className="premium-card p-5 text-center">
            <stat.icon size={20} className="text-stone-600 mx-auto mb-2" />
            <div className={`text-2xl font-bold ${stat.color}`} style={{ fontFamily: 'Outfit' }}>{stat.value}</div>
            <div className="text-xs text-stone-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="premium-card p-6 mb-8">
        <h3 className="text-base font-semibold text-stone-100 mb-5" style={{ fontFamily: 'Outfit' }}>Top 10 Items</h3>
        <div className="space-y-3">
          {data.topItems.map((item, i) => (
            <div key={i} className="flex items-center justify-between py-2.5 border-b border-stone-700/30 last:border-0">
              <div className="flex items-center gap-3">
                <span className="text-stone-600 text-sm w-6 font-medium">{i + 1}.</span>
                <span className="text-stone-200 text-sm">{item._id}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs text-stone-500">{item.count} ordered</span>
                <span className="text-sm font-semibold text-amber-400">{formatCurrency(item.revenue, currency)}</span>
              </div>
            </div>
          ))}
          {data.topItems.length === 0 && <p className="text-stone-600 text-center py-4 text-sm">No data yet</p>}
        </div>
      </div>

      <div className="premium-card p-6">
        <h3 className="text-base font-semibold text-stone-100 mb-5" style={{ fontFamily: 'Outfit' }}>Daily Revenue (Last 30 Days)</h3>
        <div className="space-y-2">
          {data.dailyRevenue.map((day, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-xs text-stone-500 w-24">{day._id}</span>
              <div className="flex-1 bg-stone-800 rounded-full h-5 overflow-hidden">
                <div className="bg-amber-600/50 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, (day.revenue / Math.max(...data.dailyRevenue.map(d => d.revenue))) * 100)}%` }} />
              </div>
              <span className="text-xs text-amber-400 w-24 text-right">{formatCurrency(day.revenue, currency)}</span>
            </div>
          ))}
          {data.dailyRevenue.length === 0 && <p className="text-stone-600 text-center py-4 text-sm">No data yet</p>}
        </div>
      </div>
    </motion.div>
  );
};

// ====== SETTINGS TAB ======
const SettingsTab = () => {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password changed!');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch(e) { toast.error(e.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <h2 className="text-2xl font-bold text-stone-100 mb-8" style={{ fontFamily: 'Outfit' }}>Settings</h2>
      <div className="max-w-md">
        <div className="premium-card p-6">
          <div className="flex items-center gap-2 mb-6">
            <IconLock size={18} className="text-stone-400" />
            <h3 className="text-stone-100 font-semibold text-sm">Change Password</h3>
          </div>
          <form onSubmit={handleChangePassword} className="space-y-4">
            {[
              { key: 'currentPassword', label: 'Current Password' },
              { key: 'newPassword', label: 'New Password' },
              { key: 'confirmPassword', label: 'Confirm New Password' },
            ].map(field => (
              <div key={field.key}>
                <label className="block text-xs text-stone-500 mb-1.5">{field.label}</label>
                <input type="password" value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })} required
                  minLength={field.key === 'newPassword' ? 8 : undefined}
                  className="input-premium !py-2.5 !text-sm" />
              </div>
            ))}
            <button type="submit" disabled={loading} className="w-full py-3 btn-primary disabled:opacity-50 mt-2">
              {loading ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
};

export default RestaurantDashboard;
