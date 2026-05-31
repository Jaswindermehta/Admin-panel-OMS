import apiClient from './client';

export const customersApi = {
  list: (page = 1, limit = 10, search = '') => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('limit', limit);
    if (search) params.append('search', search);
    return apiClient.get(`/customers/?${params.toString()}`);
  },
  get: (id) => apiClient.get(`/customers/${id}`),
  create: (data) => apiClient.post('/customers/', data),
  update: (id, data) => apiClient.put(`/customers/${id}`, data),
  delete: (id) => apiClient.delete(`/customers/${id}`),
};
