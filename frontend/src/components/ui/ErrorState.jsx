import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="premium-card p-8 flex flex-col items-center justify-center gap-4 text-center min-h-[300px] border-amber-200 bg-amber-50/10">
      <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
        <AlertCircle size={24} />
      </div>
      
      <div className="flex flex-col gap-1.5 max-w-sm">
        <h3 className="font-semibold text-neutral-900">Operation Error</h3>
        <p className="text-neutral-500 text-sm">{message || 'Unable to retrieve operational metrics.'}</p>
      </div>

      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-900 text-white font-medium text-xs hover:bg-neutral-850 active:scale-95 transition-all shadow-sm"
        >
          <RotateCcw size={14} />
          <span>Retry Action</span>
        </button>
      )}
    </div>
  );
}
