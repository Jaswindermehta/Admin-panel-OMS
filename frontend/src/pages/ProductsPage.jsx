import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, SlidersHorizontal } from 'lucide-react';
import { useProductsQuery } from '../hooks/useProducts';
import DataTable from '../components/ui/DataTable';
import ProductFormModal from '../components/products/ProductFormModal';
import DeleteProductModal from '../components/products/DeleteProductModal';
import ProductDetailDrawer from '../components/products/ProductDetailDrawer';

export default function ProductsPage() {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [sortField, setSortField] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');

  // Modal & Drawer States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Simple debounce search trigger
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setSearch(searchInput);
      setPage(1); // reset to first page on search
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchInput]);

  const { data, isLoading } = useProductsQuery(page, limit, search, sortField, sortOrder);

  const handleRowClick = (product) => {
    setSelectedProduct(product);
    setIsDrawerOpen(true);
  };

  const handleCreateClick = () => {
    setSelectedProduct(null);
    setIsFormOpen(true);
  };

  const handleEditClick = (e, product) => {
    e.stopPropagation(); // prevent row click detail drawer opening
    setSelectedProduct(product);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (e, product) => {
    e.stopPropagation();
    setSelectedProduct(product);
    setIsDeleteOpen(true);
  };

  const handleSortChange = (field, order) => {
    setSortField(field);
    setSortOrder(order);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val || 0);
  };

  const getStockStatusBadge = (row) => {
    const status = row.stock_status;
    let badgeClass = 'bg-green-50 text-green-600 border border-green-100';
    if (status === 'OUT_OF_STOCK') {
      badgeClass = 'bg-rose-50 text-rose-600 border border-rose-100';
    } else if (status === 'LOW_STOCK') {
      badgeClass = 'bg-amber-50 text-amber-600 border border-amber-100';
    }
    return (
      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${badgeClass}`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  const columns = [
    { id: 'name', label: 'Product Name', sortable: true, skeletonWidth: 'w-32' },
    { id: 'sku', label: 'SKU', sortable: false, skeletonWidth: 'w-20', cellClassName: 'text-neutral-500 font-mono text-[10px]' },
    { id: 'price', label: 'Price', sortable: true, skeletonWidth: 'w-16', render: (row) => formatCurrency(row.price), cellClassName: 'font-semibold text-neutral-900' },
    { id: 'stock_quantity', label: 'Stock', sortable: false, skeletonWidth: 'w-12', render: (row) => `${row.stock_quantity} units` },
    { id: 'stock_status', label: 'Status', sortable: false, skeletonWidth: 'w-16', render: getStockStatusBadge },
    {
      id: 'actions',
      label: 'Actions',
      sortable: false,
      width: '80px',
      className: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={(e) => handleEditClick(e, row)}
            className="p-1 rounded-md text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
          >
            <Edit2 size={13} />
          </button>
          <button
            onClick={(e) => handleDeleteClick(e, row)}
            className="p-1 rounded-md text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <Trash2 size={13} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="flex flex-col gap-6 select-none">
      {/* Top Operations Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900">Products</h2>
          <p className="text-neutral-500 text-sm">Manage inventory catalog, dynamic pricing lists, and stock levels.</p>
        </div>

        <button
          onClick={handleCreateClick}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-neutral-900 text-white font-medium text-xs hover:bg-neutral-850 transition-all shadow-sm self-start sm:self-center active:scale-95"
        >
          <Plus size={14} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Query Filter Search bar */}
      <div className="flex items-center gap-4 bg-white border border-neutral-200 rounded-lg p-3 w-full max-w-sm text-xs font-semibold focus-within:border-neutral-350 transition-all">
        <Search size={15} className="text-neutral-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search by product name or SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="bg-transparent border-none outline-none w-full text-neutral-800 placeholder-neutral-400"
        />
      </div>

      {/* Product Listings DataTable */}
      <div className="flex-1">
        <DataTable
          columns={columns}
          data={data?.items || []}
          isLoading={isLoading}
          pagination={data?.pagination}
          onPageChange={setPage}
          sortField={sortField}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
          onRowClick={handleRowClick}
          emptyTitle="No products found"
          emptyDescription="No products sits in the active catalog matches your search query."
        />
      </div>

      {/* Modals & Details Drawers */}
      <ProductFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        product={selectedProduct}
      />

      <DeleteProductModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        product={selectedProduct}
      />

      <ProductDetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        product={selectedProduct}
      />
    </div>
  );
}
