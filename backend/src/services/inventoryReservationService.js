import mongoose from 'mongoose';
import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import { decrementStock, incrementStock } from '../utils/inventoryUtils.js';
import { notifyOrderUpdate } from './orderNotificationService.js';
import {
  postOrderCancellation,
  postOrderReceipt,
  postOrderSale,
  postOrderReinstatement,
} from './accountingService.js';

const RESERVATION_DURATION_MS = 15 * 60 * 1000;
const CLEANUP_INTERVAL_MS = 30 * 1000;
const CLEANUP_BATCH_SIZE = 100;

const groupOrderItems = (orderItems) => {
  const requirements = new Map();

  for (const item of orderItems) {
    if (item.isCustom) continue;
    const productId = item.product?._id ?? item.product;
    if (!productId) throw new Error('An order item is missing its product ID');

    const key = `${productId}:${item.variantSku || 'base'}`;
    const existing = requirements.get(key);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      requirements.set(key, { ...item, product: productId });
    }
  }

  return [...requirements.values()];
};

export const reserveStock = async (orderItems, session) => {
  for (const item of groupOrderItems(orderItems)) {
    await decrementStock(item, session);
  }
};

export const restoreStock = async (orderItems, session) => {
  for (const item of groupOrderItems(orderItems)) {
    await incrementStock(item, session);
  }
};

export const cancelOrderReservation = async (orderId, reason) => {
  const session = await mongoose.startSession();
  let cancelledOrder;
  const now = new Date();

  try {
    await session.withTransaction(async () => {
      cancelledOrder = await Order.findOneAndUpdate(
        {
          _id: orderId,
          stockReservationStatus: 'reserved',
          paymentStatus: 'pending',
          isPaid: false,
        },
        {
          $set: {
            stockReservationStatus: 'released',
            stockReservedUntil: null,
            paymentStatus: 'failed',
            orderStatus: 'cancelled',
            cancelledAt: now,
            cancelReason: reason,
          },
          $push: { statusHistory: { status: 'cancelled', changedAt: now } },
        },
        { new: true, session }
      ).select('+orderItems.costPrice');

      if (cancelledOrder) {
        await restoreStock(cancelledOrder.orderItems, session);
        await postOrderCancellation(cancelledOrder, session);
      }
    });
  } finally {
    await session.endSession();
  }

  if (cancelledOrder) {
    await notifyOrderUpdate(cancelledOrder._id, 'order_status_changed', { orderStatus: 'pending' });
  }
};

