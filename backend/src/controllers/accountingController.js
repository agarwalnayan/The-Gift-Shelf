import Joi from 'joi';
import mongoose from 'mongoose';
import AccountingAccount from '../models/AccountingAccount.js';
import AccountingReconciliation from '../models/AccountingReconciliation.js';
import JournalEntry from '../models/JournalEntry.js';
import Order from '../models/Order.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { notifyOrderUpdate } from '../services/orderNotificationService.js';
import {
  createJournalEntry,
  ensureDefaultAccounts,
  getAccountBalance,
  getOrderPaymentAccount,
  moneyRound,
  postOrderCancellation,
  postOrderReceipt,
  postOrderSale,
  postRefund,
} from '../services/accountingService.js';

const dateString = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).custom((value, helpers) => {
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    return helpers.error('date.base');
  }
  return value;
});
const objectId = Joi.string().hex().length(24);
const money = Joi.number().precision(2).positive();

const localDateRange = (from, to) => {
  if (!dateString.validate(from).error && !dateString.validate(to).error) {
    const start = new Date(`${from}T00:00:00+05:30`);
    const endDate = new Date(`${to}T00:00:00Z`);
    endDate.setUTCDate(endDate.getUTCDate() + 1);
    const end = new Date(`${endDate.toISOString().slice(0, 10)}T00:00:00+05:30`);
    if (start < end) return { start, end };
  }
  throw new ApiError(400, 'Provide a valid from and to date range');
};

const aggregateEntriesByDay = async (sourceType, dateRange, amountSide) => {
  const result = await JournalEntry.aggregate([
    {
      $match: {
        status: 'posted',
        sourceType,
        entryDate: { $gte: dateRange.start, $lt: dateRange.end },
      },
    },
    { $unwind: '$lines' },
    { $match: { [`lines.${amountSide}`]: { $gt: 0 } } },
    {
      $group: {
        _id: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: '$entryDate',
            timezone: 'Asia/Kolkata',
          },
        },
        amount: { $sum: `$lines.${amountSide}` },
      },
    },
  ]);
  return result;
};

