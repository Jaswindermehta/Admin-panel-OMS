import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api/dashboard';

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardApi.getStats,
    refetchInterval: 30000, // auto-refresh stats every 30s
  });
}

export function useDashboardLowStock(page = 1, limit = 5) {
  return useQuery({
    queryKey: ['dashboard-low-stock', page, limit],
    queryFn: () => dashboardApi.getLowStock(page, limit),
    keepPreviousData: true,
  });
}

export function useDashboardRecentOrders(limit = 5) {
  return useQuery({
    queryKey: ['dashboard-recent-orders', limit],
    queryFn: () => dashboardApi.getRecentOrders(limit),
    refetchInterval: 30000,
  });
}

export function useDashboardOrderActivity(days = 30) {
  return useQuery({
    queryKey: ['dashboard-order-activity', days],
    queryFn: () => dashboardApi.getOrderActivity(days),
    refetchInterval: 30000,
  });
}

export function invalidateDashboard(queryClient) {
  queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
  queryClient.invalidateQueries({ queryKey: ['dashboard-low-stock'] });
  queryClient.invalidateQueries({ queryKey: ['dashboard-recent-orders'] });
  queryClient.invalidateQueries({ queryKey: ['dashboard-order-activity'] });
  queryClient.invalidateQueries({ queryKey: ['products'] });
  queryClient.invalidateQueries({ queryKey: ['orders'] });
}


