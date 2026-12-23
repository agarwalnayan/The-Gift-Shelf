import crypto from 'crypto';
import { razorpayInstance } from '../config/razorpay.js';
import { env } from '../config/env.js';
import ApiError from '../utils/ApiError.js';

export const createRazorpayOrder = async (amountInRupees, receiptId) => {
  try {
    const order = await razorpayInstance.orders.create({
      amount: Math.round(amountInRupees * 100),
      currency: 'INR',
      receipt: receiptId,
    });
    return order;
  } catch (error) {
    throw new ApiError(500, 'Failed to create Razorpay order');
  }
};

export const verifyRazorpaySignature = ({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  if (
    typeof razorpayOrderId !== 'string' ||
    typeof razorpayPaymentId !== 'string' ||
    typeof razorpaySignature !== 'string'
  ) {
    return false;
  }

  const generatedSignature = crypto
    .createHmac('sha256', env.razorpay.keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const expected = Buffer.from(generatedSignature, 'utf8');
  const received = Buffer.from(razorpaySignature, 'utf8');
  if (expected.length !== received.length) return false;

  return crypto.timingSafeEqual(expected, received);
};
