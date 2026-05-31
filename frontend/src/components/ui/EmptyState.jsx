import React from 'react';
import { Database } from 'lucide-react';

export default function EmptyState({ title, description }) {
  return (
    <div className="premium-card p-8 flex flex-col items-center justify-center gap-4 text-center min-h-[300px] border-dashed border-2">
      <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400">
        <Database size={20} />
      </div>
      
      <div className="flex flex-col gap-1 max-w-sm">
        <h3 className="font-semibold text-neutral-900 text-sm">{title || 'No data found'}</h3>
        <p className="text-neutral-400 text-xs">{description || 'No entries are logged in the active schema.'}</p>
      </div>
    </div>
  );
}