export const getAccountsDashboard = asyncHandler(async (req, res) => {
  await ensureDefaultAccounts();
  const { start, end } = localDateRange(req.query.from, req.query.to);
  const cogsAccount = await AccountingAccount.findOne({ systemCode: 'cogs' });
  const salesReturnsAccount = await AccountingAccount.findOne({ systemCode: 'sales_returns' });
  const salesAccount = await AccountingAccount.findOne({ systemCode: 'sales' });
  const [salesByDay, receipts, expenses, refunds, returnsByDay, cogsByDay] = await Promise.all([
    salesAccount
      ? JournalEntry.aggregate([
        { $match: { status: 'posted', sourceType: { $in: ['order_sale', 'order_sale_reversal'] }, entryDate: { $gte: start, $lt: end } } },
        { $unwind: '$lines' },
        { $match: { 'lines.account': salesAccount._id, $or: [{ 'lines.credit': { $gt: 0 } }, { 'lines.debit': { $gt: 0 } }] } },
        {
          $group: {
            _id: {
              date: { $dateToString: { format: '%Y-%m-%d', date: '$entryDate', timezone: 'Asia/Kolkata' } },
              sourceId: '$sourceId',
            },
            credits: { $sum: '$lines.credit' },
            debits: { $sum: '$lines.debit' },
          },
        },
        {
          $group: {
            _id: '$_id.date',
            amount: { $sum: { $subtract: ['$credits', '$debits'] } },
            orders: { $sum: { $cond: [{ $gt: [{ $subtract: ['$credits', '$debits'] }, 0] }, 1, 0] } },
          },
        },
      ])
      : Promise.resolve([]),
    aggregateEntriesByDay('payment_receipt', { start, end }, 'debit'),
    aggregateEntriesByDay('expense', { start, end }, 'debit'),
    aggregateEntriesByDay('refund', { start, end }, 'credit'),
    salesReturnsAccount
      ? JournalEntry.aggregate([
        { $match: { status: 'posted', sourceType: { $in: ['system', 'refund_recognition'] }, entryDate: { $gte: start, $lt: end } } },
        { $unwind: '$lines' },
        { $match: { 'lines.account': salesReturnsAccount._id, 'lines.debit': { $gt: 0 } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$entryDate', timezone: 'Asia/Kolkata' } },
            amount: { $sum: '$lines.debit' },
          },
        },
      ])
      : Promise.resolve([]),
    cogsAccount
      ? JournalEntry.aggregate([
        { $match: { status: 'posted', sourceType: 'system', entryDate: { $gte: start, $lt: end } } },
        { $unwind: '$lines' },
        { $match: { 'lines.account': cogsAccount._id } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$entryDate', timezone: 'Asia/Kolkata' } },
            debit: { $sum: '$lines.debit' },
            credit: { $sum: '$lines.credit' },
          },
        },
      ])
      : Promise.resolve([]),
  ]);

  const daily = new Map();
  for (const [rows, key] of [
    [salesByDay, 'sales'],
    [receipts, 'receipts'],
    [expenses, 'expenses'],
    [refunds, 'refunds'],
    [returnsByDay, 'salesReturns'],
  ]) {
    for (const row of rows) {
      const values = daily.get(row._id) || { date: row._id, sales: 0, orders: 0, receipts: 0, expenses: 0, refunds: 0, salesReturns: 0 };
      values[key] = moneyRound(row.amount || 0);
      if (key === 'sales') values.orders = row.orders;
      daily.set(row._id, values);
    }
  }
  for (const row of cogsByDay) {
    const values = daily.get(row._id) || { date: row._id, sales: 0, orders: 0, receipts: 0, expenses: 0, refunds: 0, salesReturns: 0, cogs: 0 };
    values.cogs = moneyRound((row.debit || 0) - (row.credit || 0));
    daily.set(row._id, values);
  }
  const days = [...daily.values()].sort((a, b) => a.date.localeCompare(b.date));
  const totals = days.reduce((sum, day) => ({
    sales: sum.sales + day.sales,
    orders: sum.orders + day.orders,
    receipts: sum.receipts + day.receipts,
    expenses: sum.expenses + day.expenses,
    refunds: sum.refunds + day.refunds,
    salesReturns: sum.salesReturns + day.salesReturns,
    cogs: sum.cogs + (day.cogs || 0),
  }), { sales: 0, orders: 0, receipts: 0, expenses: 0, refunds: 0, salesReturns: 0, cogs: 0 });

  res.status(200).json(new ApiResponse(200, {
    from: req.query.from,
    to: req.query.to,
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    totals: {
      ...totals,
      netCashMovement: moneyRound(totals.receipts - totals.expenses - totals.refunds),
      netSales: moneyRound(totals.sales - totals.salesReturns),
      grossProfit: moneyRound(totals.sales - totals.salesReturns - totals.cogs),
      netIncome: moneyRound(totals.sales - totals.salesReturns - totals.cogs - totals.expenses),
    },
    daily: days,
  }, 'Accounts dashboard fetched'));
});

export const getAccountingAccounts = asyncHandler(async (req, res) => {
  const accounts = await ensureDefaultAccounts();
  res.status(200).json(new ApiResponse(200, { accounts }, 'Accounts fetched'));
});

export const createAccountingAccount = asyncHandler(async (req, res) => {
  const schema = Joi.object({
    code: Joi.string().trim().pattern(/^\d{3,10}$/).required(),
    name: Joi.string().trim().min(2).max(100).required(),
    type: Joi.string().valid('asset', 'liability', 'equity', 'revenue', 'expense').required(),
  }).unknown(false);
  const { error, value } = schema.validate(req.body);
  if (error) throw new ApiError(400, 'Invalid account details', error.details.map((item) => item.message));
  const account = await AccountingAccount.create({ ...value, createdBy: req.user._id });
  res.status(201).json(new ApiResponse(201, { account }, 'Account created'));
});

