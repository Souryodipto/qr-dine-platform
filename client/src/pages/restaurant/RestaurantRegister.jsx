import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../api/api';
import { IconQR, IconLock, IconMail, IconUser, IconPhone, IconMapPin, IconStore } from '../../components/shared/Icons';

const RestaurantRegister = () => {
  const [form, setForm] = useState({
    name: '', ownerName: '', email: '', password: '', phone: '', city: '', cuisineTags: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/restaurant/register', {
        ...form,
        cuisineTags: form.cuisineTags.split(',').map(t => t.trim()).filter(Boolean)
      });
      setSuccess(res.data);
      toast.success('Restaurant registered!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: '#0C0A09' }}>
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-600/20 border border-emerald-600/30 flex items-center justify-center mx-auto mb-6">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-stone-100 mb-2" style={{ fontFamily: 'Outfit' }}>You're all set!</h2>
          <p className="text-stone-400 mb-8">Your restaurant has been registered. Save your login credentials below.</p>

          <div className="premium-card p-6 text-left space-y-4 mb-8">
            <div>
              <p className="text-xs text-stone-500 mb-1">Email</p>
              <p className="text-sm font-mono text-stone-200 bg-stone-900 px-3 py-2 rounded-lg">{success.credentials?.email || form.email}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500 mb-1">Password</p>
              <p className="text-sm font-mono text-emerald-400 bg-stone-900 px-3 py-2 rounded-lg">{success.credentials?.password || form.password}</p>
            </div>
            <p className="text-xs text-amber-500">⚠ Save these credentials — you won't see them again.</p>
          </div>

          <button onClick={() => navigate('/restaurant/login')}
            className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-semibold rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all shadow-lg">
            Go to Login
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex" style={{ background: '#0C0A09' }}>
      {/* Left — Brand Panel */}
      <div className="hidden lg:flex lg:w-5/12 relative items-center justify-center overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #1C1917 0%, #292524 50%, #1C1917 100%)' }} />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full opacity-25"
          style={{ background: 'radial-gradient(circle, rgba(217,119,6,0.4) 0%, transparent 70%)' }} />

        <div className="relative z-10 px-12 max-w-lg">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-lg">
              <IconQR size={24} className="text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-stone-100" style={{ fontFamily: 'Outfit' }}>QR Dine</span>
          </div>
          <h2 className="text-3xl font-bold text-stone-100 mb-4 leading-tight" style={{ fontFamily: 'Outfit' }}>
            Start accepting<br />digital orders today
          </h2>
          <p className="text-stone-400 text-lg leading-relaxed">
            Join hundreds of restaurants already using QR Dine to modernize their ordering experience. Free to start.
          </p>
          <div className="mt-12 grid grid-cols-2 gap-4">
            {[
              { val: '500+', label: 'Restaurants' },
              { val: '50K+', label: 'Orders served' },
              { val: '4.9', label: 'Rating' },
              { val: '< 2min', label: 'Setup time' },
            ].map((stat, i) => (
              <div key={i} className="premium-card p-3 text-center">
                <div className="text-xl font-bold text-amber-400" style={{ fontFamily: 'Outfit' }}>{stat.val}</div>
                <div className="text-xs text-stone-500 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Registration Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="lg:hidden text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center mx-auto mb-3 shadow-lg">
              <IconQR size={20} className="text-white" />
            </div>
            <h1 className="text-lg font-bold text-stone-100" style={{ fontFamily: 'Outfit' }}>QR Dine</h1>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-stone-100 mb-2" style={{ fontFamily: 'Outfit' }}>Create your account</h2>
            <p className="text-stone-500 text-sm">Get started in under 2 minutes — no credit card required</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-400 mb-1.5">Restaurant Name *</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500"><IconStore size={16} /></div>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                    className="input-premium !pl-9 !py-2.5 !text-sm" placeholder="Bean & Brew" required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-400 mb-1.5">Owner Name *</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500"><IconUser size={16} /></div>
                  <input value={form.ownerName} onChange={e => setForm({ ...form, ownerName: e.target.value })}
                    className="input-premium !pl-9 !py-2.5 !text-sm" placeholder="John Doe" required />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-400 mb-1.5">Email *</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500"><IconMail size={16} /></div>
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  className="input-premium !pl-9 !py-2.5 !text-sm" placeholder="you@restaurant.com" required />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-400 mb-1.5">Password *</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500"><IconLock size={16} /></div>
                <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                  className="input-premium !pl-9 !py-2.5 !text-sm" placeholder="Min. 8 characters" required minLength={8} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-400 mb-1.5">Phone</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500"><IconPhone size={16} /></div>
                  <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                    className="input-premium !pl-9 !py-2.5 !text-sm" placeholder="+91 98765" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-400 mb-1.5">City</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500"><IconMapPin size={16} /></div>
                  <input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
                    className="input-premium !pl-9 !py-2.5 !text-sm" placeholder="Mumbai" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-400 mb-1.5">Cuisine Tags</label>
              <input value={form.cuisineTags} onChange={e => setForm({ ...form, cuisineTags: e.target.value })}
                className="input-premium !py-2.5 !text-sm" placeholder="Indian, Italian, Café (comma-separated)" />
            </div>

            <motion.button type="submit" disabled={loading}
              whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
              className="w-full py-3.5 bg-gradient-to-r from-amber-600 to-amber-700 text-white font-semibold rounded-xl hover:from-amber-700 hover:to-amber-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg mt-2"
              style={{ boxShadow: '0 8px 30px rgba(217,119,6,0.2)' }}>
              {loading ? 'Creating account...' : 'Create Restaurant Account'}
            </motion.button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-stone-600 text-sm">
              Already registered? <Link to="/restaurant/login" className="text-emerald-400 hover:text-emerald-300 font-medium">Sign in</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RestaurantRegister;
