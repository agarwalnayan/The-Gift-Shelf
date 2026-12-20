import mongoose from 'mongoose';
import AccountingAccount from '../models/AccountingAccount.js';
import JournalEntry from '../models/JournalEntry.js';

const DEFAULT_ACCOUNTS = [
  ['1000', 'Cash on hand', 'asset', 'cash'],
  ['1010', 'Bank account', 'asset', 'bank'],
  ['1020', 'Razorpay clearing', 'asset', 'razorpay'],
  ['1100', 'Accounts receivable', 'asset', 'receivable'],
  ['1200', 'Inventory', 'asset', 'inventory'],
  ['2000', 'Accounts payable', 'liability', 'payable'],
  ['2100', 'Customer refunds payable', 'liability', 'refund_payable'],
  ['3000', 'Opening balance equity', 'equity', 'opening_equity'],
  ['4000', 'Product and shipping sales', 'revenue', 'sales'],
  ['4100', 'Sales returns and discounts', 'revenue', 'sales_returns'],
  ['5000', 'Cost of goods sold', 'expense', 'cogs'],
  ['6000', 'Operating expenses', 'expense', 'operating_expenses'],
  ['6100', 'Meta advertising', 'expense', 'meta_ads'],
];

const roundMoney = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

export const ensureDefaultAccounts = async (session) => {
  const options = session ? { session } : {};
  const codes = DEFAULT_ACCOUNTS.map(([code]) => code);
  const existing = await AccountingAccount.find({ code: { $in: codes } }, 'code', options).lean();
  const existingCodes = new Set(existing.map((account) => account.code));
  const missing = DEFAULT_ACCOUNTS.filter(([code]) => !existingCodes.has(code));
  if (missing.length) {
    await AccountingAccount.bulkWrite(
      missing.map(([code, name, type, systemCode]) => ({
        updateOne: {
          filter: { code },
          update: { $setOnInsert: { code, name, type, systemCode, isActive: true } },
          upsert: true,
        },
      })),
      options
    );
  }
  return AccountingAccount.find({ isActive: true }, null, options).sort({ code: 1 });
};

const getAccountBySystemCode = async (systemCode, session) => {
  const query = AccountingAccount.findOne({ systemCode, isActive: true });
  if (session) query.session(session);
  const account = await query;
  if (!account) throw new Error(`Required accounting account "${systemCode}" is missing`);
  return account;
};

const hasJournalSource = async (sourceKey, session) => {
  const query = JournalEntry.exists({ sourceKey });
  if (session) query.session(session);
  return Boolean(await query);
};

export const createJournalEntry = async ({
  entryDate,
  description,
  sourceType,
  sourceId = '',
  sourceKey,
  lines,
  createdBy,
  session,
}) => {
  const normalizedLines = lines
    .map((line) => ({
      ...line,
      debit: roundMoney(line.debit || 0),
      credit: roundMoney(line.credit || 0),
    }))
    .filter((line) => line.debit > 0 || line.credit > 0);

  const debits = normalizedLines.reduce((sum, line) => sum + Math.round(line.debit * 100), 0);
  const credits = normalizedLines.reduce((sum, line) => sum + Math.round(line.credit * 100), 0);
  if (normalizedLines.length < 2 || debits !== credits) {
    throw new Error('Journal entry is not balanced');
  }

  const [entry] = await JournalEntry.create([{
    entryDate,
    description,
    sourceType,
    sourceId,
    sourceKey,
    lines: normalizedLines,
    createdBy,
  }], session ? { session } : {});
  return entry;
};