export const getJournalEntries = asyncHandler(async (req, res) => {
  const page = Math.max(1, Math.min(Number(req.query.page) || 1, 10000));
  const limit = Math.max(1, Math.min(Number(req.query.limit) || 50, 100));
  const filter = { status: 'posted' };
  if (req.query.from || req.query.to) {
    const { start, end } = localDateRange(req.query.from, req.query.to);
    filter.entryDate = { $gte: start, $lt: end };
  }
  const [entries, total] = await Promise.all([
    JournalEntry.find(filter)
      .populate('lines.account', 'code name type')
      .populate('createdBy', 'name email')
      .sort({ entryDate: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    JournalEntry.countDocuments(filter),
  ]);
  res.status(200).json(new ApiResponse(200, { entries, total, page, totalPages: Math.ceil(total / limit) }, 'Journal entries fetched'));
});

export const createManualJournalEntry = asyncHandler(async (req, res) => {
  const schema = Joi.object({
    entryDate: dateString.required(),
    description: Joi.string().trim().min(3).max(250).required(),
    lines: Joi.array().min(2).items(Joi.object({
      account: objectId.required(),
      debit: Joi.number().min(0).precision(2).default(0),
      credit: Joi.number().min(0).precision(2).default(0),
    }).unknown(false)).required(),
  }).unknown(false);
  const { error, value } = schema.validate(req.body);
  if (error) throw new ApiError(400, 'Invalid journal entry', error.details.map((item) => item.message));
  const debitCents = value.lines.reduce((sum, line) => sum + Math.round((line.debit || 0) * 100), 0);
  const creditCents = value.lines.reduce((sum, line) => sum + Math.round((line.credit || 0) * 100), 0);
  if (
    debitCents <= 0 ||
    debitCents !== creditCents ||
    value.lines.some((line) => (line.debit > 0) === (line.credit > 0))
  ) {
    throw new ApiError(400, 'Every journal line must be a debit or credit, and total debits must equal credits');
  }
  const accountIds = [...new Set(value.lines.map((line) => line.account))];
  const activeAccounts = await AccountingAccount.countDocuments({ _id: { $in: accountIds }, isActive: true });
  if (activeAccounts !== accountIds.length) throw new ApiError(400, 'One or more accounts are unavailable');

  const session = await mongoose.startSession();
  let entry;
  try {
    await session.withTransaction(async () => {
      entry = await createJournalEntry({
        entryDate: new Date(`${value.entryDate}T00:00:00+05:30`),
        description: value.description,
        sourceType: 'manual',
        lines: value.lines,
        createdBy: req.user._id,
        session,
      });
    });
  } finally {
    await session.endSession();
  }
  res.status(201).json(new ApiResponse(201, { entry }, 'Journal entry posted'));
});

export const createExpense = asyncHandler(async (req, res) => {
  const schema = Joi.object({
    entryDate: dateString.required(),
    description: Joi.string().trim().min(2).max(250).required(),
    amount: money.required(),
    expenseAccount: objectId.required(),
    paymentAccount: objectId.required(),
    reference: Joi.string().trim().max(100).allow('').default(''),
  }).unknown(false);
  const { error, value } = schema.validate(req.body);
  if (error) throw new ApiError(400, 'Invalid expense details', error.details.map((item) => item.message));
  const accounts = await AccountingAccount.find({
    _id: { $in: [value.expenseAccount, value.paymentAccount] },
    isActive: true,
  });
  const expenseAccount = accounts.find((account) => account._id.toString() === value.expenseAccount);
  const paymentAccount = accounts.find((account) => account._id.toString() === value.paymentAccount);
  if (accounts.length !== 2 || expenseAccount.type !== 'expense' || paymentAccount.type !== 'asset') {
    throw new ApiError(400, 'Choose an expense category and an active cash/bank asset account');
  }
  const session = await mongoose.startSession();
  let entry;
  try {
    await session.withTransaction(async () => {
      const sourceKey = expenseAccount.systemCode === 'meta_ads'
        ? `meta-ads:${value.entryDate}`
        : undefined;
      if (sourceKey && await JournalEntry.exists({ sourceKey }).session(session)) {
        throw new ApiError(409, 'Meta ad spend has already been recorded for this date');
      }
      entry = await createJournalEntry({
        entryDate: new Date(`${value.entryDate}T00:00:00+05:30`),
        description: value.description,
        sourceType: 'expense',
        sourceId: value.reference,
        sourceKey,
        lines: [
          { account: expenseAccount._id, debit: value.amount },
          { account: paymentAccount._id, credit: value.amount },
        ],
        createdBy: req.user._id,
        session,
      });
    });
  } finally {
    await session.endSession();
  }
  res.status(201).json(new ApiResponse(201, { entry }, 'Expense recorded'));
});

export const createRefund = asyncHandler(async (req, res) => {
  const schema = Joi.object({
    orderId: objectId.required(),
    entryDate: dateString.required(),
    amount: money.required(),
    paymentAccount: objectId.required(),
    description: Joi.string().trim().max(250).allow('').default(''),
  }).unknown(false);
  const { error, value } = schema.validate(req.body);
  if (error) throw new ApiError(400, 'Invalid refund details', error.details.map((item) => item.message));
  const session = await mongoose.startSession();
  let fullyRefundedOrderId;
  let previousPaymentStatus;
  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(value.orderId).session(session);
      if (!order || !order.isPaid) throw new ApiError(400, 'Refunds can only be recorded for paid orders');
      previousPaymentStatus = order.paymentStatus;
      const account = await AccountingAccount.findOne({
        _id: value.paymentAccount,
        type: 'asset',
        isActive: true,
      }).session(session);
      if (!account) throw new ApiError(400, 'Choose an active cash/bank account');
      const priorRefunds = await JournalEntry.aggregate([
        { $match: { sourceId: order._id.toString(), sourceType: 'refund', status: 'posted' } },
        { $unwind: '$lines' },
        { $match: { 'lines.credit': { $gt: 0 } } },
        { $group: { _id: null, total: { $sum: '$lines.credit' } } },
      ]).session(session);
      const alreadyRefunded = priorRefunds[0]?.total || 0;
      const refundedToDate = Math.max(alreadyRefunded, order.refundedAmount || 0);
      if (moneyRound(refundedToDate + value.amount) > moneyRound(order.totalPrice)) {
        throw new ApiError(400, 'Refund amount exceeds the remaining refundable order balance');
      }

      await postRefund({
        order,
        amount: value.amount,
        paymentAccount: account._id,
        entryDate: new Date(`${value.entryDate}T00:00:00+05:30`),
        description: value.description || undefined,
        createdBy: req.user._id,
        session,
      });
      order.refundedAmount = moneyRound(refundedToDate + value.amount);
      if (moneyRound(order.refundedAmount) === moneyRound(order.totalPrice)) {
        order.paymentStatus = 'refunded';
        order.isPaid = false;
        fullyRefundedOrderId = order._id;
      }
      await order.save({ session });
    });
  } finally {
    await session.endSession();
  }
  const emailSent = fullyRefundedOrderId
    ? await notifyOrderUpdate(fullyRefundedOrderId, 'payment_status_changed', { paymentStatus: previousPaymentStatus })
    : null;
  res.status(201).json(new ApiResponse(
    201,
    { emailSent },
    emailSent === false ? 'Refund recorded, but the customer notification could not be sent' : 'Refund recorded'
  ));
});

