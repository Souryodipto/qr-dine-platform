import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { formatCurrency, formatDateTime } from '../../utils/formatCurrency';
import { IconCheck, IconArrowRight } from '../../components/shared/Icons';

const OrderConfirmation = () => {
  const { state } = useLocation();
  const order = state?.order;
  const restaurant = state?.restaurant;

  if (!order) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-stone-800 mb-3" style={{ fontFamily: 'Outfit' }}>No Order Found</h1>
          <p className="text-stone-500 mb-6">We couldn't find your order details.</p>
          <Link to="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stone-800 text-white font-medium text-sm hover:bg-stone-700 transition-all">
            Go Home <IconArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-md w-full">
        
        {/* Success animation */}
        <div className="text-center mb-8">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-5">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.4 }}>
              <IconCheck size={36} className="text-emerald-600" />
            </motion.div>
          </motion.div>
          <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            className="text-2xl font-bold text-stone-800 mb-2" style={{ fontFamily: 'Outfit' }}>
            Order Confirmed!
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
            className="text-stone-500">
            Your order has been placed successfully
          </motion.p>
        </div>

        {/* Order Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          className="bg-white rounded-2xl shadow-lg border border-stone-100 overflow-hidden">
          
          {/* Header */}
          <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
            <div>
              <p className="text-sm text-stone-500">Order Number</p>
              <p className="text-xl font-bold text-stone-800" style={{ fontFamily: 'Outfit' }}>#{order.orderNumber}</p>
            </div>
            {order.tableName && (
              <div className="text-right">
                <p className="text-sm text-stone-500">Table</p>
                <p className="text-lg font-bold text-stone-800">{order.tableName}</p>
              </div>
            )}
          </div>

          {/* Items */}
          <div className="px-5 py-4 border-b border-stone-100">
            <p className="text-xs text-stone-400 mb-3 uppercase tracking-wider font-medium">Order Items</p>
            <div className="space-y-2">
              {order.items?.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-stone-700">{item.quantity}× {item.name}</span>
                  <span className="text-stone-800 font-medium">{formatCurrency(item.unitPrice * item.quantity, restaurant?.currency)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="px-5 py-4 border-b border-stone-100 space-y-2">
            <div className="flex justify-between text-sm text-stone-500">
              <span>Subtotal</span><span>{formatCurrency(order.subtotal, restaurant?.currency)}</span>
            </div>
            <div className="flex justify-between text-sm text-stone-500">
              <span>Tax</span><span>{formatCurrency(order.taxAmount, restaurant?.currency)}</span>
            </div>
            <div className="flex justify-between font-bold text-stone-800 text-base pt-1">
              <span>Total</span><span>{formatCurrency(order.totalAmount, restaurant?.currency)}</span>
            </div>
          </div>

          {/* Footer Info */}
          <div className="px-5 py-4 bg-stone-50">
            <div className="grid grid-cols-2 gap-3 text-xs text-stone-500">
              <div>
                <p className="font-medium text-stone-400 mb-0.5">Customer</p>
                <p className="text-stone-700">{order.customerName}</p>
              </div>
              <div>
                <p className="font-medium text-stone-400 mb-0.5">Email</p>
                <p className="text-stone-700 truncate">{order.customerEmail}</p>
              </div>
              {order.createdAt && (
                <div>
                  <p className="font-medium text-stone-400 mb-0.5">Placed At</p>
                  <p className="text-stone-700">{formatDateTime(order.createdAt)}</p>
                </div>
              )}
              <div>
                <p className="font-medium text-stone-400 mb-0.5">Payment</p>
                <p className={`font-medium ${order.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Custom message */}
        {restaurant?.customMessage && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
            className="text-center text-stone-400 text-sm mt-6 italic">
            "{restaurant.customMessage}"
          </motion.p>
        )}

        {/* Restaurant name */}
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
          className="text-center text-stone-500 text-sm mt-4 font-medium">
          {restaurant?.name}
        </motion.p>
      </motion.div>
    </div>
  );
};

export default OrderConfirmation;
