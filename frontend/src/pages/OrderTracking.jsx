import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import { Clock, CheckCircle, ChefHat, ArrowLeft, PhoneCall, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

const statusConfig = {
  pending: { label: 'Order Received', desc: 'Sent to the kitchen', icon: Clock, color: 'text-yellow-600', ring: 'ring-yellow-500' },
  preparing: { label: 'Preparing', desc: 'Pans are hot', icon: ChefHat, color: 'text-brand-orange', ring: 'ring-brand-orange' },
  ready: { label: 'Ready for Pickup', desc: 'Waiting at the counter', icon: CheckCircle, color: 'text-[#1B4B27]', ring: 'ring-[#1B4B27]' },
  collected: { label: 'Collected', desc: 'Enjoy your meal', icon: CheckCircle, color: 'text-slate-500', ring: 'ring-slate-500' }
};

export default function OrderTracking() {
  const [orders, setOrders] = useState([]);
  const [session, setSession] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedSession = sessionStorage.getItem('customerSession') || localStorage.getItem('customerSession');
    if (!storedSession) {
      navigate('/');
      return;
    }
    const currentSession = JSON.parse(storedSession);
    setSession(currentSession);

    const fetchOrders = async () => {
      try {
        const res = await axios.get(`/api/public/orders/session/${currentSession.sessionId}`);
        setOrders(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchOrders();

    const socket = io(); 

    socket.on('order-updated', (updatedOrder) => {
      setOrders(prev => prev.map(o => o._id === updatedOrder._id ? updatedOrder : o));
    });

    socket.on('new-order', (newOrder) => {
      if (newOrder.sessionId === currentSession.sessionId) {
         setOrders(prev => [newOrder, ...prev]);
      }
    });

    return () => socket.disconnect();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-beige-50 font-sans text-brand-brown pb-24">
      <header className="bg-white border-b border-beige-200">
        <div className="max-w-3xl mx-auto px-6 py-6 flex items-center justify-between">
            <button onClick={() => navigate('/menu')} className="flex items-center gap-2 hover:text-brand-orange transition-colors text-sm font-bold uppercase tracking-widest text-brand-brown/60">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <h1 className="text-2xl font-bold heading-font">Active Orders</h1>
            <div className="w-16"></div> {/* Spacer */}
        </div>
      </header>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center mt-32 text-brand-brown/50 px-6 text-center">
          <Clock className="w-12 h-12 mb-6 opacity-20" />
          <p className="text-lg font-medium italic mb-8">You have no active collection requests.</p>
          <button onClick={() => navigate('/menu')} className="border border-brand-orange text-brand-orange hover:bg-brand-orange hover:text-white font-bold text-xs uppercase tracking-widest px-8 py-3 rounded-sm transition">
            Browse Selection
          </button>
        </div>
      ) : (
        <div className="space-y-12 max-w-3xl mx-auto px-4 sm:px-6 pt-12">
          {orders.map((order, idx) => {
            const StatusIcon = statusConfig[order.status]?.icon || Clock;
            const statusColor = statusConfig[order.status]?.color || 'text-brand-brown';
            const statusLabel = statusConfig[order.status]?.label || 'Pending';
            const statusDesc = statusConfig[order.status]?.desc || '';

            return (
              <motion.div 
                key={order._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white border border-beige-200 shadow-sm"
              >
                {/* Header Information */}
                <div className="px-6 py-8 border-b border-beige-200 bg-beige-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div>
                    <p className="text-[10px] font-bold tracking-widest uppercase text-brand-brown/40 mb-2">Order Identifier</p>
                    <div className="text-4xl heading-font text-brand-orange font-bold">
                       {order.tokenNumber || `#${order._id.slice(-4).toUpperCase()}`}
                    </div>
                  </div>
                  <div className="md:text-right">
                    <p className="text-[10px] font-bold tracking-widest uppercase text-brand-brown/40 mb-1">Scheduled Collection</p>
                    <p className="text-xl font-bold bg-white border border-beige-200 px-4 py-2 shadow-sm inline-block">{order.pickupTime}</p>
                  </div>
                </div>
                
                {/* Status Timeline / Indicator */}
                <div className="p-8 border-b border-beige-200 flex flex-col items-center text-center">
                   <div className={`w-20 h-20 rounded-full flex items-center justify-center bg-white border-4 shadow-inner mb-4 ${statusConfig[order.status]?.ring || 'ring-beige-200'} ring-4 ring-offset-4 ring-offset-white border-transparent`}>
                      <StatusIcon className={`w-10 h-10 ${statusColor}`} />
                   </div>
                   <h3 className={`text-2xl heading-font font-bold ${statusColor} mb-1`}>{statusLabel}</h3>
                   <p className="text-brand-brown/60 text-sm italic">{statusDesc}</p>
                </div>

                {/* Items & Footer Actions */}
                <div className="p-8">
                  <h4 className="text-[10px] font-bold tracking-widest uppercase text-brand-brown/40 mb-6 border-b border-beige-100 pb-2">Itemized Bill</h4>
                  <ul className="space-y-4 mb-8">
                    {order.items.map((item, i) => (
                      <li key={i} className="flex justify-between items-start text-brand-brown font-medium">
                        <div className="flex items-start gap-4">
                          <span className="font-bold text-brand-brown/50 w-6">{item.quantity}x</span>
                          <span className="text-base">{item.name}</span>
                        </div>
                        <span className="font-bold">₹{item.unitPrice * item.quantity}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-beige-100">
                     <button className="flex-1 py-3 px-4 border border-beige-200 hover:border-brand-orange/50 flex justify-center items-center gap-2 font-bold text-xs uppercase tracking-widest text-brand-brown transition bg-white shadow-sm">
                        <MapPin className="w-4 h-4 text-brand-orange" /> Navigate Here
                     </button>
                     <button className="flex-1 py-3 px-4 border border-brand-orange bg-brand-orange hover:bg-brand-orange-hover flex justify-center items-center gap-2 font-bold text-xs uppercase tracking-widest text-white transition shadow-sm" onClick={() => alert('The restaurant has been notified of your arrival.')}>
                        <PhoneCall className="w-4 h-4 text-white" /> I'm Outside
                     </button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  );
}
