import mongoose from 'mongoose';
import { decrementCouponUsage } from '../controllers/couponController.js';
import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import { notifyOrderUpdate } from './orderNotificationService.js';
import {
  postOrderCancellation,
  postOrderReceipt,
  postOrderSale,
  postOrderReinstatement,
} from './accountingService.js';

export const cancelOrder = async (
  orderId,
  { cancelReason = '', changedBy, releaseCoupon = true } = {}
) => {
  const session = await mongoose.startSession();
  let cancelledOrder;
  let previousStatus;
  const now = new Date();

  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).select('+orderItems.costPrice').session(session);
      if (!order) throw new ApiError(404, 'Order not found');

      previousStatus = order.orderStatus;
      if (previousStatus === 'cancelled') {
        cancelledOrder = order;
        return;
      }
      if (order.refundedAmount > 0 || order.paymentStatus === 'refunded') {
        throw new ApiError(409, 'A partially or fully refunded order cannot be cancelled again');
      }

      await postOrderCancellation(order, session);
      if (order.paymentMethod === 'razorpay' && order.paymentStatus === 'pending') {
        order.paymentStatus = 'failed';
      }
      order.orderStatus = 'cancelled';
      order.cancelledAt = now;
      order.cancelReason = cancelReason;
      order.statusHistory.push({ status: 'cancelled', changedBy, changedAt: now });
      await order.save({ session });
      cancelledOrder = order;
    });
  } finally {
    await session.endSession();
  }

  const couponWasCounted = Boolean(
    cancelledOrder?.couponCode &&
      (cancelledOrder.paymentMethod !== 'razorpay' ||
        cancelledOrder.isPaid ||
        cancelledOrder.paymentStatus === 'paid')
  );
  if (releaseCoupon && couponWasCounted) {
    await decrementCouponUsage(cancelledOrder.couponCode);
  }

  return { order: cancelledOrder, previousStatus };
};

export const setOrderPaymentStatus = async (orderId, paymentStatus) => {
  const session = await mongoose.startSession();
  let updatedOrder;
  let previousPaymentStatus;
  const now = new Date();

  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).select('+orderItems.costPrice').session(session);
      if (!order) throw new ApiError(404, 'Order not found');

      previousPaymentStatus = order.paymentStatus;
      const wasPaymentWindowCancelled = order.orderStatus === 'cancelled';
      if (previousPaymentStatus === 'refunded' && paymentStatus !== 'refunded') {
        throw new ApiError(400, 'A refunded order cannot be reopened as a payment');
      }
      if ((previousPaymentStatus === 'paid' || order.isPaid) && paymentStatus !== 'paid') {
        throw new ApiError(400, 'Use the Accounts panel to record a refund for a paid order');
      }
      if (previousPaymentStatus === 'refunded' && paymentStatus === 'paid') {
        throw new ApiError(400, 'A refunded order cannot be marked paid again');
      }

      order.paymentStatus = paymentStatus;
      order.isPaid = paymentStatus === 'paid';
      if (paymentStatus === 'paid') order.paidAt ||= now;

      if (paymentStatus === 'paid' && previousPaymentStatus !== 'paid') {
        if (wasPaymentWindowCancelled) await postOrderReinstatement(order, session);
        await postOrderReceipt(order, session, order.paidAt || now);
      }

      await order.save({ session });
      updatedOrder = order;
    });
  } finally {
    await session.endSession();
  }

  return { order: updatedOrder, previousPaymentStatus };
};

export const createOrderRecord = async (orderData) => {
  const session = await mongoose.startSession();
  let createdOrder;

  try {
    await session.withTransaction(async () => {
      const [order] = await Order.create([orderData], { session });
      await postOrderSale(order, session);
      if (order.paymentStatus === 'paid' || order.isPaid) {
        await postOrderReceipt(order, session, order.paidAt || order.createdAt || new Date());
      }
      createdOrder = order;
    });
    return createdOrder;
  } finally {
    await session.endSession();
  }
};

export const confirmOrderPayment = async (orderId, razorpayOrderId, paymentResult) => {
  const session = await mongoose.startSession();
  let confirmedOrder;
  let wasAlreadyPaid = false;

  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).select('+orderItems.costPrice').session(session);
      if (!order) throw new ApiError(404, 'Order not found');
      if (order.paymentResult?.razorpayOrderId !== razorpayOrderId) {
        throw new ApiError(400, 'Payment does not match this order');
      }
      if (order.isPaid) {
        confirmedOrder = order;
        wasAlreadyPaid = true;
        return;
      }
      if (order.paymentMethod !== 'razorpay') {
        throw new ApiError(400, 'This order is not awaiting an online payment');
      }

      const paymentWindowCancelled =
        order.orderStatus === 'cancelled' &&
        ['pending', 'failed'].includes(order.paymentStatus);
      if (order.paymentStatus !== 'pending' && !paymentWindowCancelled) {
        throw new ApiError(400, 'This order can no longer be paid');
      }

      const now = new Date();
      order.isPaid = true;
      order.paidAt = now;
      order.paymentStatus = 'paid';
      order.paymentResult = paymentResult;
      order.orderStatus = 'confirmed';
      order.cancelledAt = undefined;
      order.cancelReason = undefined;

      if (paymentWindowCancelled) await postOrderReinstatement(order, session);
      await postOrderReceipt(order, session, now);
      order.statusHistory.push({ status: order.orderStatus, changedAt: now });
      await order.save({ session });
      confirmedOrder = order;
    });
  } finally {
    await session.endSession();
  }

  if (confirmedOrder && !wasAlreadyPaid) {
    await notifyOrderUpdate(confirmedOrder._id, 'payment_status_changed', {
      paymentStatus: 'pending',
    });
  }

  return { order: confirmedOrder, wasAlreadyPaid };
};
