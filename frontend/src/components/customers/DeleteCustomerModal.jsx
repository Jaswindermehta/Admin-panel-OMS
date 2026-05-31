import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, X, Loader2, AlertTriangle } from 'lucide-react';
import { useDeleteCustomerMutation } from '../../hooks/useCustomers';

export default function DeleteCustomerModal({ isOpen, onClose, customer }) {
  const deleteMutation = useDeleteCustomerMutation();

  if (!customer) return null;

  const hasOrders = (customer.order_count || 0) > 0;

  const handleDelete = () => {
    if (hasOrders) return;
    deleteMutation.mutate(customer.id, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  const isPending = deleteMutation.isLoading;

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
            <div className="flex justify-end absolute top-4 right-4">
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {hasOrders ? (
              <div className="mx-auto w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 mt-2">
                <AlertTriangle size={22} />
              </div>
            ) : (
              <div className="mx-auto w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 mt-2">
                <Trash2 size={22} />
              </div>
            )}

            <div className="flex flex-col gap-1.5 max-w-xs mx-auto">
              <h3 className="font-semibold text-neutral-900 text-sm">
                {hasOrders ? 'Deletion Restrained' : 'Delete Customer'}
              </h3>
              <p className="text-neutral-500 text-xs leading-relaxed">
                {hasOrders ? (
                  <span>
                    Cannot delete <span className="font-bold text-neutral-800">"{customer.full_name}"</span> because they have <span className="font-bold text-amber-600">{customer.order_count} active order(s)</span>. Please resolve or cancel all orders before deleting this customer.
                  </span>
                ) : (
                  <span>
                    Are you sure you want to permanently delete <span className="font-bold text-neutral-800">"{customer.full_name}"</span>? This action cannot be undone.
                  </span>
                )}
              </p>
            </div>

            {hasOrders && (
              <div className="flex gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3 text-left text-[11px] text-amber-800 font-semibold leading-relaxed">
                <AlertTriangle size={15} className="flex-shrink-0 mt-0.5" />
                <span>
                  Preserving order history integrity is required. Customer accounts bound to catalog transaction logs cannot be purged.
                </span>
              </div>
            )}

            <div className="flex items-center justify-center gap-3 border-t border-neutral-100 pt-4 mt-2 text-xs font-semibold">
              <button
                type="button"
                onClick={onClose}
                disabled={isPending}
                className="px-4 py-2 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 disabled:opacity-50 transition-colors font-medium"
              >
                {hasOrders ? 'Dismiss' : 'Cancel'}
              </button>
              {!hasOrders && (
                <button
                  onClick={handleDelete}
                  disabled={isPending}
                  className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-rose-600 text-white font-medium hover:bg-rose-700 disabled:opacity-50 transition-all active:scale-95 shadow-sm min-w-[80px]"
                >
                  {isPending && <Loader2 size={13} className="animate-spin" />}
                  <span>Delete</span>
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
