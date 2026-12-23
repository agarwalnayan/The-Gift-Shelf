import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import Loader from '../components/common/Loader.jsx';
import {
  createAccountingAccountApi,
  backfillHistoricalOrdersApi,
  createExpenseApi,
  createManualJournalApi,
  createReconciliationApi,
  createRefundApi,
  getAccountsDashboardApi,
  getAccountingBackfillStatusApi,
  getAccountingAccountsApi,
  getJournalEntriesApi,
  getReconciliationsApi,
  getRefundableOrdersApi,
  getTrialBalanceApi,
} from '../api/accountingApi.js';

const indiaDate = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const part = (type) => parts.find((item) => item.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
};

const currentRange = (period) => {
  const today = indiaDate();
  const [year, month, day] = today.split('-').map(Number);
  const end = new Date(Date.UTC(year, month - 1, day));
  let start = new Date(end);
  if (period === 'week') {
    const mondayOffset = (end.getUTCDay() + 6) % 7;
    start.setUTCDate(start.getUTCDate() - mondayOffset);
  } else if (period === 'month') {
    start = new Date(Date.UTC(year, month - 1, 1));
  } else if (period === 'year') {
    start = new Date(Date.UTC(year, 0, 1));
  }
  const toISODate = (value) => value.toISOString().slice(0, 10);
  return { from: toISODate(start), to: toISODate(end) };
};

