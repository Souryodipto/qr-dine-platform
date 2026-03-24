import { useState, useEffect } from 'react';
import axios from 'axios';
import { Store, Plus, Search, Filter, Mail, Phone, Globe, Shield, Trash2, Edit2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function RestaurantManagement() {
  const [restaurants, setRestaurants] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', ownerName: '', email: '', phone: '', subdomain: '', planId: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resTenants, resPlans] = await Promise.all([
        axios.get('/api/admin/restaurants'),
        axios.get('/api/admin/plans')
      ]);
      setRestaurants(resTenants.data.restaurants || []);
      setPlans(resPlans.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await axios.post('/api/admin/restaurants', form);
      setSuccess(`Created! Password: ${res.data.credentials.password}`);
      fetchData();
      setForm({ name: '', ownerName: '', email: '', phone: '', subdomain: '', planId: '' });
      // Keep modal open to show credentials
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create');
    }
  };

  const toggleStatus = async (id) => {
    try {
      await axios.patch(`/api/admin/restaurants/${id}/toggle`);
      fetchData();
    } catch (err) {
      alert('Failed to toggle status');
    }
  };

  const filtered = restaurants.filter(r => 
    r.name.toLowerCase().includes(search.toLowerCase()) || 
    r.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl heading-font text-brand-brown">Tenants Directory</h2>
          <p className="text-sm text-brand-brown/60 mt-1">Manage all registered restaurant accounts and subdomains.</p>
        </div>
        <button 
          onClick={() => { setIsModalOpen(true); setSuccess(''); setError(''); }}
          className="bg-brand-brown text-beige-50 px-6 py-2 rounded-sm font-bold text-sm flex items-center gap-2 hover:bg-black transition-colors"
        >
          <Plus className="w-4 h-4" /> Provision New Tenant
        </button>
      </div>

      <div className="flex gap-4 items-center bg-white p-4 border border-beige-200 shadow-sm rounded-sm">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-brown/40" />
          <input 
            type="text" 
            placeholder="Search by name, email or subdomain..."
            className="w-full pl-10 pr-4 py-2 bg-beige-50/50 border border-beige-200 rounded-sm focus:outline-none focus:ring-1 focus:ring-brand-brown/20"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-brand-brown/60 border border-beige-200 hover:bg-beige-50 transition-colors rounded-sm">
          <Filter className="w-4 h-4" /> Filters
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          [1,2,3].map(i => <div key={i} className="h-48 bg-white border border-beige-200 animate-pulse rounded-sm" />)
        ) : filtered.map(r => (
          <motion.div 
            layout
            key={r._id} 
            className={`bg-white border rounded-sm shadow-sm overflow-hidden transition-all ${r.isActive ? 'border-beige-200' : 'border-red-200 bg-red-50/10 opacity-75'}`}
          >
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-sm bg-beige-100 flex items-center justify-center text-brand-brown/40 overflow-hidden">
                  {r.logo ? <img src={r.logo} alt="" className="w-full h-full object-cover" /> : <Store className="w-6 h-6" />}
                </div>
                <div className="flex gap-2">
                  <button className="p-2 hover:bg-beige-50 rounded-full text-brand-brown/40 hover:text-brand-brown"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => toggleStatus(r._id)} className={`p-2 rounded-full transition-colors ${r.isActive ? 'text-green-600 hover:bg-green-50' : 'text-red-600 hover:bg-red-50'}`}>
                    <Shield className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <h3 className="font-bold text-lg text-brand-brown">{r.name}</h3>
              <p className="text-[10px] uppercase tracking-widest text-brand-brown/40 font-bold mb-4">{r.ownerName}</p>
              
              <div className="space-y-2 text-xs text-brand-brown/70">
                <div className="flex items-center gap-2"><Mail className="w-3 h-3" /> {r.email}</div>
                {r.subdomain && <div className="flex items-center gap-2"><Globe className="w-3 h-3 text-blue-600" /> {r.subdomain}.yourdomain.com</div>}
                <div className="flex items-center gap-2"><Plus className="w-3 h-3" /> {r.slug}</div>
              </div>
            </div>
            
            <div className="px-6 py-4 bg-beige-50/50 border-t border-beige-200 flex justify-between items-center text-[10px] font-bold uppercase tracking-tighter">
              <span className={r.isActive ? 'text-green-600' : 'text-red-600'}>{r.isActive ? 'Active' : 'Suspended'}</span>
              <span className="text-brand-brown/40">Registered: {new Date(r.createdAt).toLocaleDateString()}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* CREATE MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-white w-full max-w-md shadow-2xl rounded-sm overflow-hidden">
              <div className="bg-brand-brown p-6 text-white flex justify-between items-center">
                <h3 className="heading-font text-xl">New Tenant Provisioning</h3>
                <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5 opacity-60 hover:opacity-100" /></button>
              </div>
              
              <form onSubmit={handleCreate} className="p-6 space-y-4">
                {error && <div className="bg-red-50 text-red-600 p-3 text-xs font-bold border border-red-100">{error}</div>}
                {success && <div className="bg-green-50 text-green-700 p-3 text-xs font-bold border border-green-100 break-all">{success}</div>}
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Restaurant Name</label>
                    <input required className="w-full bg-beige-50 border border-beige-200 p-2 text-sm focus:bg-white transition-colors" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Owner Name</label>
                    <input required className="w-full bg-beige-50 border border-beige-200 p-2 text-sm focus:bg-white" value={form.ownerName} onChange={e => setForm({...form, ownerName: e.target.value})} />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Email Address (Login ID)</label>
                  <input required type="email" className="w-full bg-beige-50 border border-beige-200 p-2 text-sm focus:bg-white" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Custom Subdomain (Optional)</label>
                  <div className="flex items-center gap-2">
                    <input className="flex-grow bg-beige-50 border border-beige-200 p-2 text-sm focus:bg-white" placeholder="e.g. pizzahut" value={form.subdomain} onChange={e => setForm({...form, subdomain: e.target.value})} />
                    <span className="text-[10px] font-bold opacity-30">.yourdomain.com</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Initial Plan Assignment</label>
                  <select required className="w-full bg-beige-50 border border-beige-200 p-2 text-sm focus:bg-white" value={form.planId} onChange={e => setForm({...form, planId: e.target.value})}>
                    <option value="">Select a plan</option>
                    {plans.map(p => <option key={p._id} value={p._id}>{p.name} - ₹{p.price}/{p.billingCycle}</option>)}
                  </select>
                </div>

                <button type="submit" className="w-full bg-brand-brown text-white py-3 font-bold text-sm hover:bg-black transition-all mt-4">
                  Confirm & Provision Tenant
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
