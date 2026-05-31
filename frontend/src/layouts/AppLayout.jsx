import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Package, Users, ShoppingCart, X } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';

const MOBILE_MENU_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/products', label: 'Products', icon: Package },
  { path: '/customers', label: 'Customers', icon: Users },
  { path: '/orders', label: 'Orders', icon: ShoppingCart },
];

export default function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex w-screen h-screen bg-neutral-50 overflow-hidden font-sans">
      {/* Desktop Collapsible Sidebar */}
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Dark Overlay Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-40 md:hidden"
            />
            {/* Drawer Content */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.2 }}
              className="fixed inset-y-0 left-0 w-72 bg-white border-r border-neutral-200 z-50 p-5 flex flex-col md:hidden"
            >
              <div className="flex items-center justify-between pb-5 border-b border-neutral-100">
                <span className="font-bold text-neutral-900">Admin Panel</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 py-6 space-y-1.5">
                {MOBILE_MENU_ITEMS.map((item) => {
                  const isActive = location.pathname === item.path;
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-neutral-100 text-neutral-950'
                          : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900'
                      }`}
                    >
                      <Icon size={18} className={isActive ? 'text-neutral-900' : 'text-neutral-400'} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main View Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Responsive Top Bar */}
        <Topbar onMenuClick={() => setIsMobileMenuOpen(true)} />

        {/* Content Outlet View */}
        <main className="flex-1 overflow-y-auto px-4 py-6 md:p-8">
          <React.Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </React.Suspense>
        </main>
      </div>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="flex flex-col gap-6 select-none animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="shimmer-pulse rounded-lg w-32 h-7" />
          <div className="shimmer-pulse rounded-lg w-64 h-4" />
        </div>
        <div className="shimmer-pulse rounded-lg w-28 h-9" />
      </div>

      <div className="shimmer-pulse rounded-lg w-full max-w-sm h-10" />

      <div className="premium-card p-6 flex flex-col gap-4">
        <div className="flex items-center gap-4 border-b border-neutral-100 pb-4">
          <div className="shimmer-pulse rounded w-1/4 h-4" />
          <div className="shimmer-pulse rounded w-1/4 h-4" />
          <div className="shimmer-pulse rounded w-1/6 h-4" />
          <div className="shimmer-pulse rounded w-1/6 h-4" />
        </div>
        <div className="flex flex-col gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 py-2 border-b border-neutral-50 last:border-none">
              <div className="shimmer-pulse rounded w-1/4 h-4" />
              <div className="shimmer-pulse rounded w-1/4 h-4" />
              <div className="shimmer-pulse rounded w-1/6 h-4" />
              <div className="shimmer-pulse rounded w-1/6 h-4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