export const postOrderSale = async (order, session) => {
  await ensureDefaultAccounts(session);
  const saleKey = `order-sale:${order._id}`;
  const amount = roundMoney(order.totalPrice);

  if (amount > 0 && !(await hasJournalSource(saleKey, session))) {
    const receivable = await getAccountBySystemCode('receivable', session);
    const sales = await getAccountBySystemCode('sales', session);
    await createJournalEntry({
      entryDate: order.createdAt || new Date(),
      description: `Sale for order #${order._id.toString().slice(-8).toUpperCase()}`,
      sourceType: 'order_sale',
      sourceId: order._id.toString(),
      sourceKey: saleKey,
      lines: [
        { account: receivable._id, debit: amount },
        { account: sales._id, credit: amount },
      ],
      session,
    });
  }

  const cost = roundMoney(order.orderItems.reduce(
    (sum, item) => sum + (Number(item.costPrice) || 0) * item.quantity,
    0
  ));
  const cogsKey = `order-cogs:${order._id}`;
  if (cost > 0 && !(await hasJournalSource(cogsKey, session))) {
    const cogs = await getAccountBySystemCode('cogs', session);
    const inventory = await getAccountBySystemCode('inventory', session);
    await createJournalEntry({
      entryDate: order.createdAt || new Date(),
      description: `Cost of goods for order #${order._id.toString().slice(-8).toUpperCase()}`,
      sourceType: 'system',
      sourceId: order._id.toString(),
      sourceKey: cogsKey,
      lines: [
        { account: cogs._id, debit: cost },
        { account: inventory._id, credit: cost },
      ],
      session,
    });
  }
};

export const postOrderReceipt = async (order, session, receiptDate = new Date()) => {
  await ensureDefaultAccounts(session);
  const sourceKey = `order-payment:${order._id}`;
  if (await hasJournalSource(sourceKey, session)) return;
  const accountCode = order.paymentMethod === 'razorpay'
    ? 'razorpay'
    : ['gpay', 'whatsapp'].includes(order.paymentMethod)
      ? 'bank'
      : 'cash';
  const cashAccount = await getAccountBySystemCode(accountCode, session);
  const receivable = await getAccountBySystemCode('receivable', session);
  const amount = roundMoney(order.totalPrice);
  if (amount <= 0) return;

  await createJournalEntry({
    entryDate: receiptDate,
    description: `Payment received for order #${order._id.toString().slice(-8).toUpperCase()}`,
    sourceType: 'payment_receipt',
    sourceId: order._id.toString(),
    sourceKey,
    lines: [
      { account: cashAccount._id, debit: amount },
      { account: receivable._id, credit: amount },
    ],
    session,
  });
};

export const getOrderPaymentAccount = async (paymentMethod, session) => {
  const systemCode = paymentMethod === 'razorpay'
    ? 'razorpay'
    : ['gpay', 'whatsapp'].includes(paymentMethod)
      ? 'bank'
      : 'cash';
  return getAccountBySystemCode(systemCode, session);
};

export const postOrderCancellation = async (order, session) => {
  await ensureDefaultAccounts(session);
  const cancellationKey = `order-cancel:${order._id}`;
  if (await hasJournalSource(cancellationKey, session)) return;
  const returns = await getAccountBySystemCode('sales_returns', session);
  const hadCollectedPayment = order.isPaid || order.paymentStatus === 'paid' ||
    order.paymentStatus === 'refunded' || Boolean(order.paidAt);
  const receivableOrRefund = hadCollectedPayment
    ? await getAccountBySystemCode('refund_payable', session)
    : await getAccountBySystemCode('receivable', session);
  const amount = roundMoney(order.totalPrice);
  if (amount > 0) {
    await createJournalEntry({
      entryDate: new Date(),
      description: `Cancellation reversal for order #${order._id.toString().slice(-8).toUpperCase()}`,
      sourceType: 'system',
      sourceId: order._id.toString(),
      sourceKey: cancellationKey,
      lines: [
        { account: returns._id, debit: amount },
        { account: receivableOrRefund._id, credit: amount },
      ],
      session,
    });
  }
  const cost = roundMoney(order.orderItems.reduce(
    (sum, item) => sum + (Number(item.costPrice) || 0) * item.quantity,
    0
  ));
  const costReversalKey = `order-cancel-cogs:${order._id}`;
  if (cost > 0 && !(await hasJournalSource(costReversalKey, session))) {
    const cogs = await getAccountBySystemCode('cogs', session);
    const inventory = await getAccountBySystemCode('inventory', session);
    await createJournalEntry({
      entryDate: new Date(),
      description: `Cost reversal for cancelled order #${order._id.toString().slice(-8).toUpperCase()}`,
      sourceType: 'system',
      sourceId: order._id.toString(),
      sourceKey: costReversalKey,
      lines: [
        { account: inventory._id, debit: cost },
        { account: cogs._id, credit: cost },
      ],
      session,
    });
  }
};