export const cancelOrderAndReleaseInventory = async (orderId, { cancelReason = '', changedBy } = {}) => {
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

      const reservationStatus = order.stockReservationStatus;
      const reservationWasCommitted = reservationStatus === 'committed';
      const reservationWasActive = reservationStatus === 'reserved';

      if (reservationWasCommitted || reservationWasActive) {
        await restoreStock(order.orderItems, session);
      }
      await postOrderCancellation(order, session);
      order.stockReservationStatus = 'released';
      order.stockReservedUntil = null;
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

      if (paymentStatus === 'paid') {
        if (
          order.stockReservationStatus === 'reserved' &&
          order.stockReservedUntil &&
          order.stockReservedUntil > now
        ) {
          order.stockReservationStatus = 'committed';
        } else if (
          order.stockReservationStatus !== 'committed' &&
          order.stockReservationStatus !== 'none'
        ) {
          if (order.stockReservationStatus === 'reserved') {
            await restoreStock(order.orderItems, session);
          }
          order.stockReservationStatus = 'unavailable';
          order.orderStatus = 'pending';
          order.cancelledAt = undefined;
          order.cancelReason = undefined;
          const note = 'Payment was marked paid after the stock reservation expired. Inventory requires manual review.';
          order.internalNotes = [order.internalNotes, note].filter(Boolean).join('\n').slice(0, 1000);
        }
        order.paidAt ||= now;
      } else if (['failed', 'refunded'].includes(paymentStatus) && order.stockReservationStatus === 'reserved') {
        await restoreStock(order.orderItems, session);
        order.stockReservationStatus = 'released';
      }

      order.stockReservedUntil = null;
      order.paymentStatus = paymentStatus;
      order.isPaid = paymentStatus === 'paid';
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

export const createOrderWithStock = async (
  orderData,
  { reservationExpiresAt, afterOrderCreated } = {}
) => {
  const session = await mongoose.startSession();
  let createdOrder;

  try {
    await session.withTransaction(async () => {
      await reserveStock(orderData.orderItems, session);
      const [order] = await Order.create([{
        ...orderData,
        stockReservationStatus: reservationExpiresAt ? 'reserved' : 'committed',
        stockReservedUntil: reservationExpiresAt || null,
      }], { session });
      await postOrderSale(order, session);
      if (order.paymentStatus === 'paid' || order.isPaid) {
        await postOrderReceipt(order, session, order.paidAt || order.createdAt || new Date());
      }
      createdOrder = order;
      if (afterOrderCreated) await afterOrderCreated(order, session);
    });
    return createdOrder;
  } finally {
    await session.endSession();
  }
};

const releaseExpiredReservation = async (orderId, now) => {
  const session = await mongoose.startSession();
  let releasedOrder;

  try {
    await session.withTransaction(async () => {
      releasedOrder = await Order.findOneAndUpdate(
        {
          _id: orderId,
          stockReservationStatus: 'reserved',
          stockReservedUntil: { $lte: now },
          paymentStatus: 'pending',
          isPaid: false,
        },
        {
          $set: {
            stockReservationStatus: 'released',
            stockReservedUntil: null,
            paymentStatus: 'failed',
            orderStatus: 'cancelled',
            cancelledAt: now,
            cancelReason: 'Payment window expired',
          },
          $push: { statusHistory: { status: 'cancelled', changedAt: now } },
        },
        { new: true, session }
      ).select('+orderItems.costPrice');

      if (releasedOrder) {
        await restoreStock(releasedOrder.orderItems, session);
        await postOrderCancellation(releasedOrder, session);
      }
    });
  } finally {
    await session.endSession();
  }

  return releasedOrder;
};

export const expireUnpaidOrderReservations = async () => {
  const now = new Date();
  const expiredOrders = await Order.find({
    stockReservationStatus: 'reserved',
    stockReservedUntil: { $lte: now },
    paymentStatus: 'pending',
    isPaid: false,
  })
    .sort({ stockReservedUntil: 1 })
    .limit(CLEANUP_BATCH_SIZE)
    .select('_id')
    .lean();

  for (const { _id: orderId } of expiredOrders) {
    try {
      const order = await releaseExpiredReservation(orderId, now);
      if (order) {
        const number = order._id.toString().slice(-8).toUpperCase();
        await notifyOrderUpdate(order._id, 'order_status_changed', { orderStatus: 'pending' });
        console.info(`Released expired stock reservation for order #${number}`);
      }
    } catch (error) {
      console.error(`Failed to release stock reservation for order ${orderId}:`, error.message);
    }
  }
};

let cleanupTimer;

export const startOrderReservationCleanup = () => {
  if (cleanupTimer) return;

  const runCleanup = () => {
    expireUnpaidOrderReservations().catch((error) => {
      console.error('Failed to process expired order reservations:', error.message);
    });
  };

  runCleanup();
  cleanupTimer = setInterval(runCleanup, CLEANUP_INTERVAL_MS);
  cleanupTimer.unref();
};

export const getOrderReservationExpiry = () => new Date(Date.now() + RESERVATION_DURATION_MS);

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
      let inventoryUnavailable = false;
      if (
        order.stockReservationStatus === 'reserved' &&
        order.stockReservedUntil &&
        order.stockReservedUntil > now
      ) {
        order.stockReservationStatus = 'committed';
      } else if (order.stockReservationStatus === 'reserved') {
        await restoreStock(order.orderItems, session);
        order.stockReservationStatus = 'unavailable';
        inventoryUnavailable = true;
      } else if (order.stockReservationStatus !== 'committed') {
        order.stockReservationStatus = 'unavailable';
        inventoryUnavailable = true;
      }

      if (order.stockReservationStatus !== 'reserved') {
        order.stockReservedUntil = null;
      }
      order.isPaid = true;
      order.paidAt = now;
      order.paymentStatus = 'paid';
      order.paymentResult = paymentResult;
      order.orderStatus = inventoryUnavailable ? 'pending' : 'confirmed';
      order.cancelledAt = undefined;
      order.cancelReason = undefined;

      if (inventoryUnavailable) {
        const note = `Payment was received after the stock reservation expired. Inventory requires manual review.`;
        order.internalNotes = [order.internalNotes, note].filter(Boolean).join('\n').slice(0, 1000);
      }
      if (paymentWindowCancelled) await postOrderReinstatement(order, session);
      await postOrderReceipt(order, session, now);
      order.statusHistory.push({ status: order.orderStatus, changedAt: now });
      await order.save({ session });

      confirmedOrder = order;
    });
  } finally {
    await session.endSession();
  }

  return { order: confirmedOrder, wasAlreadyPaid };
};
