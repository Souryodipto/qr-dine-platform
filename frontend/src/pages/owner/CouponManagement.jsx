import { useState, useEffect } from 'react';
import axios from 'axios';
import { Tag, Plus, Trash2, Power, Calendar, Percent, IndianRupee } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CouponManagement() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    description: '',
    discountType: 'percent',
    discountValue: 0,
    minOrderAmount: 0,
    endDate: ''
  });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const res = await axios.get('/api/coupons', { withCredentials: true });
      setCoupons(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/coupons', newCoupon, { withCredentials: true });
      setCoupons([res.data, ...coupons]);
      setShowAddModal(false);
      setNewCoupon({ code: '', description: '', discountType: 'percent', discountValue: 0, minOrderAmount: 0, endDate: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create coupon');
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await axios.patch(`/api/coupons/${id}/toggle`, {}, { withCredentials: true });
      setCoupons(coupons.map(c => c._id === id ? res.data : c));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this coupon?')) return;
    try {
      await axios.delete(`/api/coupons/${id}`, { withCredentials: true });
      setCoupons(coupons.filter(c => c._id !== id));
    } catch (err) {
      alert('Failed to delete coupon');
    }
  };

  if (loading) return <div className="p-8 text-brand-brown/40">Loading your offers...</div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl heading-font mb-1">Offers & Coupons</h2>
          <p className="text-sm text-brand-brown/60 italic font-medium">Manage discounts and rewards for your customers.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-brand-brown text-white px-8 py-3 text-[10px] font-bold uppercase tracking-widest hover:bg-brand-brown/90 transition shadow-lg"
        >
          <Plus className="w-4 h-4 inline-block mr-2" /> New Coupon
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {coupons.map((coupon) => (
          <motion.div 
            key={coupon._id} 
            layout
            className={`bg-white border p-6 flex flex-col justify-between shadow-sm relative overflow-hidden ${coupon.isActive ? 'border-beige-200' : 'opacity-60 bg-beige-50'}`}
          >
             <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-sm ${coupon.isActive ? 'bg-brand-orange/10 text-brand-orange' : 'bg-beige-200 text-beige-500'}`}>
                   <Tag className="w-5 h-5" />
                </div>
                <div className="flex gap-2">
                   <button onClick={() => handleToggle(coupon._id)} className={`p-1.5 rounded-sm transition ${coupon.isActive ? 'text-green-600 hover:bg-green-50' : 'text-beige-400 hover:bg-beige-100'}`}>
                      <Power className="w-4 h-4" />
                   </button>
                   <button onClick={() => handleDelete(coupon._id)} className="p-1.5 text-beige-400 hover:text-red-500 hover:bg-red-50 transition rounded-sm">
                      <Trash2 className="w-4 h-4" />
                   </button>
                </div>
             </div>

             <div>
                <h3 className="text-xl font-bold heading-font tracking-tight mb-1 text-brand-brown">{coupon.code}</h3>
                <p className="text-xs text-brand-brown/60 mb-6 italic leading-relaxed">"{coupon.description || 'No description provided.'}"</p>
                
                <div className="grid grid-cols-2 gap-4 border-t border-beige-100 pt-4">
                   <div>
                      <span className="block text-[8px] font-bold uppercase tracking-widest text-brand-brown/40 mb-1">Discount</span>
                      <span className="font-bold flex items-center gap-1">
                         {coupon.discountType === 'percent' ? `${coupon.discountValue}%` : <>₹{coupon.discountValue}</>}
                         {coupon.discountType === 'percent' ? <Percent className="w-3 h-3 opacity-30" /> : <IndianRupee className="w-3 h-3 opacity-30" />}
                      </span>
                   </div>
                   <div>
                      <span className="block text-[8px] font-bold uppercase tracking-widest text-brand-brown/40 mb-1">Min Order</span>
                      <span className="font-bold">₹{coupon.minOrderAmount}</span>
                   </div>
                </div>
             </div>

             <div className="mt-6 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-brand-brown/40">
                <Calendar className="w-3 h-3" />
                <span>Expires: {coupon.endDate ? new Date(coupon.endDate).toLocaleDateString() : 'Never'}</span>
             </div>
             
             {!coupon.isActive && <div className="absolute top-0 right-0 p-2 bg-beige-200 text-beige-600 text-[8px] font-bold uppercase tracking-widest">Inactive</div>}
          </motion.div>
        ))}
        
        {coupons.length === 0 && (
          <div className="col-span-full py-20 border-2 border-dashed border-beige-200 flex flex-col items-center justify-center text-brand-brown/30 italic">
             <Tag className="w-12 h-12 mb-4 opacity-20" />
             <p>Create your first offer to incentivize your guests.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-brand-brown/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <motion.form 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onSubmit={handleCreate}
              className="bg-white max-w-md w-full p-8 shadow-2xl border border-beige-200"
            >
              <h3 className="text-2xl heading-font mb-8 border-b border-beige-100 pb-4">Create New Offer</h3>
              
              <div className="space-y-6">
                 <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-2 block">Coupon Code</label>
                    <input 
                      required
                      type="text" 
                      value={newCoupon.code} 
                      onChange={e => setNewCoupon({...newCoupon, code: e.target.value.toUpperCase()})}
                      className="w-full bg-beige-50 border border-beige-200 p-3 font-mono font-bold text-lg outline-none focus:border-brand-orange"
                      placeholder="e.g. SAVE20"
                    />
                 </div>

                 <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-2 block">Description</label>
                    <textarea 
                      value={newCoupon.description} 
                      onChange={e => setNewCoupon({...newCoupon, description: e.target.value})}
                      className="w-full bg-beige-50 border border-beige-200 p-3 text-sm outline-none focus:border-brand-orange h-20"
                      placeholder="Short description for customers..."
                    />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-2 block">Type</label>
                        <select 
                          value={newCoupon.discountType}
                          onChange={e => setNewCoupon({...newCoupon, discountType: e.target.value})}
                          className="w-full bg-beige-50 border border-beige-200 p-3 text-sm font-bold outline-none appearance-none"
                        >
                          <option value="percent">Percentage (%)</option>
                          <option value="flat">Flat Amount (₹)</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-2 block">Value</label>
                        <input 
                          required
                          type="number" 
                          value={newCoupon.discountValue}
                          onChange={e => setNewCoupon({...newCoupon, discountValue: e.target.value})}
                          className="w-full bg-beige-50 border border-beige-200 p-3 font-bold outline-none focus:border-brand-orange"
                        />
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-2 block">Min Order (₹)</label>
                        <input 
                          type="number" 
                          value={newCoupon.minOrderAmount}
                          onChange={e => setNewCoupon({...newCoupon, minOrderAmount: e.target.value})}
                          className="w-full bg-beige-50 border border-beige-200 p-3 font-bold outline-none focus:border-brand-orange"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-2 block">Expiry Date</label>
                        <input 
                          type="date" 
                          value={newCoupon.endDate}
                          onChange={e => setNewCoupon({...newCoupon, endDate: e.target.value})}
                          className="w-full bg-beige-50 border border-beige-200 p-2.5 text-xs font-bold outline-none focus:border-brand-orange"
                        />
                    </div>
                 </div>
              </div>

              <div className="flex gap-4 mt-10">
                 <button type="submit" className="flex-1 bg-brand-orange text-white py-4 font-bold text-xs uppercase tracking-widest shadow-lg hover:bg-brand-orange-hover transition">Create Coupon</button>
                 <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 border border-beige-200 text-brand-brown/50 font-bold text-xs uppercase tracking-widest">Cancel</button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
