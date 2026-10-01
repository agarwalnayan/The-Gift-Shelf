import axiosInstance from './axiosInstance.js';

export const getVendorsApi = () => axiosInstance.get('/vendors');
export const createVendorApi = (payload) => axiosInstance.post('/vendors', payload);
export const updateVendorApi = (id, payload) => axiosInstance.put(`/vendors/${id}`, payload);
export const updateVendorStatusApi = (id, isActive) =>
  axiosInstance.patch(`/vendors/${id}/status`, { isActive });
