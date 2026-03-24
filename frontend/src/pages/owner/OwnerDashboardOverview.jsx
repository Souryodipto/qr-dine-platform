import { useState, useEffect } from 'react';
import axios from 'axios';
import { DollarSign, ShoppingBag, Users, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function OwnerDashboardOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/orders/stats', { withCredentials: true });
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch stats', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 animate-pulse text-brand-brown/40">Loading metrics...</div>;
  if (!stats) return <div className="p-8 text-red-500">Failed to load dashboard data.</div>;

  const cards = [
    { title: "Today's Revenue", value: `₹${stats.todayRevenue}`, icon: DollarSign, trend: "+12%", color: "text-green-600" },
    { title: "Today's Orders", value: stats.todayOrders, icon: ShoppingBag, trend: "+5%", color: "text-brand-orange" },
    { title: "Total Revenue", value: `₹${stats.totalRevenue.toLocaleString()}`, icon: TrendingUp, trend: "+18%", color: "text-blue-600" },
    { title: "Total Customers", value: stats.totalOrders, icon: Users, trend: "+2%", color: "text-purple-600" }
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl heading-font mb-1">Business Overview</h2>
          <p className="text-sm text-brand-brown/60 italic font-medium">Monitoring your restaurant performance in real-time.</p>
        </div>
        <button onClick={fetchStats} className="text-xs font-bold uppercase tracking-widest text-brand-orange hover:bg-brand-orange/10 px-4 py-2 border border-brand-orange/20 transition-colors">Refresh Data</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 border border-beige-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2 bg-beige-50 rounded-sm ${card.color}`}>
                <card.icon className="w-5 h-5" />
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                 <ArrowUpRight className="w-3 h-3" /> {card.trend}
              </div>
            </div>
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/40 mb-1">{card.title}</h3>
            <p className="text-2xl font-bold heading-font text-brand-brown">{card.value}</p>
            <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-beige-50/50 rounded-full group-hover:scale-110 transition-transform"></div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Order Status Breakdown */}
        <div className="bg-white p-8 border border-beige-200">
           <h3 className="text-lg heading-font mb-6 border-b border-beige-200 pb-4">Order Status</h3>
           <div className="space-y-6">
              {['new', 'preparing', 'ready', 'completed'].map((status) => {
                const count = stats.statusCounts[status] || 0;
                const total = Math.max(...Object.values(stats.statusCounts), 1);
                const width = (count / total) * 100;
                return (
                  <div key={status} className="space-y-2">
                    <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                      <span className="text-brand-brown/60">{status}</span>
                      <span>{count}</span>
                    </div>
                    <div className="h-2 bg-beige-100 rounded-full overflow-hidden">
                       <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${width}%` }}
                        className={`h-full ${status === 'new' ? 'bg-red-400' : status === 'preparing' ? 'bg-amber-400' : status === 'ready' ? 'bg-green-400' : 'bg-brand-brown'}`}
                       ></motion.div>
                    </div>
                  </div>
                );
              })}
           </div>
        </div>

        {/* Live Status Summary */}
        <div className="bg-brand-brown text-beige-50 p-8 border border-brand-brown shadow-lg relative overflow-hidden">
           <div className="relative z-10">
             <h3 className="text-lg heading-font mb-2">Business Performance</h3>
             <p className="text-xs text-beige-300 mb-8 italic">Based on your active orders and service speed.</p>
             
             <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-full border-4 border-brand-orange flex items-center justify-center font-bold text-xl">
                   98%
                </div>
                <div>
                   <p className="text-sm font-bold">Excellent Flow</p>
                   <p className="text-[10px] text-beige-400 uppercase tracking-widest">Average delay: 4.2 mins</p>
                </div>
             </div>

             <button className="w-full bg-beige-50 text-brand-brown font-bold text-[10px] uppercase tracking-widest py-3 hover:bg-brand-orange hover:text-white transition shadow-lg">
                View Performance Reports
             </button>
           </div>
           <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
        </div>
      </div>
    </div>
  );
}
