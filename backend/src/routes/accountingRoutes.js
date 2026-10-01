import express from 'express';
import {
  createAccountingAccount,
  createExpense,
  createManualJournalEntry,
  createReconciliation,
  createRefund,
  backfillHistoricalOrders,
  getAccountingBackfillStatus,
  getAccountingAccounts,
  getAccountsDashboard,
  getJournalEntries,
  getRefundableOrders,
  getReconciliations,
  getTrialBalance,
} from '../controllers/accountingController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();
router.use(protect, authorizeRoles('accounts', 'admin', 'superadmin'));

router.get('/dashboard', getAccountsDashboard);
router.get('/accounts', getAccountingAccounts);
router.post('/accounts', createAccountingAccount);
router.get('/journal', getJournalEntries);
router.post('/journal', createManualJournalEntry);
router.post('/expenses', createExpense);
router.post('/refunds', createRefund);
router.get('/refundable-orders', getRefundableOrders);
router.get('/backfill-status', getAccountingBackfillStatus);
router.post('/backfill-orders', backfillHistoricalOrders);
router.get('/trial-balance', getTrialBalance);
router.get('/reconciliations', getReconciliations);
router.post('/reconciliations', createReconciliation);

export default router;
