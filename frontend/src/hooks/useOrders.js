import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { ordersApi } from '../api/orders';
import extractErrorMessage from '../utils/extractErrorMessage';
import { invalidateDashboard } from './useDashboard';

export function useOrdersQuery(page = 1, limit = 10, search = '') {
  return useQuery({
    queryKey: ['orders', page, limit, search],
    queryFn: () => ordersApi.list(page, limit, search),
    keepPreviousData: true,
  });
}

export function useCreateOrderMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ordersApi.create,
    onSuccess: () => {
      toast.success('Order created successfully');
      invalidateDashboard(queryClient);
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err));
    }
  });
}

export function useCancelOrderMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ordersApi.cancel,
    onSuccess: () => {
      toast.success('Order cancelled successfully');
      invalidateDashboard(queryClient);
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err));
    }
  });
}