const today = indiaDate();
const money = (amount = 0) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(amount) || 0);
const dateLabel = (value) => {
  if (!value) return '—';
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00+05:30` : value;
  return new Date(normalized).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' });
};
const inputClass = 'input-field';
const sectionTitles = {
  accounts: 'Chart of accounts',
  expenses: 'Expenses',
  journal: 'Journal & refunds',
  reconciliation: 'Account reconciliation',
  'trial-balance': 'Trial balance',
};

const Field = ({ label, children }) => (
  <label className="block space-y-1.5 text-sm font-medium text-ink/80">
    <span>{label}</span>
    {children}
  </label>
);

const Stat = ({ label, value, detail }) => (
  <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm sm:p-5">
    <p className="text-sm text-ink/55">{label}</p>
    <p className="mt-2 text-xl font-semibold tracking-tight text-ink sm:text-2xl">{money(value)}</p>
    {detail && <p className="mt-1 text-xs text-ink/45">{detail}</p>}
  </div>
);

const AccountsPage = () => {
  const { section: rawSection = 'overview' } = useParams();
  const section = rawSection === 'chart' ? 'accounts' : rawSection;
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [savingAction, setSavingAction] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [entries, setEntries] = useState([]);
  const [refundableOrders, setRefundableOrders] = useState([]);
  const [trialBalance, setTrialBalance] = useState(null);
  const [reconciliations, setReconciliations] = useState([]);
  const [backfillStatus, setBackfillStatus] = useState(null);
  const [isBackfilling, setIsBackfilling] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState('month');
  const [range, setRange] = useState(() => currentRange('month'));
  const [asOf, setAsOf] = useState(today);
  const [expenseForm, setExpenseForm] = useState({
    entryDate: today, description: '', amount: '', expenseAccount: '', paymentAccount: '', reference: '',
  });
  const [metaAdsForm, setMetaAdsForm] = useState({
    entryDate: today, amount: '', paymentAccount: '', reference: '',
  });
  const [accountForm, setAccountForm] = useState({ code: '', name: '', type: 'expense' });
  const [journalForm, setJournalForm] = useState({
    entryDate: today,
    description: '',
    lines: [{ account: '', debit: '', credit: '' }, { account: '', debit: '', credit: '' }],
  });
  const [refundForm, setRefundForm] = useState({
    orderId: '', entryDate: today, amount: '', paymentAccount: '',
  });
  const [reconcileForm, setReconcileForm] = useState({
    accountId: '', statementDate: today, statementBalance: '', notes: '',
  });

  const refreshAccounts = useCallback(async () => {
    const { data } = await getAccountingAccountsApi();
    setAccounts(data.data.accounts || []);
  }, []);

  useEffect(() => {
    if (section === 'accounts') return;
    refreshAccounts().catch((error) => {
      toast.error(error.response?.data?.message || 'Could not load the chart of accounts');
    });
  }, [refreshAccounts, section]);

  useEffect(() => {
    if (!['accounts', 'overview'].includes(section)) return;
    let active = true;
    getAccountingBackfillStatusApi()
      .then(({ data }) => active && setBackfillStatus(data.data))
      .catch((error) => toast.error(error.response?.data?.message || 'Could not check historical order setup'));
    return () => { active = false; };
  }, [section]);

  useEffect(() => {
    if (section !== 'accounts') return;
    let active = true;
    setIsLoading(true);
    refreshAccounts()
      .catch((error) => toast.error(error.response?.data?.message || 'Could not load the chart of accounts'))
      .finally(() => active && setIsLoading(false));
    return () => { active = false; };
  }, [refreshAccounts, section]);

  useEffect(() => {
    if (section !== 'overview') return;
    let active = true;
    setIsLoading(true);
    getAccountsDashboardApi(range)
      .then(({ data }) => {
        if (active) setDashboard(data.data);
      })
      .catch((error) => toast.error(error.response?.data?.message || 'Could not load accounts summary'))
      .finally(() => active && setIsLoading(false));
    return () => { active = false; };
  }, [range, section]);

  const refreshEntries = useCallback(async () => {
    const { data } = await getJournalEntriesApi({ page: 1, limit: 50 });
    setEntries(data.data.entries || []);
  }, []);

  useEffect(() => {
    if (section !== 'journal' && section !== 'expenses') return;
    let active = true;
    setIsLoading(true);
    Promise.all([
      getJournalEntriesApi({ page: 1, limit: 50 }),
      section === 'journal' ? getRefundableOrdersApi() : Promise.resolve(null),
    ])
      .then(([journalResponse, ordersResponse]) => {
        if (!active) return;
        setEntries(journalResponse.data.data.entries || []);
        if (ordersResponse) setRefundableOrders(ordersResponse.data.data.orders || []);
      })
      .catch((error) => toast.error(error.response?.data?.message || 'Could not load accounting records'))
      .finally(() => active && setIsLoading(false));
    return () => { active = false; };
  }, [section]);

  useEffect(() => {
    if (section !== 'trial-balance') return;
    let active = true;
    setIsLoading(true);
    getTrialBalanceApi(asOf)
      .then(({ data }) => active && setTrialBalance(data.data))
      .catch((error) => toast.error(error.response?.data?.message || 'Could not load trial balance'))
      .finally(() => active && setIsLoading(false));
    return () => { active = false; };
  }, [asOf, section]);

  useEffect(() => {
    if (section !== 'reconciliation') return;
    let active = true;
    setIsLoading(true);
    getReconciliationsApi()
      .then(({ data }) => active && setReconciliations(data.data.reconciliations || []))
      .catch((error) => toast.error(error.response?.data?.message || 'Could not load reconciliations'))
      .finally(() => active && setIsLoading(false));
    return () => { active = false; };
  }, [section]);

  const assetAccounts = useMemo(() => accounts.filter((account) => account.type === 'asset' && account.isActive), [accounts]);
  const expenseAccounts = useMemo(() => accounts.filter((account) => account.type === 'expense' && account.isActive), [accounts]);
  const metaAdsAccount = useMemo(() => expenseAccounts.find((account) => account.systemCode === 'meta_ads'), [expenseAccounts]);
  const debitTotal = journalForm.lines.reduce((total, line) => total + (Number(line.debit) || 0), 0);
  const creditTotal = journalForm.lines.reduce((total, line) => total + (Number(line.credit) || 0), 0);
  const balancedJournal = journalForm.lines.length >= 2 && debitTotal > 0 && Math.round(debitTotal * 100) === Math.round(creditTotal * 100);

  const refreshAfterMutation = async (message) => {
    try {
      await refreshEntries();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          `Saved successfully, but the list could not be refreshed. ${message}`
      );
    }
  };

  const submitExpense = async (event) => {
    event.preventDefault();
    if (savingAction) return;
    setSavingAction('expense');
    try {
      await createExpenseApi(expenseForm);
      toast.success('Expense posted to the ledger');
      setExpenseForm({ entryDate: today, description: '', amount: '', expenseAccount: '', paymentAccount: '', reference: '' });
      await refreshAfterMutation('Reload the page to see it — do not submit again.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not record expense');
    } finally {
      setSavingAction(null);
    }
  };

  const submitMetaAdsExpense = async (event) => {
    event.preventDefault();
    if (savingAction) return;
    if (!metaAdsAccount) {
      toast.error('Meta advertising expense account is not available');
      return;
    }
    setSavingAction('meta-ads');
    try {
      await createExpenseApi({
        entryDate: metaAdsForm.entryDate,
        description: 'Meta ads daily spend',
        amount: Number(metaAdsForm.amount),
        expenseAccount: metaAdsAccount._id,
        paymentAccount: metaAdsForm.paymentAccount,
        reference: metaAdsForm.reference,
      });
      toast.success('Meta ad spend recorded in expenses');
      setMetaAdsForm({ entryDate: today, amount: '', paymentAccount: '', reference: '' });
      await refreshAfterMutation('Reload the page to see it — do not submit again.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not record Meta ad spend');
    } finally {
      setSavingAction(null);
    }
  };

  const submitAccount = async (event) => {
    event.preventDefault();
    if (savingAction) return;
    setSavingAction('account');
    try {
      await createAccountingAccountApi(accountForm);
      toast.success('Account added');
      setAccountForm({ code: '', name: '', type: 'expense' });
      try {
        await refreshAccounts();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Account added, but the list could not be refreshed.');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not add account');
    } finally {
      setSavingAction(null);
    }
  };

  const submitJournal = async (event) => {
    event.preventDefault();
    if (savingAction) return;
    if (!balancedJournal) {
      toast.error('Journal entry must balance before posting');
      return;
    }
    setSavingAction('journal');
    try {
      await createManualJournalApi({
        ...journalForm,
        lines: journalForm.lines.map((line) => ({
          account: line.account,
          debit: Number(line.debit) || 0,
          credit: Number(line.credit) || 0,
        })),
      });
      toast.success('Balanced journal entry posted');
      setJournalForm({
        entryDate: today,
        description: '',
        lines: [{ account: '', debit: '', credit: '' }, { account: '', debit: '', credit: '' }],
      });
      await refreshAfterMutation('Reload the page to see it — do not submit again.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not post journal entry');
    } finally {
      setSavingAction(null);
    }
  };

  const submitRefund = async (event) => {
    event.preventDefault();
    if (savingAction) return;
    setSavingAction('refund');
    try {
      await createRefundApi(refundForm);
      toast.success('Refund recorded and balanced in the ledger');
      setRefundForm({ orderId: '', entryDate: today, amount: '', paymentAccount: '' });
      try {
        const [{ data: journalResponse }, { data: orderResponse }] = await Promise.all([
          getJournalEntriesApi({ page: 1, limit: 50 }),
          getRefundableOrdersApi(),
        ]);
        setEntries(journalResponse.data.entries || []);
        setRefundableOrders(orderResponse.data.orders || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            'Refund posted successfully, but the list could not be refreshed. Reload before refunding again.'
        );
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not record refund');
    } finally {
      setSavingAction(null);
    }
  };

  const submitReconciliation = async (event) => {
    event.preventDefault();
    if (savingAction) return;
    setSavingAction('reconciliation');
    try {
      const { data } = await createReconciliationApi(reconcileForm);
      toast[data.data.reconciliation.status === 'reconciled' ? 'success' : 'error'](
        data.data.reconciliation.status === 'reconciled'
          ? 'Statement balance matches the ledger'
          : `Variance of ${money(data.data.reconciliation.difference)} saved for review`
      );
      setReconcileForm((current) => ({ ...current, statementBalance: '', notes: '' }));
      try {
        const { data: reconciliationResponse } = await getReconciliationsApi();
        setReconciliations(reconciliationResponse.data.reconciliations || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            'Reconciliation saved, but the list could not be refreshed.'
        );
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not reconcile account');
    } finally {
      setSavingAction(null);
    }
  };

  const backfillOrders = async () => {
    if (isBackfilling) return;
    setIsBackfilling(true);
    try {
      let cursor = null;
      let result;
      let guard = 0;
      do {
        const previousCursor = cursor;
        const { data } = await backfillHistoricalOrdersApi(cursor);
        result = data.data;
        cursor = result.nextCursor;
        try {
          const { data: statusData } = await getAccountingBackfillStatusApi();
          setBackfillStatus(statusData.data);
        } catch {
          // progress display is best-effort; the final fetch below is authoritative
        }
        guard += 1;
        if (!result.done && (cursor == null || String(cursor) === String(previousCursor) || guard > 500)) {
          throw new Error('Backfill cursor did not advance');
        }
      } while (!result.done);
      const { data } = await getAccountingBackfillStatusApi();
      setBackfillStatus(data.data);
      const { data: dashboardResponse } = await getAccountsDashboardApi(range);
      setDashboard(dashboardResponse.data);
      toast.success('Historical orders are now in the ledger');
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Historical order backfill stopped; run it again to continue safely');
    } finally {
      setIsBackfilling(false);
    }
  };

  const addJournalLine = () => setJournalForm((current) => ({
    ...current,
    lines: [...current.lines, { account: '', debit: '', credit: '' }],
  }));
  const updateJournalLine = (index, field, value) => setJournalForm((current) => ({
    ...current,
    lines: current.lines.map((line, lineIndex) => lineIndex === index ? { ...line, [field]: value } : line),
  }));

  const title = section === 'overview' ? 'Accounts overview' : sectionTitles[section] || 'Accounts';
  const entriesTable = (rows) => (
    <div className="overflow-x-auto">
      <table className="table-base min-w-[720px]">
        <thead><tr><th>Date</th><th>Description</th><th>Type</th><th>Debits</th><th>Credits</th></tr></thead>
        <tbody>
          {rows.map((entry) => (
            <tr key={entry._id}>
              <td>{dateLabel(entry.entryDate)}</td>
              <td>
                <p className="font-medium text-ink">{entry.description}</p>
                <p className="text-xs text-ink/45">{entry.sourceId ? `Ref: ${entry.sourceId.slice(-8).toUpperCase()}` : `Posted by ${entry.createdBy?.name || 'system'}`}</p>
              </td>
              <td className="capitalize">{entry.sourceType.replaceAll('_', ' ')}</td>
              <td>{money(entry.lines.reduce((sum, line) => sum + line.debit, 0))}</td>
              <td>{money(entry.lines.reduce((sum, line) => sum + line.credit, 0))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="p-8 text-center text-sm text-ink/50">No posted entries in this view.</p>}
    </div>
  );

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={section === 'overview'
          ? 'Sales by order date, cash by payment date, and a balanced view of income and expenses.'
          : 'Double-entry books for The Gift Shelf'}
      />

      {section === 'overview' && (
        <>
          <div className="card flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-sm font-medium text-ink/70">Reporting period · India time</p>
              <div className="flex flex-wrap gap-2">
                {['day', 'week', 'month', 'year'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => { setPeriod(preset); setRange(currentRange(preset)); }}
                    className={`rounded-lg px-3 py-2 text-sm font-medium capitalize ${
                      period === preset ? 'bg-primary-700 text-white' : 'bg-surface text-ink/70 hover:bg-primary-50'
                    }`}
                  >
                    {preset === 'day' ? 'Today' : `This ${preset}`}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="From"><input type="date" className={inputClass} value={range.from} onChange={(e) => { setPeriod('custom'); setRange((r) => ({ ...r, from: e.target.value })); }} /></Field>
              <Field label="To"><input type="date" className={inputClass} value={range.to} onChange={(e) => { setPeriod('custom'); setRange((r) => ({ ...r, to: e.target.value })); }} /></Field>
            </div>
          </div>
          {backfillStatus?.remaining > 0 && (
            <div className="card flex flex-col gap-4 border-amber-300 bg-amber-50 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold text-ink">Historical sales have not been imported</h2>
                <p className="mt-1 text-sm text-ink/65">
                  {backfillStatus.postedSales} of {backfillStatus.totalOrders} orders are in the ledger.
                  Import older orders to include them in reports; the import is safe to resume.
                </p>
              </div>
              {['accounts', 'admin', 'superadmin'].includes(user?.role) && (
                <Button type="button" isLoading={isBackfilling} onClick={backfillOrders}>
                  Import {backfillStatus.remaining} orders
                </Button>
              )}
            </div>
          )}
          {dashboard && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <Stat label="Booked sales" value={dashboard.totals.sales} detail={`${dashboard.totals.orders} orders · order date`} />
                <Stat label="Cash received" value={dashboard.totals.receipts} detail="From posted payment entries" />
                <Stat label="Expenses paid" value={dashboard.totals.expenses} detail="Expense category debits" />
                <Stat label="Refunds paid" value={dashboard.totals.refunds} detail="Refunds recorded from this panel" />
                <Stat label="Gross profit" value={dashboard.totals.grossProfit} detail={`Sales less refunds and recorded cost of goods (${money(dashboard.totals.cogs)})`} />
                <Stat label="Net cash movement" value={dashboard.totals.netCashMovement} detail={`Receipts less expenses and refunds · net income ${money(dashboard.totals.netIncome)}`} />
              </div>
              <section className="card overflow-hidden p-0">
                <div className="border-b border-ink/10 p-5">
                  <h2 className="font-semibold text-ink">Daily activity</h2>
                  <p className="mt-1 text-sm text-ink/55">Sales use order dates; receipts, expenses and refunds use posting dates.</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="table-base min-w-[740px]">
                    <thead><tr><th>Date</th><th>Sales</th><th>Orders</th><th>Cash in</th><th>Expenses</th><th>Returns</th><th>Refunds paid</th><th>Profit*</th></tr></thead>
                    <tbody>
                      {dashboard.daily.map((day) => (
                        <tr key={day.date}>
                          <td>{dateLabel(`${day.date}T00:00:00Z`)}</td>
                          <td className="font-medium">{money(day.sales)}</td>
                          <td>{day.orders}</td>
                          <td>{money(day.receipts)}</td>
                          <td>{money(day.expenses)}</td>
                          <td>{money(day.salesReturns)}</td>
                          <td>{money(day.refunds)}</td>
                          <td>{money(day.sales - day.salesReturns - (day.cogs || 0) - day.expenses)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {dashboard.daily.length === 0 && <p className="p-8 text-center text-sm text-ink/50">No activity for this period.</p>}
                </div>
                <p className="border-t border-ink/10 px-5 py-3 text-xs text-ink/45">
                  *Historical order items entered before cost snapshots were enabled may not include cost of goods. Review the ledger before relying on profit figures for tax or filing.
                </p>
              </section>
            </>
          )}
        </>
      )}

      {section === 'expenses' && (
        <>
          <form onSubmit={submitMetaAdsExpense} className="card space-y-4 border-primary-200 bg-primary-50/40">
            <div>
              <h2 className="font-semibold text-ink">Record Meta ads daily spend</h2>
              <p className="mt-1 text-sm text-ink/55">
                Enter one daily total for Meta ads. This records a cash-basis advertising expense for the selected payment date and account.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Payment date"><input required type="date" className={inputClass} value={metaAdsForm.entryDate} onChange={(e) => setMetaAdsForm({ ...metaAdsForm, entryDate: e.target.value })} /></Field>
              <Field label="Daily spend (₹)"><input required min="0.01" step="0.01" type="number" className={inputClass} value={metaAdsForm.amount} onChange={(e) => setMetaAdsForm({ ...metaAdsForm, amount: e.target.value })} /></Field>
              <Field label="Paid from"><select required className={inputClass} value={metaAdsForm.paymentAccount} onChange={(e) => setMetaAdsForm({ ...metaAdsForm, paymentAccount: e.target.value })}><option value="">Select cash or bank account</option>{assetAccounts.map((account) => <option key={account._id} value={account._id}>{account.code} · {account.name}</option>)}</select></Field>
              <Field label="Reference (optional)"><input maxLength="100" className={inputClass} value={metaAdsForm.reference} onChange={(e) => setMetaAdsForm({ ...metaAdsForm, reference: e.target.value })} placeholder="Statement or payment reference" /></Field>
            </div>
            <Button type="submit" isLoading={savingAction === 'meta-ads'} disabled={!metaAdsAccount}>Record Meta ad spend</Button>
          </form>
          <form onSubmit={submitExpense} className="card space-y-4">
            <div>
              <h2 className="font-semibold text-ink">Record an expense</h2>
              <p className="mt-1 text-sm text-ink/55">Posts a debit to an expense account and a matching credit to the payment account.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Date"><input required type="date" className={inputClass} value={expenseForm.entryDate} onChange={(e) => setExpenseForm({ ...expenseForm, entryDate: e.target.value })} /></Field>
              <Field label="Description"><input required className={inputClass} value={expenseForm.description} onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })} placeholder="e.g. packaging supplies" /></Field>
              <Field label="Amount (₹)"><input required min="0.01" step="0.01" type="number" className={inputClass} value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} /></Field>
              <Field label="Expense category"><select required className={inputClass} value={expenseForm.expenseAccount} onChange={(e) => setExpenseForm({ ...expenseForm, expenseAccount: e.target.value })}><option value="">Select category</option>{expenseAccounts.map((account) => <option key={account._id} value={account._id}>{account.code} · {account.name}</option>)}</select></Field>
              <Field label="Paid from"><select required className={inputClass} value={expenseForm.paymentAccount} onChange={(e) => setExpenseForm({ ...expenseForm, paymentAccount: e.target.value })}><option value="">Select account</option>{assetAccounts.map((account) => <option key={account._id} value={account._id}>{account.code} · {account.name}</option>)}</select></Field>
              <Field label="Reference (optional)"><input className={inputClass} value={expenseForm.reference} onChange={(e) => setExpenseForm({ ...expenseForm, reference: e.target.value })} placeholder="Bill or receipt number" /></Field>
            </div>
            <Button type="submit" isLoading={savingAction === 'expense'}>Post expense</Button>
          </form>
          <section className="card overflow-hidden p-0">
            <div className="p-5"><h2 className="font-semibold text-ink">Recent ledger entries</h2></div>
            {entriesTable(entries.filter((entry) => entry.sourceType === 'expense'))}
          </section>
        </>
      )}

      {section === 'journal' && (
        <>
          <form onSubmit={submitJournal} className="card space-y-4">
            <div>
              <h2 className="font-semibold text-ink">Post a journal entry</h2>
              <p className={`mt-1 text-sm ${balancedJournal ? 'text-green-700' : 'text-ink/55'}`}>
                Debits {money(debitTotal)} · Credits {money(creditTotal)} {balancedJournal ? '· Balanced' : '· Difference must be zero'}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Entry date"><input required type="date" className={inputClass} value={journalForm.entryDate} onChange={(e) => setJournalForm({ ...journalForm, entryDate: e.target.value })} /></Field>
              <Field label="Description"><input required minLength="3" maxLength="250" className={inputClass} value={journalForm.description} onChange={(e) => setJournalForm({ ...journalForm, description: e.target.value })} /></Field>
            </div>
            <div className="space-y-3">
              {journalForm.lines.map((line, index) => (
                <div key={index} className="grid gap-3 rounded-xl border border-ink/10 p-3 sm:grid-cols-[minmax(180px,1fr)_1fr_1fr_auto] sm:items-end">
                  <Field label="Account"><select required className={inputClass} value={line.account} onChange={(e) => updateJournalLine(index, 'account', e.target.value)}><option value="">Choose account</option>{accounts.map((account) => <option key={account._id} value={account._id}>{account.code} · {account.name}</option>)}</select></Field>
                  <Field label="Debit (₹)"><input min="0" step="0.01" type="number" className={inputClass} value={line.debit} onChange={(e) => updateJournalLine(index, 'debit', e.target.value)} /></Field>
                  <Field label="Credit (₹)"><input min="0" step="0.01" type="number" className={inputClass} value={line.credit} onChange={(e) => updateJournalLine(index, 'credit', e.target.value)} /></Field>
                  {journalForm.lines.length > 2 && <button type="button" onClick={() => setJournalForm((current) => ({ ...current, lines: current.lines.filter((_, row) => row !== index) }))} className="pb-2 text-sm text-red-700">Remove</button>}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <Button type="button" variant="secondary" onClick={addJournalLine}>Add line</Button>
              <Button type="submit" isLoading={savingAction === 'journal'} disabled={!balancedJournal}>Post balanced entry</Button>
            </div>
          </form>

          <form onSubmit={submitRefund} className="card space-y-4">
            <div>
              <h2 className="font-semibold text-ink">Record a customer refund</h2>
              <p className="mt-1 text-sm text-ink/55">Refunds post a sales-return entry and a cash/bank disbursement. Refunds cannot exceed the remaining paid amount.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Paid order"><select required className={inputClass} value={refundForm.orderId} onChange={(e) => { const selected = refundableOrders.find((order) => order._id === e.target.value); setRefundForm({ ...refundForm, orderId: e.target.value, amount: selected?.refundableBalance ? String(selected.refundableBalance) : '' }); }}><option value="">Choose order</option>{refundableOrders.map((order) => <option key={order._id} value={order._id}>#{order._id.slice(-8).toUpperCase()} · {money(order.refundableBalance)} refundable</option>)}</select></Field>
              <Field label="Refund date"><input required type="date" className={inputClass} value={refundForm.entryDate} onChange={(e) => setRefundForm({ ...refundForm, entryDate: e.target.value })} /></Field>
              <Field label="Amount (₹)"><input required min="0.01" step="0.01" type="number" max={refundableOrders.find((order) => order._id === refundForm.orderId)?.refundableBalance} className={inputClass} value={refundForm.amount} onChange={(e) => setRefundForm({ ...refundForm, amount: e.target.value })} /></Field>
              <Field label="Refunded from"><select required className={inputClass} value={refundForm.paymentAccount} onChange={(e) => setRefundForm({ ...refundForm, paymentAccount: e.target.value })}><option value="">Select account</option>{assetAccounts.map((account) => <option key={account._id} value={account._id}>{account.code} · {account.name}</option>)}</select></Field>
            </div>
            <Button type="submit" isLoading={savingAction === 'refund'}>Post refund</Button>
          </form>

          <section className="card overflow-hidden p-0">
            <div className="p-5"><h2 className="font-semibold text-ink">Posted journal</h2><p className="mt-1 text-sm text-ink/55">Posted entries are immutable; corrections should be posted as a reversing entry.</p></div>
            {entriesTable(entries)}
          </section>
        </>
      )}

      {section === 'accounts' && (
        <>
          <div className="card flex flex-col gap-4 border-primary-200 bg-primary-50 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-ink">Historical order setup</h2>
              <p className="mt-1 text-sm text-ink/65">
                {backfillStatus
                  ? `${backfillStatus.postedSales} of ${backfillStatus.totalOrders} orders journaled${backfillStatus.remaining ? ` · ${backfillStatus.remaining} remaining` : ''}.`
                  : 'Check orders created before the accounts ledger was enabled.'}
                {' '}Old orders do not contain verified cost snapshots; add opening balances with a balanced journal entry.
              </p>
            </div>
            {['accounts', 'admin', 'superadmin'].includes(user?.role) && (
              <Button
                type="button"
                variant="secondary"
                isLoading={isBackfilling}
                disabled={Boolean(backfillStatus?.complete)}
                onClick={backfillOrders}
              >
                {backfillStatus?.complete ? 'History imported' : 'Import historical orders'}
              </Button>
            )}
          </div>
          <form onSubmit={submitAccount} className="card grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.5fr_1fr_auto] lg:items-end">
            <Field label="Code"><input required pattern="\d{3,10}" className={inputClass} value={accountForm.code} onChange={(e) => setAccountForm({ ...accountForm, code: e.target.value })} placeholder="e.g. 6100" /></Field>
            <Field label="Account name"><input required minLength="2" maxLength="100" className={inputClass} value={accountForm.name} onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })} placeholder="e.g. Advertising expense" /></Field>
            <Field label="Type"><select className={inputClass} value={accountForm.type} onChange={(e) => setAccountForm({ ...accountForm, type: e.target.value })}>{['asset', 'liability', 'equity', 'revenue', 'expense'].map((type) => <option key={type} value={type}>{type}</option>)}</select></Field>
            <Button type="submit" isLoading={savingAction === 'account'}>Add account</Button>
          </form>
          <section className="card overflow-x-auto p-0">
            <table className="table-base min-w-[600px]">
              <thead><tr><th>Code</th><th>Account</th><th>Type</th><th>System account</th><th>Status</th></tr></thead>
              <tbody>{accounts.map((account) => <tr key={account._id}><td className="font-mono">{account.code}</td><td className="font-medium">{account.name}</td><td className="capitalize">{account.type}</td><td>{account.systemCode ? 'Yes' : 'No'}</td><td>{account.isActive ? 'Active' : 'Inactive'}</td></tr>)}</tbody>
            </table>
          </section>
        </>
      )}

      {section === 'trial-balance' && (
        <>
          <div className="card flex flex-wrap items-end justify-between gap-4">
            <p className="max-w-xl text-sm text-ink/60">Balances are generated from posted double-entry journal lines through the selected date.</p>
            <Field label="As of date"><input type="date" className={inputClass} value={asOf} onChange={(e) => setAsOf(e.target.value)} /></Field>
          </div>
          {trialBalance && (
            <section className="card overflow-x-auto p-0">
              <div className={`border-b p-4 text-sm font-medium ${trialBalance.isBalanced ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
                {trialBalance.isBalanced ? 'Trial balance is balanced' : 'Trial balance has a difference; review journal entries'}
              </div>
              <table className="table-base min-w-[620px]">
                <thead><tr><th>Code</th><th>Account</th><th>Type</th><th>Debit</th><th>Credit</th></tr></thead>
                <tbody>
                  {trialBalance.rows.map((row) => <tr key={row._id}><td className="font-mono">{row.code}</td><td className="font-medium">{row.name}</td><td className="capitalize">{row.type}</td><td>{row.debit ? money(row.debit) : '—'}</td><td>{row.credit ? money(row.credit) : '—'}</td></tr>)}
                  <tr className="bg-surface font-semibold"><td colSpan="3">Total</td><td>{money(trialBalance.totals.debit)}</td><td>{money(trialBalance.totals.credit)}</td></tr>
                </tbody>
              </table>
            </section>
          )}
        </>
      )}

      {section === 'reconciliation' && (
        <>
          <form onSubmit={submitReconciliation} className="card space-y-4">
            <div>
              <h2 className="font-semibold text-ink">Compare a statement balance</h2>
              <p className="mt-1 text-sm text-ink/55">Record a bank/cash statement balance; the system compares it to the posted ledger balance on that date.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Account"><select required className={inputClass} value={reconcileForm.accountId} onChange={(e) => setReconcileForm({ ...reconcileForm, accountId: e.target.value })}><option value="">Choose account</option>{assetAccounts.map((account) => <option key={account._id} value={account._id}>{account.code} · {account.name}</option>)}</select></Field>
              <Field label="Statement date"><input required type="date" className={inputClass} value={reconcileForm.statementDate} onChange={(e) => setReconcileForm({ ...reconcileForm, statementDate: e.target.value })} /></Field>
              <Field label="Statement balance (₹)"><input required step="0.01" type="number" className={inputClass} value={reconcileForm.statementBalance} onChange={(e) => setReconcileForm({ ...reconcileForm, statementBalance: e.target.value })} /></Field>
              <Field label="Notes (optional)"><input maxLength="500" className={inputClass} value={reconcileForm.notes} onChange={(e) => setReconcileForm({ ...reconcileForm, notes: e.target.value })} /></Field>
            </div>
            <Button type="submit" isLoading={savingAction === 'reconciliation'}>Compare balances</Button>
          </form>
          <section className="card overflow-x-auto p-0">
            <table className="table-base min-w-[680px]">
              <thead><tr><th>Date</th><th>Account</th><th>Statement</th><th>Ledger</th><th>Difference</th><th>Result</th></tr></thead>
              <tbody>{reconciliations.map((item) => <tr key={item._id}><td>{dateLabel(item.statementDate)}</td><td>{item.account?.code} · {item.account?.name}</td><td>{money(item.statementBalance)}</td><td>{money(item.ledgerBalance)}</td><td className={item.difference ? 'text-red-700' : 'text-green-700'}>{money(item.difference)}</td><td>{item.status === 'reconciled' ? 'Matched' : 'Review needed'}</td></tr>)}</tbody>
            </table>
            {reconciliations.length === 0 && <p className="p-8 text-center text-sm text-ink/50">No reconciliation records yet.</p>}
          </section>
        </>
      )}
    </div>
  );
};

export default AccountsPage;
