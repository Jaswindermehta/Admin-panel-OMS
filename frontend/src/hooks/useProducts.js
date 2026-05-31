import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { productsApi } from '../api/products';
import extractErrorMessage from '../utils/extractErrorMessage';
import { invalidateDashboard } from './useDashboard';

export function useProductsQuery(page = 1, limit = 10, search = '', sort = '', order = '') {
  return useQuery({
    queryKey: ['products', page, limit, search, sort, order],
    queryFn: () => productsApi.list(page, limit, search, sort, order),
    keepPreviousData: true,
  });
}

export function useCreateProductMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: productsApi.create,
    onSuccess: () => {
      toast.success('Product created successfully');
      invalidateDashboard(queryClient);
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err));
    }
  });
}

export function useUpdateProductMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }) => productsApi.update(id, data),
    onSuccess: () => {
      toast.success('Product updated successfully');
      invalidateDashboard(queryClient);
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err));
    }
  });
}

export function useDeleteProductMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: productsApi.delete,
    onSuccess: () => {
      toast.success('Product deleted successfully');
      invalidateDashboard(queryClient);
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err));
    }
  });
}

