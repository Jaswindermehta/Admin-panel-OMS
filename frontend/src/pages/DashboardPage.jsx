import React from 'react';
import { motion } from 'framer-motion';
import { 
  Package, 
  Users, 
  ShoppingCart, 
  DollarSign, 
  AlertTriangle,
  ArrowUpRight
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

import { 
  useDashboardStats, 
  useDashboardLowStock, 
  useDashboardRecentOrders,
  useDashboardOrderActivity
} from '../hooks/useDashboard';
import { MetricSkeleton, ChartSkeleton, default as Skeleton } from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';

// Fades container helper
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 25 } }
};

export default function DashboardPage() {
  const { 
    data: stats, 
    isLoading: isStatsLoading, 
    error: statsError, 
    refetch: refetchStats 
  } = useDashboardStats();

  const { 
    data: lowStock, 
    isLoading: isLowStockLoading 
  } = useDashboardLowStock(1, 5);

  const { 
    data: recentOrders, 
    isLoading: isOrdersLoading 
  } = useDashboardRecentOrders(5);

  const {
    data: orderActivity,
    isLoading: isActivityLoading,
    refetch: refetchActivity
  } = useDashboardOrderActivity(30);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val || 0);
  };

  const handleRetryAll = () => {
    refetchStats();
    refetchActivity();
  };

  if (statsError) {
    return <ErrorState message={statsError.message} onRetry={handleRetryAll} />;
  }

  const kpis = [
    { label: 'Low Stock Items', value: stats?.low_stock_count ?? 0, icon: AlertTriangle, color: 'text-amber-400 bg-amber-500/10 border border-amber-500/20' },
    { label: 'Orders Processed', value: stats?.total_orders ?? 0, icon: ShoppingCart, color: 'text-neutral-300 bg-neutral-800/40 border border-neutral-700/30' },
    { label: 'Active Catalog', value: stats?.total_products ?? 0, icon: Package, color: 'text-neutral-300 bg-neutral-800/40 border border-neutral-700/30' },
    { label: 'Customer Base', value: stats?.total_customers ?? 0, icon: Users, color: 'text-neutral-300 bg-neutral-800/40 border border-neutral-700/30' },
  ];

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-6 select-none"
    >
      {/* Page Header */}
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900">Dashboard</h2>
        <p className="text-neutral-500 text-sm">Real-time summaries, inventory checks, and business intelligence indicators.</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isStatsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <MetricSkeleton key={i} />)
        ) : (
          kpis.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <motion.div 
                key={idx} 
                variants={itemVariants}
                className="premium-card p-5 flex items-center justify-between"
              >
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">{kpi.label}</span>
                  <span className="text-3xl font-bold text-neutral-900 tracking-tight">{kpi.value}</span>
                </div>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${kpi.color}`}>
                  <Icon size={16} />
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Visual Analytics & Recent History Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recharts Area Analytics */}
        <div className="lg:col-span-2">
          {isActivityLoading || isStatsLoading ? (
            <ChartSkeleton />
          ) : (
            <motion.div variants={itemVariants} className="premium-card p-6 flex flex-col h-full min-h-[400px]">
              <div className="flex flex-col gap-1 pb-4">
                <h3 className="font-semibold text-neutral-900">Daily Order Activity</h3>
                <span className="text-xs text-neutral-400">Real-time operational order volume across the platform.</span>
              </div>
              <div className="flex-1 w-full h-[280px] mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={orderActivity || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ffffff" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#ffffff" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#71717a" 
                      fontSize={11} 
                      tickLine={false} 
                      axisLine={false} 
                      tickFormatter={(tick) => {
                        try {
                          const dateObj = new Date(tick);
                          if (isNaN(dateObj)) return tick;
                          return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
                        } catch (e) {
                          return tick;
                        }
                      }}
                    />
                    <YAxis 
                      stroke="#71717a" 
                      fontSize={11} 
                      tickLine={false} 
                      axisLine={false} 
                      allowDecimals={false}
                    />
                    <Tooltip 
                      formatter={(val) => [val, 'Orders']}
                      labelFormatter={(label) => {
                        try {
                          const dateObj = new Date(label);
                          if (isNaN(dateObj)) return label;
                          return dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
                        } catch (e) {
                          return label;
                        }
                      }}
                      contentStyle={{ background: '#1b1b1f', border: '1px solid #27272a', borderRadius: '8px', fontSize: '12px', color: '#ffffff' }}
                    />
                    <Area type="monotone" dataKey="orders" stroke="#ffffff" strokeWidth={1.8} fillOpacity={1} fill="url(#colorOrders)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}
        </div>

        {/* Low Stock Inventory operational pane */}
        <motion.div variants={itemVariants} className="premium-card p-6 flex flex-col h-full min-h-[400px]">
          <div className="flex flex-col gap-1 pb-4 border-b border-neutral-200">
            <h3 className="font-semibold text-neutral-900">Low Stock Inventory</h3>
            <span className="text-xs text-neutral-400">Operational alert for items requiring immediate replenishment.</span>
          </div>

          <div className="flex-1 flex flex-col justify-start py-4 gap-4 overflow-y-auto max-h-[320px]">
            {isLowStockLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="w-8 h-8 rounded-lg" />
                  <div className="flex-1 flex flex-col gap-1.5">
                    <Skeleton className="w-24 h-4" />
                    <Skeleton className="w-16 h-3" />
                  </div>
                </div>
              ))
            ) : !lowStock || lowStock.items.length === 0 ? (
              <EmptyState title="All stock healthy!" description="No products currently sit below the stock threshold." />
            ) : (
              lowStock.items.map((prod) => (
                <div key={prod.id} className="flex items-center justify-between py-1.5 border-b border-neutral-200 last:border-0">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-neutral-900 tracking-tight">{prod.name}</span>
                    <span className="text-[10px] text-neutral-500 font-mono">SKU: {prod.sku}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-neutral-400">{prod.stock_quantity} left</span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-600 border border-amber-100">
                      LOW STOCK
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>

      {/* Recent Orders Panel */}
      <motion.div variants={itemVariants} className="premium-card p-6 flex flex-col min-h-[300px]">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold text-neutral-900">Recent System Orders</h3>
            <span className="text-xs text-neutral-400">Log of transaction orders processed across checkout services.</span>
          </div>
          <div className="text-neutral-400 hover:text-neutral-900 transition-colors">
            <ArrowUpRight size={18} />
          </div>
        </div>

        <div className="flex-1 overflow-x-auto mt-4">
          {isOrdersLoading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="w-full h-10" />)}
            </div>
          ) : !recentOrders || recentOrders.length === 0 ? (
            <EmptyState title="No orders found" description="Create order checkouts to verify dashboard log updates." />
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-neutral-200 text-neutral-400 font-medium">
                  <th className="py-2.5">Order ID</th>
                  <th className="py-2.5">Customer Name</th>
                  <th className="py-2.5">Date</th>
                  <th className="py-2.5">Total amount</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 font-medium text-neutral-600">
                {recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="py-3 text-neutral-900 font-semibold"># {o.id}</td>
                    <td className="py-3 text-neutral-900">{o.customer_name}</td>
                    <td className="py-3 text-neutral-400">
                      {new Date(o.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3 text-neutral-900 font-bold">{formatCurrency(o.total_amount)}</td>
                    <td className="py-3 text-right">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                        o.status === 'completed' 
                          ? 'bg-green-50 text-green-600 border-green-100'
                          : o.status === 'cancelled'
                            ? 'bg-neutral-100 text-neutral-500 border-neutral-200'
                            : 'bg-amber-50 text-amber-600 border-amber-100'
                      }`}>
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
