import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Search, Database } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

export default function Topbar({ onMenuClick }) {
  const location = useLocation();

  // Simple endpoint request to fetch database health
  const { data: health } = useQuery({
    queryKey: ['system-health'],
    queryFn: async () => {
      const url = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
      const response = await axios.get(`${url.replace('/api/v1', '')}/health`);
      return response.data;
    },
    refetchInterval: 15000,
  });

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return 'Dashboard';
      case '/products': return 'Products';
      case '/customers': return 'Customers';
      case '/orders': return 'Orders';
      default: return 'Admin Panel';
    }
  };

  const isDbConnected = health?.database === 'connected';

  return (
    <header className="h-16 border-b border-neutral-200 bg-white px-4 md:px-6 flex items-center justify-between sticky top-0 z-30 select-none">
      {/* Mobile Toggle & Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="md:hidden p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 transition-colors"
        >
          <Menu size={20} />
        </button>
        <h1 className="font-semibold text-lg text-neutral-900 tracking-tight">
          {getPageTitle()}
        </h1>
      </div>

      {/* Utilities */}
      <div className="flex items-center gap-4">
        {/* Search Placeholder */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-400 w-64 text-xs transition-colors focus-within:border-neutral-350 focus-within:bg-white">
          <Search size={14} className="text-neutral-400" />
          <input 
            type="text" 
            placeholder="Quick search placeholder..." 
            disabled
            className="bg-transparent border-none outline-none w-full cursor-not-allowed"
          />
        </div>

        {/* Live Connectivity Tag */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-600">
          <Database size={13} className={isDbConnected ? 'text-green-500' : 'text-neutral-400'} />
          <span>System:</span>
          <span className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${isDbConnected ? 'bg-green-500' : 'bg-amber-500'}`} />
            <span className={isDbConnected ? 'text-neutral-900' : 'text-neutral-500'}>
              {isDbConnected ? 'Connected' : 'Degraded'}
            </span>
          </span>
        </div>
      </div>
    </header>
  );
}
