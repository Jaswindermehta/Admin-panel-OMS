import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2 } from 'lucide-react';
import { useCreateProductMutation, useUpdateProductMutation } from '../../hooks/useProducts';

const productSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  sku: z.string().min(1, 'SKU is required').max(100),
  price: z.coerce.number().nonnegative('Price must be greater than or equal to 0'),
  stock_quantity: z.coerce.number().int().nonnegative('Stock quantity must be greater than or equal to 0'),
});

export default function ProductFormModal({ isOpen, onClose, product = null }) {
  const isEdit = !!product;
  const createMutation = useCreateProductMutation();
  const updateMutation = useUpdateProductMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      sku: '',
      price: 0,
      stock_quantity: 0,
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (product) {
        reset({
          name: product.name,
          sku: product.sku,
          price: parseFloat(product.price),
          stock_quantity: product.stock_quantity,
        });
      } else {
        reset({
          name: '',
          sku: '',
          price: 0,
          stock_quantity: 0,
        });
      }
    }
  }, [isOpen, product, reset]);

  const onSubmit = (data) => {
    if (isEdit) {
      updateMutation.mutate(
        { id: product.id, data },
        {
          onSuccess: () => {
            onClose();
          },
        }
      );
    } else {
      createMutation.mutate(data, {
        onSuccess: () => {
          onClose();
        },
      });
    }
  };

  const isPending = createMutation.isLoading || updateMutation.isLoading;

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
            className="premium-card bg-white w-full max-w-md p-6 relative z-10 flex flex-col gap-5 overflow-hidden select-none"
          >
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h3 className="font-semibold text-neutral-900">
                {isEdit ? 'Modify Product' : 'Add Product'}
              </h3>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 text-xs font-semibold text-neutral-700">
              <div className="flex flex-col gap-1.5">
                <label className="text-neutral-500">Product Name</label>
                <input
                  type="text"
                  placeholder="e.g. Premium Widget"
                  {...register('name')}
                  className={`w-full p-2.5 rounded-lg border outline-none bg-neutral-50 focus:bg-white focus:border-neutral-900 transition-all ${
                    errors.name ? 'border-rose-300 focus:border-rose-500 bg-rose-50/10' : 'border-neutral-200'
                  }`}
                />
                {errors.name && <span className="text-[10px] text-rose-500 font-bold">{errors.name.message}</span>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-neutral-500">SKU Code</label>
                <input
                  type="text"
                  placeholder="e.g. WDG-001"
                  disabled={isEdit}
                  {...register('sku')}
                  className={`w-full p-2.5 rounded-lg border outline-none bg-neutral-50 focus:bg-white focus:border-neutral-900 transition-all ${
                    errors.sku ? 'border-rose-300 focus:border-rose-500 bg-rose-50/10' : 'border-neutral-200'
                  } ${isEdit ? 'opacity-55 cursor-not-allowed' : ''}`}
                />
                {errors.sku && <span className="text-[10px] text-rose-500 font-bold">{errors.sku.message}</span>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-neutral-500">Price (USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    {...register('price')}
                    className={`w-full p-2.5 rounded-lg border outline-none bg-neutral-50 focus:bg-white focus:border-neutral-900 transition-all ${
                      errors.price ? 'border-rose-300 focus:border-rose-500 bg-rose-50/10' : 'border-neutral-200'
                    }`}
                  />
                  {errors.price && <span className="text-[10px] text-rose-500 font-bold">{errors.price.message}</span>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-neutral-500">Initial Stock</label>
                  <input
                    type="number"
                    placeholder="0"
                    {...register('stock_quantity')}
                    className={`w-full p-2.5 rounded-lg border outline-none bg-neutral-50 focus:bg-white focus:border-neutral-900 transition-all ${
                      errors.stock_quantity ? 'border-rose-300 focus:border-rose-500 bg-rose-50/10' : 'border-neutral-200'
                    }`}
                  />
                  {errors.stock_quantity && <span className="text-[10px] text-rose-500 font-bold">{errors.stock_quantity.message}</span>}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-neutral-100 pt-4 mt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isPending}
                  className="px-4 py-2 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 disabled:opacity-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-neutral-900 text-white font-medium hover:bg-neutral-850 disabled:opacity-50 transition-all active:scale-95 shadow-sm min-w-[80px]"
                >
                  {isPending && <Loader2 size={13} className="animate-spin" />}
                  <span>{isEdit ? 'Save Changes' : 'Add Product'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
