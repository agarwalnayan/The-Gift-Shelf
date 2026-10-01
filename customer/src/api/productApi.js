import axiosInstance from './axiosInstance.js';

export const getProductsApi = (params, config = {}) =>
  axiosInstance.get('/products', { ...config, params });

export const getProductBySlugApi = (slug) => axiosInstance.get(`/products/${slug}`);

export const uploadCustomizationImageApi = (productId, formData) =>
  axiosInstance.post(`/products/${productId}/customization-image`, formData);

export const getCategoriesApi = (params) => axiosInstance.get('/categories', { params });

export const getCategoryBySlugApi = (slug) => axiosInstance.get(`/categories/${slug}`);
