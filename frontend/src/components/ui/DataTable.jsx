import React from 'react';
import { ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import Skeleton from './Skeleton';
import EmptyState from './EmptyState';

export default function DataTable({
  columns = [],
  data = [],
  isLoading = false,
  pagination = null,
  onPageChange = null,
  sortField = null,
  sortOrder = null,
  onSortChange = null,
  onRowClick = null,
  emptyTitle = "No entries logged",
  emptyDescription = "No entries match your search filters in the schema."
}) {
  const handleHeaderClick = (col) => {
    if (!col.sortable || !onSortChange) return;
    
    let nextOrder = 'desc';
    if (sortField === col.id) {
      nextOrder = sortOrder === 'desc' ? 'asc' : 'desc';
    }
    onSortChange(col.id, nextOrder);
  };

  const renderHeaderIcon = (col) => {
    if (!col.sortable) return null;
    if (sortField !== col.id) return <ArrowUpDown size={13} className="text-neutral-350 ml-1.5 flex-shrink-0" />;
    return sortOrder === 'asc' 
      ? <ArrowUp size={13} className="text-neutral-900 ml-1.5 flex-shrink-0" />
      : <ArrowDown size={13} className="text-neutral-900 ml-1.5 flex-shrink-0" />;
  };

  return (
    <div className="premium-card flex flex-col w-full h-full min-h-[360px] overflow-hidden select-none">
      {/* Table Body Overflow Scroller */}
      <div className="flex-1 w-full overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs table-auto min-w-[700px]">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50/50 text-neutral-400 font-semibold uppercase tracking-wider">
              {columns.map((col) => (
                <th
                  key={col.id}
                  onClick={() => handleHeaderClick(col)}
                  className={`py-3.5 px-4 ${col.sortable ? 'cursor-pointer hover:bg-neutral-100/50 transition-colors' : ''} ${col.className || ''}`}
                  style={{ width: col.width }}
                >
                  <span className="inline-flex items-center">
                    {col.label}
                    {renderHeaderIcon(col)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-150 font-medium text-neutral-600">
            {isLoading ? (
              // Loading Skeleton rows
              Array.from({ length: 5 }).map((_, rIdx) => (
                <tr key={rIdx} className="border-b border-neutral-100">
                  {columns.map((col, cIdx) => (
                    <td key={cIdx} className="py-3.5 px-4">
                      <Skeleton className={`h-4 ${col.skeletonWidth || 'w-20'}`} />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              // Empty State spanning all columns
              <tr>
                <td colSpan={columns.length} className="py-8 px-4">
                  <EmptyState title={emptyTitle} description={emptyDescription} />
                </td>
              </tr>
            ) : (
              // Raw row rendering
              data.map((row, rIdx) => (
                <tr
                  key={row.id || rIdx}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={`hover:bg-neutral-50/40 transition-colors ${onRowClick ? 'cursor-pointer' : ''}`}
                >
                  {columns.map((col) => (
                    <td 
                      key={col.id} 
                      className={`py-3.5 px-4 text-neutral-800 ${col.cellClassName || ''}`}
                    >
                      {col.render ? col.render(row) : (row[col.id] ?? '-')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer Controls */}
      {pagination && onPageChange && data.length > 0 && (
        <div className="flex items-center justify-between px-4 py-3.5 border-t border-neutral-200 bg-neutral-50/50 text-[11px] font-semibold text-neutral-500">
          <div>
            Showing page <span className="text-neutral-900">{pagination.page}</span> of <span className="text-neutral-900">{pagination.total_pages || 1}</span> ({pagination.total_items} items)
          </div>
          
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="p-1 rounded-md border border-neutral-200 bg-white hover:bg-neutral-50 disabled:opacity-50 disabled:hover:bg-white transition-colors"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.total_pages}
              className="p-1 rounded-md border border-neutral-200 bg-white hover:bg-neutral-50 disabled:opacity-50 disabled:hover:bg-white transition-colors"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
