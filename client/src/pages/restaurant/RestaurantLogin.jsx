import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { restaurantLogin } from '../../api/api';
import { IconQR, IconLock, IconMail, IconOrders, IconMenu, IconAnalytics } from '../../components/shared/Icons';

const RestaurantLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await restaurantLogin({ email, password });
      toast.success('Welcome back!');
      navigate('/restaurant/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#0C0A09' }}>
      {/* Left — Brand Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #1C1917 0%, #292524 50%, #1C1917 100%)' }} />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full opacity-25"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.4) 0%, transparent 70%)' }} />

        <div className="relative z-10 px-16 max-w-lg">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg">
              <IconQR size={24} className="text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-stone-100" style={{ fontFamily: 'Outfit' }}>QR Dine</span>
          </div>
          <h2 className="text-3xl font-bold text-stone-100 mb-4 leading-tight" style={{ fontFamily: 'Outfit' }}>
            Your restaurant,<br />powered up
          </h2>
          <p className="text-stone-400 text-lg leading-relaxed mb-12">
            Manage your menu, track orders in real-time, and grow your business with powerful insights.
          </p>

          <div className="space-y-3">
            {[
              { icon: IconOrders, text: 'Live order tracking' },
              { icon: IconMenu, text: 'Full menu management' },
              { icon: IconAnalytics, text: 'Revenue analytics' },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-stone-800/40 border border-stone-700/30">
                <item.icon size={16} className="text-emerald-400" />
                <span className="text-sm text-stone-300">{item.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-10">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center mx-auto mb-4 shadow-lg">
              <IconQR size={24} className="text-white" />
            </div>
            <h1 className="text-xl font-bold text-stone-100" style={{ fontFamily: 'Outfit' }}>QR Dine</h1>
            <p className="text-stone-500 text-sm mt-1">Restaurant Dashboard</p>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-stone-100 mb-2" style={{ fontFamily: 'Outfit' }}>Welcome back</h2>
            <p className="text-stone-500 text-sm">Sign in to your restaurant dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-stone-300 mb-2">Email</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500">
                  <IconMail size={18} />
                </div>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="input-premium !pl-11"
                  placeholder="restaurant@example.com" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-300 mb-2">Password</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500">
                  <IconLock size={18} />
                </div>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  className="input-premium !pl-11"
                  placeholder="••••••••••" required />
              </div>
            </div>
            <motion.button type="submit" disabled={loading}
              whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-semibold rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              style={{ boxShadow: '0 8px 30px rgba(16,185,129,0.2)' }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </motion.button>
          </form>

          <div className="mt-8 space-y-3 text-center">
            <p className="text-stone-600 text-sm">
              Don't have an account? <Link to="/restaurant/register" className="text-emerald-400 hover:text-emerald-300 font-medium">Register here</Link>
            </p>
            <p className="text-stone-600 text-sm">
              Platform admin? <Link to="/admin/login" className="text-stone-400 hover:text-stone-300">Admin login</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RestaurantLogin;