export const getRefundableOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ isPaid: true })
    .sort({ paidAt: -1, createdAt: -1 })
    .limit(100)
    .select('_id totalPrice refundedAmount paidAt createdAt shippingAddress paymentMethod')
    .lean();
  const orderIds = orders.map((order) => order._id.toString());
  const refundEntries = orderIds.length
    ? await JournalEntry.aggregate([
      { $match: { sourceType: 'refund', sourceId: { $in: orderIds }, status: 'posted' } },
      { $unwind: '$lines' },
      { $group: { _id: '$sourceId', refunded: { $sum: '$lines.credit' } } },
    ])
    : [];
  const refundedByOrder = new Map(refundEntries.map((entry) => [entry._id, entry.refunded]));
  const refundableOrders = orders.map((order) => ({
    ...order,
    refunded: moneyRound(Math.max(refundedByOrder.get(order._id.toString()) || 0, order.refundedAmount || 0)),
    refundableBalance: moneyRound(order.totalPrice - Math.max(refundedByOrder.get(order._id.toString()) || 0, order.refundedAmount || 0)),
  })).filter((order) => order.refundableBalance > 0);
  res.status(200).json(new ApiResponse(200, { orders: refundableOrders }, 'Refundable orders fetched'));
});

export const getAccountingBackfillStatus = asyncHandler(async (req, res) => {
  const [totalOrders, postedSalesSourceIds] = await Promise.all([
    Order.countDocuments({ totalPrice: { $gt: 0 } }),
    JournalEntry.distinct('sourceId', { sourceType: 'order_sale', status: 'posted' }),
  ]);
  const postedSales = postedSalesSourceIds.length;
  res.status(200).json(new ApiResponse(200, {
    totalOrders,
    postedSales,
    remaining: Math.max(totalOrders - postedSales, 0),
    complete: postedSales >= totalOrders,
  }, 'Historical order journal status fetched'));
});

