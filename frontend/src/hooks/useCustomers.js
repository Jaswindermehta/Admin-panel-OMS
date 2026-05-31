import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { customersApi } from '../api/customers';
import extractErrorMessage from '../utils/extractErrorMessage';

export function useCustomersQuery(page = 1, limit = 10, search = '') {
  return useQuery({
    queryKey: ['customers', page, limit, search],
    queryFn: () => customersApi.list(page, limit, search),
    keepPreviousData: true,
  });
}

export function useCreateCustomerMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: customersApi.create,
    onSuccess: () => {
      toast.success('Customer created successfully');
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err));
    }
  });
}

export function useUpdateCustomerMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }) => customersApi.update(id, data),
    onSuccess: () => {
      toast.success('Customer updated successfully');
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err));
    }
  });
}

export function useDeleteCustomerMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: customersApi.delete,
    onSuccess: () => {
      toast.success('Customer deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err));
    }
  });
}
