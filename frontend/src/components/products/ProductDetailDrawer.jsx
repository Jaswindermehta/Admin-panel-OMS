import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, DollarSign, Layers, Tag, ShieldCheck } from 'lucide-react';

export default function ProductDetailDrawer({ isOpen, onClose, product }) {
  if (!product) return null;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val || 0);
  };

  const getStockBadgeClass = (status) => {
    switch (status) {
      case 'OUT_OF_STOCK': return 'bg-rose-50 text-rose-600 border-rose-100';
      case 'LOW_STOCK': return 'bg-amber-50 text-amber-600 border-amber-100';
      default: return 'bg-green-50 text-green-600 border-green-100';
    }
  };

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
              <h3 className="font-semibold text-neutral-900 text-sm">Product Summary</h3>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Details Content */}
            <div className="flex-1 py-6 flex flex-col gap-6 overflow-y-auto">
              {/* Product Info Card */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] text-neutral-400 uppercase tracking-wider">Product Title</span>
                <span className="text-base font-bold text-neutral-900 tracking-tight">{product.name}</span>
                <div className="flex gap-2 mt-1">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold border ${getStockBadgeClass(product.stock_status)}`}>
                    {product.stock_status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Detailed Lists */}
              <div className="grid grid-cols-2 gap-4 border-t border-neutral-100 pt-5">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] text-neutral-400 uppercase flex items-center gap-1"><Tag size={10} /> SKU Code</span>
                  <span className="text-neutral-800 font-bold">{product.sku}</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] text-neutral-400 uppercase flex items-center gap-1"><DollarSign size={10} /> Unit Price</span>
                  <span className="text-neutral-800 font-bold">{formatCurrency(product.price)}</span>
                </div>
                <div className="flex flex-col gap-1.5 mt-2">
                  <span className="text-[10px] text-neutral-400 uppercase flex items-center gap-1"><Layers size={10} /> Stock Quantity</span>
                  <span className="text-neutral-800 font-bold">{product.stock_quantity} units</span>
                </div>
                <div className="flex flex-col gap-1.5 mt-2">
                  <span className="text-[10px] text-neutral-400 uppercase flex items-center gap-1"><ShieldCheck size={10} /> System ID</span>
                  <span className="text-neutral-400 font-mono text-[10px]"># {product.id}</span>
                </div>
              </div>

              {/* Metadata log times */}
              <div className="flex flex-col gap-3 border-t border-neutral-100 pt-5 text-[10px] text-neutral-400">
                <div className="flex items-center gap-2">
                  <Calendar size={12} />
                  <span>Created: {new Date(product.created_at).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={12} />
                  <span>Last Modified: {new Date(product.updated_at).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
