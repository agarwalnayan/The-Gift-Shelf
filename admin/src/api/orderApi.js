import axiosInstance from './axiosInstance.js';

export const getAllOrdersApi = (params) => axiosInstance.get('/orders', { params });

export const getOrderByIdApi = (id) => axiosInstance.get(`/orders/${id}`);

export const updateOrderStatusApi = (id, orderStatus) => axiosInstance.patch(`/orders/${id}/status`, { orderStatus });

export const updatePaymentStatusApi = (id, paymentStatus) =>
    axiosInstance.patch(`/orders/${id}/payment-status`, { paymentStatus });

export const updateOrderTrackingApi = (id, payload) => axiosInstance.patch(`/orders/${id}/tracking`, payload);

export const updateOrderVendorApi = (id, payload) => axiosInstance.patch(`/orders/${id}/vendor`, payload);

export const recordOrderVendorPaymentApi = (id, payload) =>
  axiosInstance.post(`/orders/${id}/vendor-payment`, payload);

export const updateManualOrderDetailsApi = (id, payload) =>
  axiosInstance.patch(`/orders/${id}/manual-details`, payload);

export const deleteOrderApi = (id) => axiosInstance.delete(`/orders/${id}`);

export const createManualOrderApi = (payload) => axiosInstance.post('/orders/manual', payload);