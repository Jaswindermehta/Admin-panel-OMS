import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, Loader2 } from 'lucide-react';
import { useCancelOrderMutation } from '../../hooks/useOrders';

export default function CancelOrderModal({ isOpen, onClose, order }) {
  const cancelMutation = useCancelOrderMutation();

  if (!order) return null;

  const handleCancel = () => {
    cancelMutation.mutate(order.id, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  const isPending = cancelMutation.isLoading;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.15 }}
            className="premium-card bg-white w-full max-w-sm p-6 relative z-10 flex flex-col gap-4 text-center select-none"
          >
            {/* Close button */}
            <div className="flex justify-end absolute top-4 right-4">
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Warning icon */}
            <div className="mx-auto w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 mt-2">
              <AlertTriangle size={22} />
            </div>

            {/* Title & Warning messaging */}
            <div className="flex flex-col gap-1.5 max-w-xs mx-auto">
              <h3 className="font-semibold text-neutral-900 text-sm">Cancel Order Transaction</h3>
              <p className="text-neutral-500 text-xs leading-relaxed">
                Are you sure you want to cancel <span className="font-bold text-neutral-800">"Order #{order.id}"</span>? This will void the invoice and transactionally restore all stock counts back to inventory.
              </p>
            </div>

            <div className="flex gap-2 bg-rose-50 border border-rose-200 rounded-lg p-3 text-left text-[11px] text-rose-800 font-semibold leading-relaxed">
              <AlertTriangle size={15} className="flex-shrink-0 mt-0.5" />
              <span>
                This action is irreversible. Inventory quantities will be atomically rolled back inside catalog records.
              </span>
            </div>

            {/* Actions footer */}
            <div className="flex items-center justify-center gap-3 border-t border-neutral-100 pt-4 mt-2 text-xs font-semibold">
              <button
                type="button"
                onClick={onClose}
                disabled={isPending}
                className="px-4 py-2 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 disabled:opacity-50 transition-colors font-medium text-neutral-700"
              >
                Dismiss
              </button>
              <button
                onClick={handleCancel}
                disabled={isPending}
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-rose-600 text-white font-medium hover:bg-rose-700 disabled:opacity-50 transition-all active:scale-95 shadow-sm min-w-[80px]"
              >
                {isPending && <Loader2 size={13} className="animate-spin" />}
                <span>Cancel Order</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
