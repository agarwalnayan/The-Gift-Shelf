import axiosInstance from './axiosInstance.js';

export const checkPincodeDeliveryApi = (pincode, personalized = false) =>
  axiosInstance.get(`/address/pincode/${pincode}`, {
    params: { personalized },
  });