export const backfillHistoricalOrders = asyncHandler(async (req, res) => {
  const cursorSchema = Joi.object({ cursor: objectId.allow(null, '').default(null) }).unknown(false);
  const { error, value } = cursorSchema.validate(req.body || {});
  if (error) throw new ApiError(400, 'Invalid backfill cursor');
  const filter = value.cursor ? { _id: { $gt: value.cursor } } : {};
  const orders = await Order.find(filter)
    .sort({ _id: 1 })
    .limit(100)
    .select('+orderItems.costPrice')
    .lean();
  if (!orders.length) {
    return res.status(200).json(new ApiResponse(200, {
      processed: 0,
      nextCursor: value.cursor,
      done: true,
    }, 'Historical orders are already journaled'));
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      for (const order of orders) {
        await postOrderSale(order, session);
        if (order.isPaid || order.paidAt || order.paymentStatus === 'refunded') {
          await postOrderReceipt(order, session, order.paidAt || order.updatedAt || order.createdAt);
        }
        if (order.orderStatus === 'cancelled') {
          await postOrderCancellation(order, session);
        }
        if (order.paymentStatus === 'refunded' && order.totalPrice > 0) {
          const paymentAccount = await getOrderPaymentAccount(order.paymentMethod, session);
          await postRefund({
            order,
            amount: order.totalPrice,
            paymentAccount: paymentAccount._id,
            entryDate: order.updatedAt || order.createdAt,
            refundKey: `legacy-${order._id}`,
            session,
          });
          await Order.updateOne(
            { _id: order._id, refundedAmount: { $lt: order.totalPrice } },
            { $set: { refundedAmount: order.totalPrice } },
            { session }
          );
        }
      }
    });
  } finally {
    await session.endSession();
  }
  res.status(200).json(new ApiResponse(200, {
    processed: orders.length,
    nextCursor: orders[orders.length - 1]._id,
    done: orders.length < 100,
  }, 'Historical order journal batch posted'));
});

export const getTrialBalance = asyncHandler(async (req, res) => {
  await ensureDefaultAccounts();
  const asOf = req.query.asOf || new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  if (dateString.validate(asOf).error) throw new ApiError(400, 'Provide a valid as-of date');
  const cutoff = new Date(`${asOf}T23:59:59.999+05:30`);
  const balances = await JournalEntry.aggregate([
    { $match: { status: 'posted', entryDate: { $lte: cutoff } } },
    { $unwind: '$lines' },
    { $group: { _id: '$lines.account', debits: { $sum: '$lines.debit' }, credits: { $sum: '$lines.credit' } } },
  ]);
  const balanceByAccount = new Map(balances.map((item) => [item._id.toString(), item]));
  const accounts = await AccountingAccount.find({ isActive: true }).sort({ code: 1 }).lean();
  const rows = accounts.map((account) => {
    const balance = balanceByAccount.get(account._id.toString()) || { debits: 0, credits: 0 };
    const net = moneyRound(balance.debits - balance.credits);
    return {
      ...account,
      debit: net > 0 ? net : 0,
      credit: net < 0 ? Math.abs(net) : 0,
    };
  });
  const totals = rows.reduce((sum, row) => ({
    debit: moneyRound(sum.debit + row.debit),
    credit: moneyRound(sum.credit + row.credit),
  }), { debit: 0, credit: 0 });
  res.status(200).json(new ApiResponse(200, { asOf, rows, totals, isBalanced: totals.debit === totals.credit }, 'Trial balance fetched'));
});

export const createReconciliation = asyncHandler(async (req, res) => {
  const schema = Joi.object({
    accountId: objectId.required(),
    statementDate: dateString.required(),
    statementBalance: Joi.number().precision(2).min(0).required(),
    notes: Joi.string().trim().max(500).allow('').default(''),
  }).unknown(false);
  const { error, value } = schema.validate(req.body);
  if (error) throw new ApiError(400, 'Invalid reconciliation details', error.details.map((item) => item.message));
  const account = await AccountingAccount.findOne({ _id: value.accountId, type: 'asset', isActive: true });
  if (!account) throw new ApiError(400, 'Choose an active asset account to reconcile');
  const asOf = new Date(`${value.statementDate}T23:59:59.999+05:30`);
  const ledgerBalance = await getAccountBalance(account._id, asOf);
  const difference = moneyRound(value.statementBalance - ledgerBalance);
  const reconciliation = await AccountingReconciliation.create({
    account: account._id,
    statementDate: asOf,
    statementBalance: value.statementBalance,
    ledgerBalance,
    difference,
    status: difference === 0 ? 'reconciled' : 'needs_review',
    notes: value.notes,
    createdBy: req.user._id,
  });
  res.status(201).json(new ApiResponse(201, { reconciliation }, difference === 0 ? 'Account reconciled' : 'Reconciliation saved with a variance'));
});

export const getReconciliations = asyncHandler(async (req, res) => {
  const reconciliations = await AccountingReconciliation.find()
    .populate('account', 'code name type')
    .populate('createdBy', 'name email')
    .sort({ statementDate: -1 })
    .limit(100)
    .lean();
  res.status(200).json(new ApiResponse(200, { reconciliations }, 'Reconciliations fetched'));
});
