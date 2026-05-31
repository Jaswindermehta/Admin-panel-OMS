import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, DollarSign, ShoppingCart, User, AlertTriangle, ShieldCheck, FileText } from 'lucide-react';

export default function OrderDetailDrawer({ isOpen, onClose, order, onCancelClick }) {
  if (!order) return null;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val || 0);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'CANCELLED':
        return 'bg-rose-50 text-rose-600 border-rose-100';
      case 'COMPLETED':
        return 'bg-green-50 text-green-600 border-green-100';
      default:
        return 'bg-amber-50 text-amber-600 border-amber-100';
    }
  };

  const totalQuantity = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-40 overflow-hidden select-none">
          {/* Back Drop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black"
          />

          {/* Drawer Body Container */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.22 }}
            className="fixed inset-y-0 right-0 w-full max-w-md bg-white border-l border-neutral-200 shadow-xl flex flex-col p-6 z-50 text-xs font-semibold text-neutral-700"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-850">
                  <ShoppingCart size={14} />
                </div>
                <h3 className="font-semibold text-neutral-900 text-sm">Order # {order.id}</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Details Content */}
            <div className="flex-1 py-6 flex flex-col gap-6 overflow-y-auto">
              {/* Order Status & Totals overview */}
              <div className="flex items-center justify-between bg-neutral-50 p-4 border border-neutral-250 rounded-lg">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Status</span>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold border w-max ${getStatusBadge(order.status)}`}>
                    {order.status}
                  </span>
                </div>
                <div className="flex flex-col gap-1 items-end">
                  <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Consolidated Total</span>
                  <span className="text-base font-extrabold text-neutral-900">{formatCurrency(order.total_amount)}</span>
                </div>
              </div>

              {/* Customer details info */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-1.5 border-b border-neutral-100 pb-2">
                  <User size={13} className="text-neutral-400" />
                  <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">Customer Profile</span>
                </div>
                <div className="flex flex-col gap-2 pl-1 font-semibold text-neutral-700">
                  <div className="flex justify-between">
                    <span className="text-neutral-450">Full Name</span>
                    <span className="text-neutral-900">{order.customer_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-450">System Link ID</span>
                    <span className="text-neutral-400 font-mono text-[10px]"># {order.customer_id}</span>
                  </div>
                </div>
              </div>

              {/* Order Checkout Items Breakdown list */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-1.5 border-b border-neutral-100 pb-2">
                  <FileText size={13} className="text-neutral-400" />
                  <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">Checked out items ({totalQuantity} units)</span>
                </div>
                <div className="flex flex-col divide-y divide-neutral-100 pl-1 font-semibold">
                  {order.items?.map((item) => (
                    <div key={item.id} className="flex justify-between py-3 items-center first:pt-1">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-neutral-850">{item.product_name}</span>
                        <span className="text-[10px] text-neutral-400">Qty: {item.quantity} unit(s) @ {formatCurrency(item.price_at_purchase)}</span>
                      </div>
                      <span className="text-neutral-950 font-bold">{formatCurrency(item.subtotal)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Timestamps operational metadata */}
              <div className="flex flex-col gap-3 border-t border-neutral-100 pt-5 text-[10px] text-neutral-400">
                <div className="flex items-center gap-2">
                  <Calendar size={12} />
                  <span>Placed Time: {new Date(order.created_at).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={12} />
                  <span>Last Updated: {new Date(order.updated_at).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck size={12} />
                  <span>Transaction Hash ID: <span className="font-mono text-[9px]">#{order.id}</span></span>
                </div>
              </div>
            </div>

            {/* Quick Action Cancellation footer */}
            {order.status !== 'CANCELLED' && (
              <div className="border-t border-neutral-100 pt-4 flex flex-col gap-3">
                <button
                  onClick={() => {
                    onCancelClick(order);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-rose-250 bg-rose-50/10 text-rose-600 hover:bg-rose-50/50 hover:text-rose-700 transition-all font-semibold active:scale-98 shadow-sm"
                >
                  <AlertTriangle size={13} className="flex-shrink-0" />
                  <span>Cancel Order Transaction</span>
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
