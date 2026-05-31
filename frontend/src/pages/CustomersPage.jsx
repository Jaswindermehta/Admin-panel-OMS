import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import { useCustomersQuery } from '../hooks/useCustomers';
import DataTable from '../components/ui/DataTable';
import CustomerFormModal from '../components/customers/CustomerFormModal';
import DeleteCustomerModal from '../components/customers/DeleteCustomerModal';

export default function CustomersPage() {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  // Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Debounced search trigger
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setSearch(searchInput);
      setPage(1); // reset to first page on search
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchInput]);

  const { data, isLoading } = useCustomersQuery(page, limit, search);

  const handleCreateClick = () => {
    setSelectedCustomer(null);
    setIsFormOpen(true);
  };

  const handleEditClick = (e, customer) => {
    e.stopPropagation();
    setSelectedCustomer(customer);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (e, customer) => {
    e.stopPropagation();
    setSelectedCustomer(customer);
    setIsDeleteOpen(true);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const columns = [
    {
      id: 'full_name',
      label: 'Customer Name',
      sortable: false,
      skeletonWidth: 'w-32',
      cellClassName: 'font-semibold text-neutral-900',
    },
    {
      id: 'email',
      label: 'Email Address',
      sortable: false,
      skeletonWidth: 'w-44',
      cellClassName: 'text-neutral-600',
    },
    {
      id: 'phone',
      label: 'Phone Number',
      sortable: false,
      skeletonWidth: 'w-28',
      cellClassName: 'text-neutral-500 font-mono text-[10px]',
      render: (row) => row.phone || '—',
    },
    {
      id: 'created_at',
      label: 'Joined Date',
      sortable: false,
      skeletonWidth: 'w-24',
      cellClassName: 'text-neutral-400 text-[11px]',
      render: (row) => formatDate(row.created_at),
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
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6 select-none">
      {/* Top Operations Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900">Customers</h2>
          <p className="text-neutral-500 text-sm">Review customer profiles, emails, phones, and order histories.</p>
        </div>

        <button
          onClick={handleCreateClick}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-neutral-900 text-white font-medium text-xs hover:bg-neutral-850 transition-all shadow-sm self-start sm:self-center active:scale-95"
        >
          <Plus size={14} />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Query Filter Search bar */}
      <div className="flex items-center gap-4 bg-white border border-neutral-200 rounded-lg p-3 w-full max-w-sm text-xs font-semibold focus-within:border-neutral-350 transition-all">
        <Search size={15} className="text-neutral-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search by customer name or email..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="bg-transparent border-none outline-none w-full text-neutral-800 placeholder-neutral-400"
        />
      </div>

      {/* Customers Listings DataTable */}
      <div className="flex-1">
        <DataTable
          columns={columns}
          data={data?.items || []}
          isLoading={isLoading}
          pagination={data?.pagination}
          onPageChange={setPage}
          emptyTitle="No customers found"
          emptyDescription="No customers sit in the CRM database matching your search query."
        />
      </div>

      {/* CRUD Modals */}
      <CustomerFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        customer={selectedCustomer}
      />

      <DeleteCustomerModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        customer={selectedCustomer}
      />
    </div>
  );
}
