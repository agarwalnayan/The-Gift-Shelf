import axiosInstance from './axiosInstance.js';

export const getAccountsDashboardApi = (params) => axiosInstance.get('/accounting/dashboard', { params });
export const getAccountingAccountsApi = () => axiosInstance.get('/accounting/accounts');
export const createAccountingAccountApi = (payload) => axiosInstance.post('/accounting/accounts', payload);
export const getJournalEntriesApi = (params) => axiosInstance.get('/accounting/journal', { params });
export const createManualJournalApi = (payload) => axiosInstance.post('/accounting/journal', payload);
export const createExpenseApi = (payload) => axiosInstance.post('/accounting/expenses', payload);
export const createRefundApi = (payload) => axiosInstance.post('/accounting/refunds', payload);
export const getRefundableOrdersApi = () => axiosInstance.get('/accounting/refundable-orders');
export const getAccountingBackfillStatusApi = () => axiosInstance.get('/accounting/backfill-status');
export const backfillHistoricalOrdersApi = (cursor) => axiosInstance.post('/accounting/backfill-orders', { cursor });
export const getTrialBalanceApi = (asOf) => axiosInstance.get('/accounting/trial-balance', { params: { asOf } });
export const getReconciliationsApi = () => axiosInstance.get('/accounting/reconciliations');
export const createReconciliationApi = (payload) => axiosInstance.post('/accounting/reconciliations', payload);
