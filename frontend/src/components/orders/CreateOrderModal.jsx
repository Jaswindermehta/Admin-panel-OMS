import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Plus, Trash2, ChevronRight, ChevronLeft, Loader2, ShoppingCart, User, Package, Check, AlertCircle } from 'lucide-react';
import { useCustomersQuery } from '../../hooks/useCustomers';
import { useProductsQuery } from '../../hooks/useProducts';
import { useCreateOrderMutation } from '../../hooks/useOrders';

export default function CreateOrderModal({ isOpen, onClose }) {
  const createMutation = useCreateOrderMutation();

  // Steps: 1 = Select Customer, 2 = Add Products, 3 = Review Summary
  const [step, setStep] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [orderItems, setOrderItems] = useState([]); // Array of { product: obj, quantity: num }
  
  // Search states
  const [custSearch, setCustSearch] = useState('');
  const [prodSearch, setProdSearch] = useState('');

  // Fetch customers (limit 50 to ensure we see them)
  const { data: custData, isLoading: isLoadingCust } = useCustomersQuery(1, 50, custSearch);
  
  // Fetch products (limit 50 to see catalog)
  const { data: prodData, isLoading: isLoadingProd } = useProductsQuery(1, 50, prodSearch, 'name', 'asc');

  // Reset form states on close/open
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedCustomer(null);
      setOrderItems([]);
      setCustSearch('');
      setProdSearch('');
    }
  }, [isOpen]);

  const handleSelectCustomer = (customer) => {
    setSelectedCustomer(customer);
  };

  const handleAddRow = () => {
    setOrderItems([...orderItems, { product: null, quantity: 1 }]);
  };

  const handleRemoveRow = (index) => {
    const updated = [...orderItems];
    updated.splice(index, 1);
    setOrderItems(updated);
  };

  const handleProductSelect = (index, product) => {
    const updated = [...orderItems];
    updated[index] = {
      ...updated[index],
      product,
      quantity: 1 // default to 1 on select
    };
    setOrderItems(updated);
  };

  const handleQuantityChange = (index, value) => {
    const qty = parseInt(value, 10) || 0;
    const item = orderItems[index];
    if (!item.product) return;

    // Clamp quantity: 1 <= quantity <= available stock
    const clampedQty = Math.max(1, Math.min(qty, item.product.stock_quantity));
    
    const updated = [...orderItems];
    updated[index] = {
      ...updated[index],
      quantity: clampedQty
    };
    setOrderItems(updated);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val || 0);
  };

  // Calculations
  const calculateSubtotal = (item) => {
    if (!item.product) return 0;
    return item.quantity * parseFloat(item.product.price);
  };

  const totalAmount = orderItems.reduce((sum, item) => sum + calculateSubtotal(item), 0);

  const isStep1Valid = !!selectedCustomer;
  const isStep2Valid = orderItems.length > 0 && orderItems.every(item => !!item.product && item.quantity > 0);

  const handleSubmitOrder = () => {
    if (!isStep2Valid || !selectedCustomer) return;

    const payload = {
      customer_id: selectedCustomer.id,
      items: orderItems.map(item => ({
        product_id: item.product.id,
        quantity: item.quantity
      }))
    };

    createMutation.mutate(payload, {
      onSuccess: () => {
        onClose();
      }
    });
  };

  const selectedProductIds = orderItems.map(i => i.product?.id).filter(Boolean);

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
            className="premium-card bg-white w-full max-w-2xl p-6 relative z-10 flex flex-col h-[85vh] max-h-[640px] overflow-hidden select-none"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-800">
                  <ShoppingCart size={16} />
                </div>
                <div className="flex flex-col">
                  <h3 className="font-semibold text-neutral-900 text-sm">Create Order</h3>
                  <span className="text-[10px] text-neutral-400 font-medium">ERP Transaction Workflow Console</span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Stepper Steps UI */}
            <div className="flex items-center justify-center gap-2 py-4 bg-neutral-50/50 border-b border-neutral-100 px-4 text-xs font-semibold text-neutral-500">
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${step === 1 ? 'bg-neutral-900 text-white font-bold' : 'text-neutral-400'}`}>
                <span className="w-4 h-4 rounded-full bg-neutral-200 text-neutral-800 flex items-center justify-center text-[9px]">1</span>
                <span>Select Customer</span>
              </div>
              <ChevronRight size={12} className="text-neutral-300" />
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${step === 2 ? 'bg-neutral-900 text-white font-bold' : 'text-neutral-400'}`}>
                <span className="w-4 h-4 rounded-full bg-neutral-200 text-neutral-800 flex items-center justify-center text-[9px]">2</span>
                <span>Add Products</span>
              </div>
              <ChevronRight size={12} className="text-neutral-300" />
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${step === 3 ? 'bg-neutral-900 text-white font-bold' : 'text-neutral-400'}`}>
                <span className="w-4 h-4 rounded-full bg-neutral-200 text-neutral-800 flex items-center justify-center text-[9px]">3</span>
                <span>Review & Pay</span>
              </div>
            </div>

            {/* Step Body Content Scroll Boundary */}
            <div className="flex-1 overflow-y-auto py-4 text-xs">
              {/* STEP 1: Select Customer */}
              {step === 1 && (
                <div className="flex flex-col gap-4 h-full">
                  <div className="flex items-center gap-3 bg-white border border-neutral-200 rounded-lg p-2.5 max-w-md text-xs font-semibold focus-within:border-neutral-350 transition-all">
                    <Search size={14} className="text-neutral-400 flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Search customers by name or email..."
                      value={custSearch}
                      onChange={(e) => setCustSearch(e.target.value)}
                      className="bg-transparent border-none outline-none w-full text-neutral-850 placeholder-neutral-400"
                    />
                  </div>

                  <div className="flex-1 overflow-y-auto border border-neutral-200 rounded-lg bg-neutral-50/20 divide-y divide-neutral-100 max-h-[300px]">
                    {isLoadingCust ? (
                      <div className="p-8 flex items-center justify-center gap-2 text-neutral-400 font-medium">
                        <Loader2 size={14} className="animate-spin" />
                        <span>Loading active customers...</span>
                      </div>
                    ) : custData?.items?.length === 0 ? (
                      <div className="p-8 text-center text-neutral-400 font-semibold">
                        No customers match your search query.
                      </div>
                    ) : (
                      custData?.items?.map((cust) => {
                        const isSelected = selectedCustomer?.id === cust.id;
                        return (
                          <div
                            key={cust.id}
                            onClick={() => handleSelectCustomer(cust)}
                            className={`flex items-center justify-between p-3.5 cursor-pointer transition-colors ${
                              isSelected ? 'bg-neutral-900 text-white' : 'hover:bg-neutral-50 text-neutral-850'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center ${isSelected ? 'bg-white/10 text-white' : 'bg-neutral-150 text-neutral-500'}`}>
                                <User size={14} />
                              </div>
                              <div className="flex flex-col gap-0.5">
                                <span className="font-bold">{cust.full_name}</span>
                                <span className={`text-[10px] ${isSelected ? 'text-white/60' : 'text-neutral-400'}`}>{cust.email}</span>
                              </div>
                            </div>
                            {isSelected && (
                              <div className="w-5 h-5 rounded-full bg-white text-neutral-900 flex items-center justify-center">
                                <Check size={11} className="stroke-[3]" />
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* STEP 2: Add Products */}
              {step === 2 && (
                <div className="flex flex-col gap-4 h-full">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-neutral-500">Customer: <span className="font-bold text-neutral-900">{selectedCustomer?.full_name}</span></span>
                    <button
                      onClick={handleAddRow}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 text-white font-medium text-[11px] hover:bg-neutral-850 transition-all shadow-sm"
                    >
                      <Plus size={12} />
                      <span>Add Item Row</span>
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto max-h-[300px] border border-neutral-200 rounded-lg p-4 bg-neutral-50/20 flex flex-col gap-3.5">
                    {orderItems.length === 0 ? (
                      <div className="p-8 text-center text-neutral-400 font-semibold border-2 border-dashed border-neutral-200 rounded-lg flex flex-col items-center justify-center gap-2">
                        <Package size={22} className="text-neutral-300" />
                        <span>No items added. Click "Add Item Row" to populate products.</span>
                      </div>
                    ) : (
                      orderItems.map((row, idx) => (
                        <div key={idx} className="flex flex-col md:flex-row items-stretch md:items-center gap-3.5 p-3 bg-white border border-neutral-100 rounded-lg shadow-sm relative">
                          {/* Product select dropdown */}
                          <div className="flex-1 flex flex-col gap-1">
                            <label className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Product Select</label>
                            <select
                              value={row.product?.id || ''}
                              onChange={(e) => {
                                const selected = prodData?.items?.find(p => p.id === parseInt(e.target.value, 10));
                                handleProductSelect(idx, selected);
                              }}
                              className="w-full p-2 rounded-md border border-neutral-200 text-xs bg-neutral-50/30 font-semibold text-neutral-800 focus:outline-none focus:border-neutral-900"
                            >
                              <option value="">-- Choose Product --</option>
                              {prodData?.items?.map((p) => {
                                const isUsed = selectedProductIds.includes(p.id) && p.id !== row.product?.id;
                                const isOutOfStock = p.stock_quantity === 0;
                                return (
                                  <option
                                    key={p.id}
                                    value={p.id}
                                    disabled={isUsed || isOutOfStock}
                                  >
                                    {p.name} ({p.sku}) — {formatCurrency(p.price)} {isOutOfStock ? '[OUT OF STOCK]' : `[Stock: ${p.stock_quantity}]`}
                                  </option>
                                );
                              })}
                            </select>
                          </div>

                          {/* Inventory / Low Stock Warnings */}
                          {row.product && (
                            <div className="flex flex-col gap-1 items-start justify-center min-w-[90px]">
                              <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Availability</span>
                              {row.product.stock_quantity === 0 ? (
                                <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 border border-rose-100 font-bold text-[9px] uppercase">Out of Stock</span>
                              ) : row.product.stock_quantity <= 5 ? (
                                <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-600 border border-amber-100 font-bold text-[9px] uppercase">Low Stock ({row.product.stock_quantity})</span>
                              ) : (
                                <span className="px-1.5 py-0.5 rounded bg-green-50 text-green-600 border border-green-100 font-bold text-[9px] uppercase">In Stock ({row.product.stock_quantity})</span>
                              )}
                            </div>
                          )}

                          {/* Quantity selection input */}
                          <div className="w-24 flex flex-col gap-1">
                            <label className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Quantity</label>
                            <input
                              type="number"
                              min={1}
                              max={row.product?.stock_quantity || 1}
                              disabled={!row.product}
                              value={row.quantity}
                              onChange={(e) => handleQuantityChange(idx, e.target.value)}
                              className="w-full p-2 rounded-md border border-neutral-200 text-xs bg-neutral-50/30 text-center font-bold focus:outline-none focus:border-neutral-900 disabled:opacity-50"
                            />
                          </div>

                          {/* Row subtotal output */}
                          <div className="w-24 flex flex-col gap-1">
                            <label className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider text-right">Subtotal</label>
                            <span className="text-right p-2 font-bold text-neutral-800">
                              {formatCurrency(calculateSubtotal(row))}
                            </span>
                          </div>

                          {/* Delete action button */}
                          <button
                            type="button"
                            onClick={() => handleRemoveRow(idx)}
                            className="p-2 rounded-md text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors self-end md:self-center"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Running total visual preview */}
                  <div className="flex justify-end items-center gap-4 bg-white border border-neutral-200 rounded-lg p-4 font-semibold">
                    <span className="text-neutral-500">Live Running Total:</span>
                    <span className="text-lg font-extrabold text-neutral-900">{formatCurrency(totalAmount)}</span>
                  </div>
                </div>
              )}

              {/* STEP 3: Review Summary */}
              {step === 3 && (
                <div className="flex flex-col gap-5 h-full">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Customer overview block */}
                    <div className="premium-card p-4 border border-neutral-200 rounded-lg bg-neutral-50/20 flex flex-col gap-3">
                      <div className="flex items-center gap-2 border-b border-neutral-150 pb-2">
                        <User size={14} className="text-neutral-500" />
                        <h4 className="font-bold text-neutral-800">Customer Details</h4>
                      </div>
                      <div className="flex flex-col gap-1.5 font-semibold text-neutral-700">
                        <div className="flex justify-between">
                          <span className="text-neutral-400">Full Name:</span>
                          <span className="text-neutral-900">{selectedCustomer?.full_name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-400">Email:</span>
                          <span className="text-neutral-900">{selectedCustomer?.email}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-400">Phone:</span>
                          <span className="text-neutral-900">{selectedCustomer?.phone || '—'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Operational logs indicator warnings */}
                    <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4 flex gap-2.5 text-neutral-600 leading-relaxed font-semibold">
                      <AlertCircle size={15} className="text-neutral-400 flex-shrink-0 mt-0.5" />
                      <div className="flex flex-col gap-1">
                        <span>Transactional Invoice Review</span>
                        <p className="text-[10px] text-neutral-400 leading-relaxed font-normal">
                          This preview displays client checkout values. Stock balances are deducted atomically upon checkout submission. Ensure all listings are validated.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Summary grid order items */}
                  <div className="border border-neutral-200 rounded-lg bg-white overflow-hidden">
                    <div className="grid grid-cols-4 bg-neutral-50 border-b border-neutral-200 p-2.5 font-bold text-neutral-500 uppercase tracking-wider text-[10px]">
                      <span>Product Name</span>
                      <span className="text-center">SKU</span>
                      <span className="text-center">Quantity</span>
                      <span className="text-right">Subtotal</span>
                    </div>
                    <div className="divide-y divide-neutral-100 max-h-[160px] overflow-y-auto font-semibold text-neutral-700">
                      {orderItems.map((item, index) => (
                        <div key={index} className="grid grid-cols-4 p-2.5 items-center">
                          <span className="font-bold text-neutral-900">{item.product.name}</span>
                          <span className="text-center font-mono text-[10px] text-neutral-400">{item.product.sku}</span>
                          <span className="text-center">{item.quantity} unit(s)</span>
                          <span className="text-right text-neutral-800">{formatCurrency(calculateSubtotal(item))}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Final checkouts invoice total */}
                  <div className="flex justify-between items-center bg-neutral-900 text-white rounded-lg p-4">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Consolidated Total</span>
                      <span className="text-xs text-white/70 font-semibold">{orderItems.length} distinct item(s) checked out</span>
                    </div>
                    <span className="text-xl font-extrabold">{formatCurrency(totalAmount)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions Footer */}
            <div className="flex items-center justify-between border-t border-neutral-100 pt-4 mt-2">
              <div>
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    disabled={createMutation.isLoading}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 disabled:opacity-50 transition-colors font-semibold text-neutral-700"
                  >
                    <ChevronLeft size={13} />
                    <span>Back</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={createMutation.isLoading}
                  className="px-4 py-2 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 disabled:opacity-50 transition-colors font-semibold text-neutral-700"
                >
                  Cancel
                </button>

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step + 1)}
                    disabled={(step === 1 && !isStep1Valid) || (step === 2 && !isStep2Valid)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-neutral-900 text-white font-medium hover:bg-neutral-850 disabled:opacity-40 transition-all active:scale-95 shadow-sm"
                  >
                    <span>Next Step</span>
                    <ChevronRight size={13} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmitOrder}
                    disabled={createMutation.isLoading}
                    className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-neutral-900 text-white font-medium hover:bg-neutral-850 disabled:opacity-50 transition-all active:scale-95 shadow-sm min-w-[100px]"
                  >
                    {createMutation.isLoading && <Loader2 size={13} className="animate-spin" />}
                    <span>Submit Order</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
