import { useState, useEffect } from 'react';
import axios from 'axios';
import { Store, Activity, DollarSign, TrendingUp, Users, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalRestaurants: 0,
    activeSubscriptions: 0,
    totalRevenue: 0,
    mrr: 0,
    orderStats: { total: 0 }
  });
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const [resStats, resAn] = await Promise.all([
        axios.get('/api/admin/dashboard'),
        axios.get('/api/admin/analytics?days=7')
      ]);
      setStats(resStats.data);
      setAnalytics(resAn.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    { label: 'Monthly Recurring Revenue', value: `₹${stats.mrr}`, icon: DollarSign, color: 'text-green-600', trend: '+12.5%' },
    { label: 'Active Tenants', value: stats.totalRestaurants, icon: Store, color: 'text-brand-brown' },
    { label: 'Premium Subscriptions', value: stats.activeSubscriptions, icon: Users, color: 'text-brand-orange' },
    { label: 'Total Platform Volume', value: stats.orderStats.total, icon: TrendingUp, color: 'text-blue-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl heading-font text-brand-brown uppercase tracking-tighter">Command Center</h2>
          <p className="text-sm text-brand-brown/60 mt-1">Real-time overview of your multi-tenant ecosystem.</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 border border-beige-200 rounded-sm shadow-sm">
          <Calendar className="w-4 h-4 text-brand-brown/40" />
          <span className="text-[10px] font-bold uppercase tracking-widest">{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={i} 
            className="bg-white p-6 border border-beige-200 shadow-sm rounded-sm hover:shadow-md transition-shadow group"
          >
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-brand-brown/40 mb-2">{stat.label}</p>
                <h3 className={`text-3xl heading-font ${stat.color}`}>{stat.value}</h3>
              </div>
              <div className="w-10 h-10 rounded-full bg-beige-50 flex items-center justify-center text-brand-brown/30 group-hover:scale-110 transition-transform">
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
            {stat.trend && (
              <div className="mt-4 flex items-center gap-1 text-[10px] font-bold text-green-600">
                <TrendingUp className="w-3 h-3" /> {stat.trend} <span className="text-brand-brown/30 font-normal">vs last month</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Growth Chart Placeholder */}
        <div className="lg:col-span-2 bg-white border border-beige-200 p-8 rounded-sm shadow-sm flex flex-col justify-center items-center text-center">
          <div className="flex justify-between items-center w-full mb-8">
            <h3 className="text-sm font-black uppercase tracking-widest border-l-4 border-brand-brown pl-4">Revenue & Growth Analytics</h3>
            <div className="flex gap-2">
              <button className="px-3 py-1 bg-brand-brown text-white text-[10px] font-bold uppercase tracking-widest rounded-sm">7 Days</button>
              <button className="px-3 py-1 bg-beige-100 text-brand-brown text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-beige-200 transition-colors">30 Days</button>
            </div>
          </div>
          <div className="h-[300px] w-full flex flex-col items-center justify-center bg-beige-50/30 border border-dashed border-beige-200 rounded-sm">
            <div className="w-16 h-16 bg-beige-100 rounded-full flex items-center justify-center mb-4">
              <Activity className="w-8 h-8 text-brand-brown/20" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-brown/40">Analytics Module Offline</p>
            <p className="text-xs text-brand-brown/60 mt-2 max-w-xs">Data visualization component removed. Contact system administrator for dashboard updates.</p>
          </div>
        </div>

        {/* System Health / Secondary Stats */}
        <div className="bg-brand-brown text-white p-8 rounded-sm shadow-xl flex flex-col">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-orange mb-8">System Integrity</h3>
          
          <div className="space-y-8 flex-grow">
            {[
              { label: 'API Latency', value: '24ms', percent: 92 },
              { label: 'Database Health', value: 'Optimal', percent: 100 },
              { label: 'Media Hosting (Cloudinary)', value: 'Active', percent: 98 },
              { label: 'Stripe Gateway', value: 'Connected', percent: 100 },
            ].map((item, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                  <span className="opacity-60">{item.label}</span>
                  <span className="text-brand-orange">{item.value}</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${item.percent}%` }}
                    className="h-full bg-brand-orange" 
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-8 border-t border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">Global Cluster Ready</span>
            </div>
            <Activity className="w-4 h-4 opacity-20" />
          </div>
        </div>
      </div>

      {/* Test Mode / Developer Tools Section */}
      <div className="bg-beige-50 border border-beige-200 p-8 rounded-sm shadow-sm mt-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <h3 className="text-sm font-black uppercase tracking-widest text-brand-brown/80 flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-orange" />
              Developer Test Mode
            </h3>
            <p className="text-xs text-brand-brown/60">Generate dummy restaurants, menus, and orders for system testing. This will not affect existing production data.</p>
          </div>
          <button 
            onClick={async () => {
              if (window.confirm('Seed database with dummy test data? This will create new restaurants and menus.')) {
                try {
                  const res = await axios.post('/api/admin/seed-test-data');
                  alert(res.data.message);
                  window.location.reload();
                } catch (err) {
                  alert(err.response?.data?.message || 'Seeding failed');
                }
              }
            }}
            className="px-6 py-3 bg-brand-orange hover:bg-brand-orange/90 text-white text-[10px] font-black uppercase tracking-widest rounded-sm transition-all shadow-lg shadow-brand-orange/20 active:scale-95 flex items-center gap-3"
          >
            <Store className="w-4 h-4" />
            Seed Dummy Data
          </button>
        </div>
      </div>
    </div>
  );
}
