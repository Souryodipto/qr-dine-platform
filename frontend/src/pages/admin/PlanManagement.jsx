import { useState, useEffect } from 'react';
import axios from 'axios';
import { Layers, Plus, DollarSign, CheckCircle2, Edit3, X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PlanManagement() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', price: '', billingCycle: 'monthly', features: '' });

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const res = await axios.get('/api/admin/plans');
      setPlans(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        features: form.features.split(',').map(f => f.trim()).filter(f => f)
      };
      await axios.post('/api/admin/plans', payload);
      fetchPlans();
      setIsModalOpen(false);
      setForm({ name: '', price: '', billingCycle: 'monthly', features: '' });
    } catch (err) {
      alert('Failed to create plan');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 text-brand-brown">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl heading-font">Subscription Tiers</h2>
          <p className="text-sm text-brand-brown/60 mt-1">Configure pricing models and feature sets for your tenants.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-brand-brown text-beige-50 px-6 py-2 rounded-sm font-bold text-sm flex items-center gap-2 hover:bg-black"
        >
          <Plus className="w-4 h-4" /> Define New Plan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {loading ? (
          [1,2,3].map(i => <div key={i} className="h-64 bg-white border border-beige-200 animate-pulse rounded-sm" />)
        ) : plans.map((plan, i) => (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            key={plan._id} 
            className="bg-white border border-beige-200 rounded-sm shadow-sm overflow-hidden flex flex-col"
          >
            <div className="p-8 border-b border-beige-100 relative">
              <div className="absolute top-4 right-4 text-brand-brown/20 hover:text-brand-brown cursor-pointer">
                <Edit3 className="w-4 h-4" />
              </div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-brown/40 mb-2">{plan.billingCycle}</h3>
              <div className="flex items-end gap-1 mb-4">
                <span className="text-4xl font-bold heading-font uppercase">₹{plan.price}</span>
                <span className="text-xs font-bold opacity-30 pb-1">/ cycle</span>
              </div>
              <h4 className="text-xl font-bold border-l-4 border-brand-brown pl-3">{plan.name}</h4>
            </div>
            
            <div className="p-8 flex-grow space-y-3">
              {plan.features.map((feature, idx) => (
                <div key={idx} className="flex items-start gap-3 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5" />
                  <span className="opacity-70">{feature}</span>
                </div>
              ))}
            </div>

            <div className="p-8 pt-0 mt-auto">
              <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-brand-brown/30">
                <Layers className="w-3 h-3" />
                ID: {plan._id.substring(0, 8)}...
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className="relative bg-white w-full max-w-md shadow-2xl rounded-sm overflow-hidden">
              <div className="bg-brand-brown p-6 text-white flex justify-between items-center">
                <h3 className="heading-font text-xl">Define Subscription Plan</h3>
                <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5 opacity-60 hover:opacity-100" /></button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Plan Name</label>
                  <input required maxLength="20" placeholder="e.g. Gold Tier" className="w-full bg-beige-50 border border-beige-200 p-2 text-sm focus:bg-white transition-colors" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Price (₹)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 opacity-30" />
                      <input required type="number" className="w-full bg-beige-50 border border-beige-200 pl-7 p-2 text-sm focus:bg-white" value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Billing Cycle</label>
                    <select className="w-full bg-beige-50 border border-beige-200 p-2 text-sm focus:bg-white" value={form.billingCycle} onChange={e => setForm({...form, billingCycle: e.target.value})}>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Features (Comma separated)</label>
                  <textarea rows="4" className="w-full bg-beige-50 border border-beige-200 p-2 text-sm focus:bg-white resize-none" placeholder="Unlimited Orders, Custom QR, WhatsApp Alerts..." value={form.features} onChange={e => setForm({...form, features: e.target.value})} />
                </div>

                <button type="submit" className="w-full bg-brand-brown text-white py-3 font-bold text-sm flex items-center justify-center gap-2 hover:bg-black transition-all mt-4">
                  <Save className="w-4 h-4" /> Save Pricing Tier
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
