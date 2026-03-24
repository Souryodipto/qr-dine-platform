import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { AuthContext } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, CheckCircle, User, Zap } from 'lucide-react';

export default function LiveOrders() {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = liveOrdersState();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Helper hook for state if needed, or just inline
  // Using inline state for simplicity
  function liveOrdersState() {
    return useState([]);
  }

  useEffect(() => {
    fetchLiveOrders();
    
    // Setup Socket.IO connection
    // Ensure the backend URL matches the environment (or Vite proxy configs)
    const socketUrl = import.meta.env.VITE_BACKEND_URL || '';
    const socket = io(socketUrl, { withCredentials: true });

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      // Join restaurant-specific room
      socket.emit('join-restaurant', user?.id || user?.restaurantId);
    });

    socket.on('new-order', (order) => {
      // Add new order to the front of the list securely
      setOrders(prev => [order, ...prev.filter(o => o._id !== order._id)]);
    });

    socket.on('order-updated', (data) => {
      setOrders(prev => prev.map(o => 
        o._id === data.orderId ? { ...o, orderStatus: data.status } : o
      ));
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const fetchLiveOrders = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/orders/live', { withCredentials: true });
      setOrders(res.data);
    } catch (err) {
      setError('Failed to fetch live orders.');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    // Optimistic UI update
    setOrders(prev => prev.map(o => o._id === orderId ? { ...o, orderStatus: newStatus } : o));
    
    try {
      await axios.patch(`/api/orders/${orderId}/status`, { status: newStatus }, { withCredentials: true });
    } catch (err) {
      console.error('Status update failed', err);
      // Revert on failure by fetching actual
      fetchLiveOrders();
    }
  };

  const statusColors = {
    new: 'bg-red-100 text-red-800 border-red-200',
    preparing: 'bg-amber-100 text-amber-800 border-amber-200',
    ready: 'bg-green-100 text-green-800 border-green-200',
    completed: 'bg-gray-100 text-gray-800 border-gray-200'
  };

  if (loading) return <div className="p-8"><div className="w-8 h-8 border-2 border-brand-orange border-t-transparent flex items-center justify-center rounded-full animate-spin"></div></div>;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl heading-font">Live Orders</h2>
          <p className="text-sm text-brand-brown/60 mt-1 flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            Real-time synchronization active
          </p>
        </div>
      </div>

      {error ? (
        <div className="bg-red-50 text-red-700 p-4 border border-red-100 rounded-sm shadow-sm">{error}</div>
      ) : orders.length === 0 ? (
        <div className="border border-dashed border-beige-200 py-20 flex flex-col items-center justify-center text-brand-brown/40 rounded-sm">
          <Zap className="w-12 h-12 mb-4 opacity-50" />
          <p className="text-lg font-medium">No live orders right now.</p>
          <p className="text-[10px] tracking-widest uppercase mt-2">Waiting for new requests...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {orders.map((order) => (
              <motion.div 
                key={order._id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white border border-beige-200 shadow-sm rounded-sm overflow-hidden flex flex-col"
              >
                {/* Header */}
                <div className={`px-5 py-3 border-b border-beige-200 flex justify-between items-center ${order.orderStatus === 'new' ? 'bg-orange-50/50' : 'bg-beige-50/30'}`}>
                  <div>
                    <span className="text-[10px] font-bold tracking-widest text-brand-brown/60 uppercase">Order #{order.orderNumber}</span>
                    <h3 className="font-bold text-lg heading-font text-brand-brown">{order.tableName || `Table ${order.tableNumber}`}</h3>
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-sm border ${statusColors[order.orderStatus]}`}>
                    {order.orderStatus}
                  </span>
                </div>

                {/* Customer Info (Global Customer integration request) */}
                <div className="px-5 py-3 bg-beige-50/50 border-b border-beige-200 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-brand-orange/10 flex items-center justify-center text-brand-orange">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    {/* Displays the Customer's Name directly tied to the order */}
                    <p className="text-sm font-bold text-brand-brown">{order.customerName}</p>
                    <p className="text-xs text-brand-brown/60">Global Member</p>
                  </div>
                </div>

                {/* Details */}
                <div className="px-5 py-4 flex-grow text-sm">
                  <ul className="space-y-3">
                    {order.items.map((item, i) => (
                      <li key={i} className="flex justify-between items-start">
                        <div className="flex gap-2">
                          <span className="font-bold text-brand-orange">{item.quantity}x</span>
                          <span className="text-brand-brown/80 font-medium">{item.name}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                  {order.specialInstructions && (
                    <div className="mt-4 p-3 bg-red-50/50 text-red-900 border border-red-100 rounded-sm text-xs italic">
                      " {order.specialInstructions} "
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="p-4 border-t border-beige-200 bg-beige-50/20 flex flex-wrap gap-2">
                  {order.orderStatus === 'new' && (
                    <button onClick={() => updateOrderStatus(order._id, 'preparing')} className="flex-1 bg-brand-orange hover:bg-brand-orange-hover text-white text-[10px] uppercase tracking-widest font-bold py-3 rounded-sm transition">
                      Accept & Cook
                    </button>
                  )}
                  {order.orderStatus === 'preparing' && (
                    <button onClick={() => updateOrderStatus(order._id, 'ready')} className="flex-1 bg-brand-brown hover:bg-brand-brown/90 text-white text-[10px] uppercase tracking-widest font-bold py-3 rounded-sm transition">
                      Mark Ready
                    </button>
                  )}
                  {order.orderStatus === 'ready' && (
                    <button onClick={() => updateOrderStatus(order._id, 'completed')} className="flex-1 border-2 border-brand-orange text-brand-orange hover:bg-brand-orange hover:text-white text-[10px] uppercase tracking-widest font-bold py-3 rounded-sm transition">
                      Close Order
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