export const postOrderReinstatement = async (order, session) => {
  await ensureDefaultAccounts(session);
  const salesReturns = await getAccountBySystemCode('sales_returns', session);
  const receivable = await getAccountBySystemCode('receivable', session);
  const saleAmount = roundMoney(order.totalPrice);
  const saleKey = `order-late-payment:${order._id}`;
  if (saleAmount > 0 && !(await hasJournalSource(saleKey, session))) {
    await createJournalEntry({
      entryDate: new Date(),
      description: `Late-payment reinstatement for order #${order._id.toString().slice(-8).toUpperCase()}`,
      sourceType: 'system',
      sourceId: order._id.toString(),
      sourceKey: saleKey,
      lines: [
        { account: receivable._id, debit: saleAmount },
        { account: salesReturns._id, credit: saleAmount },
      ],
      session,
    });
  }

  const cost = roundMoney(order.orderItems.reduce(
    (sum, item) => sum + (Number(item.costPrice) || 0) * item.quantity,
    0
  ));
  const costKey = `order-late-payment-cogs:${order._id}`;
  if (cost > 0 && !(await hasJournalSource(costKey, session))) {
    const cogs = await getAccountBySystemCode('cogs', session);
    const inventory = await getAccountBySystemCode('inventory', session);
    await createJournalEntry({
      entryDate: new Date(),
      description: `Cost reinstatement for late-paid order #${order._id.toString().slice(-8).toUpperCase()}`,
      sourceType: 'system',
      sourceId: order._id.toString(),
      sourceKey: costKey,
      lines: [
        { account: cogs._id, debit: cost },
        { account: inventory._id, credit: cost },
      ],
      session,
    });
  }
};

export const postRefund = async ({
  order,
  amount,
  paymentAccount,
  entryDate,
  description,
  refundKey = new mongoose.Types.ObjectId().toString(),
  createdBy,
  session,
}) => {
  await ensureDefaultAccounts(session);
  const refundPayable = await getAccountBySystemCode('refund_payable', session);
  const recognitionKey = `refund-recognition:${refundKey}`;
  if (order.orderStatus !== 'cancelled' && !(await hasJournalSource(recognitionKey, session))) {
    const returns = await getAccountBySystemCode('sales_returns', session);
    await createJournalEntry({
      entryDate,
      description: description || `Refund recognized for order #${order._id.toString().slice(-8).toUpperCase()}`,
      sourceType: 'refund_recognition',
      sourceId: order._id.toString(),
      sourceKey: recognitionKey,
      lines: [
        { account: returns._id, debit: amount },
        { account: refundPayable._id, credit: amount },
      ],
      createdBy,
      session,
    });
  }
  const disbursementKey = `refund-disbursement:${refundKey}`;
  if (await hasJournalSource(disbursementKey, session)) return;
  await createJournalEntry({
    entryDate,
    description: description || `Refund for order #${order._id.toString().slice(-8).toUpperCase()}`,
    sourceType: 'refund',
    sourceId: order._id.toString(),
    sourceKey: disbursementKey,
    lines: [
      { account: refundPayable._id, debit: amount },
      { account: paymentAccount, credit: amount },
    ],
    createdBy,
    session,
  });
};

export const getAccountBalance = async (accountId, asOf, session) => {
  const aggregate = JournalEntry.aggregate([
    { $match: { status: 'posted', entryDate: { $lte: asOf } } },
    { $unwind: '$lines' },
    { $match: { 'lines.account': accountId } },
    {
      $group: {
        _id: null,
        debit: { $sum: '$lines.debit' },
        credit: { $sum: '$lines.credit' },
      },
    },
  ]);
  if (session) aggregate.session(session);
  const [result] = await aggregate;
  return roundMoney((result?.debit || 0) - (result?.credit || 0));
};

export const moneyRound = roundMoney;
