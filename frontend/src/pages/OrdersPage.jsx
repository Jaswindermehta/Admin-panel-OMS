import React, { useState, useEffect } from 'react';
import { Plus, Eye, Trash2, Search, SlidersHorizontal } from 'lucide-react';
import { useOrdersQuery } from '../hooks/useOrders';
import DataTable from '../components/ui/DataTable';
import CreateOrderModal from '../components/orders/CreateOrderModal';
import OrderDetailDrawer from '../components/orders/OrderDetailDrawer';
import CancelOrderModal from '../components/orders/CancelOrderModal';

export default function OrdersPage() {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  // Modals & Drawer States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Debounced search trigger
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setSearch(searchInput);
      setPage(1); // reset to first page on search
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchInput]);

  const { data, isLoading } = useOrdersQuery(page, limit, search);

  const handleRowClick = (order) => {
    setSelectedOrder(order);
    setIsDetailOpen(true);
  };

  const handleCreateClick = () => {
    setIsCreateOpen(true);
  };

  const handleCancelClickFromDrawer = (order) => {
    setIsDetailOpen(false); // Close drawer
    setSelectedOrder(order);
    setIsCancelOpen(true); // Open cancel modal
  };

  const handleCancelClickFromRow = (e, order) => {
    e.stopPropagation(); // Prevent detail drawer from opening
    setSelectedOrder(order);
    setIsCancelOpen(true);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val || 0);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    let badgeClass = 'bg-amber-50 text-amber-600 border border-amber-100';
    if (status === 'COMPLETED') {
      badgeClass = 'bg-green-50 text-green-600 border border-green-100';
    } else if (status === 'CANCELLED') {
      badgeClass = 'bg-rose-50 text-rose-600 border border-rose-100';
    }
    return (
      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${badgeClass}`}>
        {status}
      </span>
    );
  };

  const getItemCountString = (row) => {
    const itemsCount = row.items?.length || 0;
    const unitsCount = row.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
    return `${itemsCount} item(s) (${unitsCount} unit${unitsCount === 1 ? '' : 's'})`;
  };

  const columns = [
    {
      id: 'id',
      label: 'Order ID',
      sortable: false,
      skeletonWidth: 'w-14',
      cellClassName: 'text-neutral-500 font-mono text-[10px]'
    },
    {
      id: 'customer_name',
      label: 'Customer Name',
      sortable: false,
      skeletonWidth: 'w-32',
      cellClassName: 'font-semibold text-neutral-900'
    },
    {
      id: 'items',
      label: 'Item Count',
      sortable: false,
      skeletonWidth: 'w-24',
      render: getItemCountString
    },
    {
      id: 'total_amount',
      label: 'Total Amount',
      sortable: false,
      skeletonWidth: 'w-20',
      render: (row) => formatCurrency(row.total_amount),
      cellClassName: 'font-semibold text-neutral-900'
    },
    {
      id: 'status',
      label: 'Status',
      sortable: false,
      skeletonWidth: 'w-16',
      render: (row) => getStatusBadge(row.status)
    },
    {
      id: 'created_at',
      label: 'Placed Date',
      sortable: false,
      skeletonWidth: 'w-20',
      cellClassName: 'text-neutral-550 text-[11px]',
      render: (row) => formatDate(row.created_at)
    },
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
            onClick={() => handleRowClick(row)}
            className="p-1 rounded-md text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
            title="View Details"
          >
            <Eye size={13} />
          </button>
          {row.status !== 'CANCELLED' && (
            <button
              onClick={(e) => handleCancelClickFromRow(e, row)}
              className="p-1 rounded-md text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Cancel Order"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="flex flex-col gap-6 select-none animate-fadeIn">
      {/* Top Operations Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900">Orders</h2>
          <p className="text-neutral-500 text-sm">Monitor system transactions, invoice subtotals, and stock restocks.</p>
        </div>

        <button
          onClick={handleCreateClick}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-neutral-900 text-white font-medium text-xs hover:bg-neutral-850 transition-all shadow-sm self-start sm:self-center active:scale-95"
        >
          <Plus size={14} />
          <span>Create Order</span>
        </button>
      </div>

      {/* Query Filter Search bar */}
      <div className="flex items-center gap-4 bg-white border border-neutral-200 rounded-lg p-3 w-full max-w-sm text-xs font-semibold focus-within:border-neutral-350 transition-all">
        <Search size={15} className="text-neutral-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search by order ID or customer..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="bg-transparent border-none outline-none w-full text-neutral-850 placeholder-neutral-400"
        />
      </div>

      {/* Orders Listings DataTable */}
      <div className="flex-1">
        <DataTable
          columns={columns}
          data={data?.items || []}
          isLoading={isLoading}
          pagination={data?.pagination}
          onPageChange={setPage}
          onRowClick={handleRowClick}
          emptyTitle="No orders found"
          emptyDescription="No transaction checkout logs sit in active records matching your search query."
        />
      </div>

      {/* Slide Drawer Summary & Cancellation Modals */}
      <CreateOrderModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />

      <OrderDetailDrawer
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        order={selectedOrder}
        onCancelClick={handleCancelClickFromDrawer}
      />

      <CancelOrderModal
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        order={selectedOrder}
      />
    </div>
  );
}
