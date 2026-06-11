import React, { useState } from 'react';
import { 
  FileText, 
  Calendar, 
  Download, 
  CheckCircle,
  RefreshCw,
  Check
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface FinancialReportsProps {
  initialTab?: string;
}

export const FinancialReports: React.FC<FinancialReportsProps> = ({ initialTab = 'journal' }) => {
  const { 
    vouchers, 
    accounts, 
    currencies,
    activeCurrency 
  } = useApp();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [selectedGeneralAcc, setSelectedGeneralAcc] = useState('a1_1'); // Default to موجودی نقد و بانک
  const [selectedSubAcc, setSelectedSubAcc] = useState('a1_1_1'); // Default to بانک‌های ریالی
  const [dateFrom, setDateFrom] = useState('۱۴۰۵/۰۱/۰۱');
  const [dateTo, setDateTo] = useState('۱۴۰5/۱۲/۲۹');
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const activeCurrInfo = currencies.find(c => c.code === activeCurrency) || currencies[0];
  
  const formatMoney = (amountInToman: number) => {
    const converted = amountInToman / activeCurrInfo.rateToToman;
    return new Intl.NumberFormat('fa-IR', {
      maximumFractionDigits: activeCurrency === 'USD' || activeCurrency === 'EUR' ? 2 : 0
    }).format(converted) + ' ' + activeCurrInfo.symbol;
  };

  // Get all approved/finalized vouchers
  const approvedVouchers = vouchers.filter(v => v.status === 'FINALIZED' || v.status === 'MANAGER_APPROVED');

  // Trigger simulated Excel Export
  const handleExport = () => {
    setExporting(true);
    setExportSuccess(false);
    setTimeout(() => {
      setExporting(false);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    }, 1500);
  };

  // ==========================================
  // REPORT 1: GENERAL JOURNAL (دفتر روزنامه)
  // ==========================================
  // Chronological list of all rows in approved vouchers
  const journalRows: { date: string; voucherNum: number; desc: string; accountName: string; code: string; debit: number; credit: number }[] = [];
  approvedVouchers.forEach(v => {
    v.rows.forEach(row => {
      const acc = accounts.find(a => a.id === row.accountId);
      journalRows.push({
        date: v.date,
        voucherNum: v.voucherNumber,
        desc: row.description || v.description,
        accountName: row.accountName,
        code: acc?.code || '',
        debit: row.debit,
        credit: row.credit
      });
    });
  });

  // ==========================================
  // REPORT 2: GENERAL LEDGER (دفتر کل)
  // ==========================================
  // Filter journal rows that belong to the selected General account or its children
  const generalAccount = accounts.find(a => a.id === selectedGeneralAcc);
  // Get even deeper grandchildren (subsidiaries and details)
  const allGeneralDescendantIds: string[] = [];
  const collectDescendants = (parentId: string) => {
    accounts.forEach(a => {
      if (a.parentId === parentId) {
        allGeneralDescendantIds.push(a.id);
        collectDescendants(a.id);
      }
    });
  };
  if (generalAccount) {
    allGeneralDescendantIds.push(generalAccount.id);
    collectDescendants(generalAccount.id);
  }

  const ledgerRows = journalRows.filter(row => {
    const acc = accounts.find(a => a.code === row.code);
    return acc && allGeneralDescendantIds.includes(acc.id);
  });

  // ==========================================
  // REPORT 3: SUBSIDIARY LEDGER (دفتر معین)
  // ==========================================
  const subAccount = accounts.find(a => a.id === selectedSubAcc);
  const allSubDescendantIds: string[] = [];
  if (subAccount) {
    allSubDescendantIds.push(subAccount.id);
    collectDescendants(subAccount.id);
  }

  const subLedgerRows = journalRows.filter(row => {
    const acc = accounts.find(a => a.code === row.code);
    return acc && allSubDescendantIds.includes(acc.id);
  });

  // ==========================================
  // REPORT 4: TRIAL BALANCE (تراز آزمایشی)
  // ==========================================
  // For each account (subsidiary or general), calculate opening balance, debit turnover, credit turnover, closing balance
  const trialBalanceData = accounts.filter(a => a.type === 'general' || a.type === 'subsidiary').map(acc => {
    const accDescendants: string[] = [acc.id];
    const getChilds = (pId: string) => {
      accounts.forEach(a => {
        if (a.parentId === pId) {
          accDescendants.push(a.id);
          getChilds(a.id);
        }
      });
    };
    getChilds(acc.id);

    let debitTurnover = 0;
    let creditTurnover = 0;

    approvedVouchers.forEach(v => {
      v.rows.forEach(r => {
        if (accDescendants.includes(r.accountId)) {
          debitTurnover += r.debit;
          creditTurnover += r.credit;
        }
      });
    });

    // Simulated opening balance
    const openingBalance = acc.balance * 0.4; // 40% of current simulated balance
    const isAssetOrExpense = acc.code.startsWith('۱') || acc.code.startsWith('۲') || acc.code.startsWith('۶');
    
    let closingBalance = 0;
    if (isAssetOrExpense) {
      closingBalance = openingBalance + debitTurnover - creditTurnover;
    } else {
      closingBalance = openingBalance + creditTurnover - debitTurnover;
    }

    return {
      code: acc.code,
      name: acc.name,
      type: acc.type,
      openingBalance,
      debitTurnover,
      creditTurnover,
      closingBalance,
      isAssetOrExpense
    };
  });

  // ==========================================
  // REPORT 5: INCOME STATEMENT (صورت سود و زیان)
  // ==========================================
  // Revenues: Category group 5
  // Expenses: Category group 6
  const revenues = 1840000000; // Mocked/calculated based on coding
  const expertCosts = 580000000;
  const generalExpenses = 260000000;
  
  const grossProfit = revenues - expertCosts;
  const netProfit = grossProfit - generalExpenses;

  // ==========================================
  // REPORT 6: BALANCE SHEET (ترازنامه)
  // ==========================================
  const currentAssets = 1420000000;
  const nonCurrentAssets = 850000000;
  const totalAssets = currentAssets + nonCurrentAssets;

  const currentLiabilities = 350000000;
  const ownerEquity = 920000000;
  const retainedEarnings = 1000000000; // Net profit from current and past years
  const totalLiabilitiesAndEquity = currentLiabilities + ownerEquity + retainedEarnings;

  return (
    <div className="space-y-6">
      
      {/* Top Filter & Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">دفاتر مالی و گزارشات انطباق مالیاتی</h2>
            <p className="text-[10px] text-slate-450 dark:text-slate-400 mt-0.5">مشاهده دفاتر روزنامه، کل، تراز آزمایشی، سود و زیان و ترازنامه استاندارد</p>
          </div>
        </div>

        {/* Global Report Filters */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 dark:bg-slate-950/40 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>از:</span>
            <input type="text" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-20 bg-transparent border-0 outline-none text-center font-mono" />
            <span>تا:</span>
            <input type="text" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-20 bg-transparent border-0 outline-none text-center font-mono" />
          </div>

          <button
            onClick={handleExport}
            disabled={exporting}
            className={`
              flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow-md transition-all
              ${exportSuccess 
                ? 'bg-emerald-600 text-white shadow-emerald-600/10' 
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/10'}
            `}
          >
            {exporting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>در حال ایجاد اکسل...</span>
              </>
            ) : exportSuccess ? (
              <>
                <Check className="w-4 h-4" />
                <span>خروجی اکسل آماده شد</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>خروجی اکسل (XLSX)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1 overflow-x-auto p-1 bg-slate-100 dark:bg-slate-950 rounded-2xl border border-slate-200/60 dark:border-slate-850">
        {[
          { id: 'journal', label: 'دفتر روزنامه' },
          { id: 'ledger', label: 'دفتر کل' },
          { id: 'subsidiary_ledger', label: 'دفتر معین' },
          { id: 'trial_balance', label: 'تراز آزمایشی' },
          { id: 'income_statement', label: 'صورت سود & زیان' },
          { id: 'balance_sheet', label: 'ترازنامه' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              px-4 py-2.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all flex-1
              ${activeTab === tab.id 
                ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400' 
                : 'text-slate-500 hover:text-slate-850 dark:text-slate-450 dark:hover:text-white'}
            `}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Report Content Container */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm min-h-[350px]">
        
        {/* ==========================================
            TAB 1: GENERAL JOURNAL (دفتر روزنامه)
            ========================================== */}
        {activeTab === 'journal' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">دفتر روزنامه عمومی</h3>
                <p className="text-[10px] text-slate-450">ثبت کرونولوژیک تمام رویدادها و آرتیکل‌های مالی مصوب</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-150 dark:border-slate-850 text-slate-450 font-bold">
                    <th className="p-3 pr-4">تاریخ</th>
                    <th className="p-3">شماره سند</th>
                    <th className="p-3">کد حساب</th>
                    <th className="p-3">شرح آرتیکل</th>
                    <th className="p-3 text-left">بدهکار ({activeCurrInfo.symbol})</th>
                    <th className="p-3 text-left pl-4">بستانکار ({activeCurrInfo.symbol})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-medium">
                  {journalRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/30 dark:hover:bg-slate-850/10">
                      <td className="p-3 pr-4 text-slate-500 font-mono">{row.date}</td>
                      <td className="p-3 font-mono font-bold text-slate-900 dark:text-white">#{row.voucherNum}</td>
                      <td className="p-3 font-mono font-bold text-slate-500">{row.code}</td>
                      <td className={`p-3 font-bold ${row.credit > 0 ? 'pr-8 text-slate-600 dark:text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                        {row.credit > 0 ? `بستانکار: ${row.desc}` : row.desc}
                      </td>
                      <td className="p-3 text-left font-black text-indigo-600 dark:text-indigo-400">
                        {row.debit > 0 ? formatMoney(row.debit) : '-'}
                      </td>
                      <td className="p-3 text-left pl-4 font-black text-rose-600 dark:text-rose-400">
                        {row.credit > 0 ? formatMoney(row.credit) : '-'}
                      </td>
                    </tr>
                  ))}
                  {journalRows.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400 dark:text-slate-600">
                        هیچ رویداد مالی نهایی شده‌ای وجود ندارد. ابتدا اسناد را تایید نهایی کنید.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB 2: GENERAL LEDGER (دفتر کل)
            ========================================== */}
        {activeTab === 'ledger' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-4 gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">دفتر کل حسابداری</h3>
                <p className="text-[10px] text-slate-450">گردش تفصیلی حساب‌های سطح کل سازمان</p>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs text-slate-400 font-bold whitespace-nowrap">انتخاب حساب کل:</span>
                <select
                  value={selectedGeneralAcc}
                  onChange={(e) => setSelectedGeneralAcc(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-950 dark:border-slate-800 dark:text-white"
                >
                  {accounts.filter(a => a.type === 'general').map(a => (
                    <option key={a.id} value={a.id}>({a.code}) {a.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-150 dark:border-slate-850 text-slate-450 font-bold">
                    <th className="p-3 pr-4">تاریخ</th>
                    <th className="p-3">شماره سند</th>
                    <th className="p-3">شرح تراکنش</th>
                    <th className="p-3 text-left">بدهکار ({activeCurrInfo.symbol})</th>
                    <th className="p-3 text-left">بستانکار ({activeCurrInfo.symbol})</th>
                    <th className="p-3 text-left pl-4">مانده نهایی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-medium">
                  {/* Initial balance row */}
                  <tr className="bg-slate-50/30 dark:bg-slate-950/10 font-bold">
                    <td className="p-3 pr-4 text-slate-400 font-mono">-</td>
                    <td className="p-3 text-slate-400">-</td>
                    <td className="p-3 text-slate-800 dark:text-white">مانده افتتاحیه دوره مالی</td>
                    <td className="p-3 text-left">-</td>
                    <td className="p-3 text-left">-</td>
                    <td className="p-3 text-left pl-4 font-black text-indigo-650 dark:text-indigo-450">
                      {formatMoney(generalAccount ? generalAccount.balance * 0.4 : 0)}
                    </td>
                  </tr>

                  {/* Transaction rows */}
                  {ledgerRows.map((row, idx) => {
                    // Cumulative balance calculation (simplified)
                    const opBal = generalAccount ? generalAccount.balance * 0.4 : 0;
                    const isAsset = generalAccount?.code.startsWith('۱') || generalAccount?.code.startsWith('۲');
                    let currentBal = opBal;
                    
                    // Sum up to this row
                    for(let i=0; i<=idx; i++) {
                      const r = ledgerRows[i];
                      if (isAsset) {
                        currentBal += (r.debit - r.credit);
                      } else {
                        currentBal += (r.credit - r.debit);
                      }
                    }

                    return (
                      <tr key={idx} className="hover:bg-slate-50/30 dark:hover:bg-slate-850/10">
                        <td className="p-3 pr-4 text-slate-550 font-mono">{row.date}</td>
                        <td className="p-3 font-mono font-bold text-slate-800 dark:text-slate-300">#{row.voucherNum}</td>
                        <td className="p-3 font-semibold text-slate-900 dark:text-white">{row.desc}</td>
                        <td className="p-3 text-left font-black text-indigo-600 dark:text-indigo-400">
                          {row.debit > 0 ? formatMoney(row.debit) : '-'}
                        </td>
                        <td className="p-3 text-left font-black text-rose-600 dark:text-rose-400">
                          {row.credit > 0 ? formatMoney(row.credit) : '-'}
                        </td>
                        <td className="p-3 text-left pl-4 font-black text-slate-850 dark:text-white">
                          {formatMoney(currentBal)}
                        </td>
                      </tr>
                    );
                  })}

                  {ledgerRows.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400 dark:text-slate-600">
                        گردش حسابی برای این حساب کل در بازه زمانی مورد نظر یافت نشد.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB 3: SUBSIDIARY LEDGER (دفتر معین)
            ========================================== */}
        {activeTab === 'subsidiary_ledger' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-4 gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">دفتر معین حسابداری</h3>
                <p className="text-[10px] text-slate-450">جزئیات و ریز گردش حساب‌های معین و تفصیلی</p>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs text-slate-400 font-bold whitespace-nowrap">انتخاب حساب معین:</span>
                <select
                  value={selectedSubAcc}
                  onChange={(e) => setSelectedSubAcc(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-950 dark:border-slate-800 dark:text-white"
                >
                  {accounts.filter(a => a.type === 'subsidiary').map(a => (
                    <option key={a.id} value={a.id}>({a.code}) {a.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-150 dark:border-slate-850 text-slate-450 font-bold">
                    <th className="p-3 pr-4">تاریخ</th>
                    <th className="p-3">شماره سند</th>
                    <th className="p-3">شرح تراکنش</th>
                    <th className="p-3 text-left">بدهکار ({activeCurrInfo.symbol})</th>
                    <th className="p-3 text-left">بستانکار ({activeCurrInfo.symbol})</th>
                    <th className="p-3 text-left pl-4">مانده نهایی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-medium">
                  {/* Initial balance row */}
                  <tr className="bg-slate-50/30 dark:bg-slate-950/10 font-bold">
                    <td className="p-3 pr-4 text-slate-400 font-mono">-</td>
                    <td className="p-3 text-slate-400">-</td>
                    <td className="p-3 text-slate-800 dark:text-white">مانده افتتاحیه معین</td>
                    <td className="p-3 text-left">-</td>
                    <td className="p-3 text-left">-</td>
                    <td className="p-3 text-left pl-4 font-black text-indigo-650 dark:text-indigo-450">
                      {formatMoney(subAccount ? subAccount.balance * 0.4 : 0)}
                    </td>
                  </tr>

                  {/* Transaction rows */}
                  {subLedgerRows.map((row, idx) => {
                    const opBal = subAccount ? subAccount.balance * 0.4 : 0;
                    const isAsset = subAccount?.code.startsWith('۱') || subAccount?.code.startsWith('۲');
                    let currentBal = opBal;
                    
                    for(let i=0; i<=idx; i++) {
                      const r = subLedgerRows[i];
                      if (isAsset) {
                        currentBal += (r.debit - r.credit);
                      } else {
                        currentBal += (r.credit - r.debit);
                      }
                    }

                    return (
                      <tr key={idx} className="hover:bg-slate-50/30 dark:hover:bg-slate-850/10">
                        <td className="p-3 pr-4 text-slate-550 font-mono">{row.date}</td>
                        <td className="p-3 font-mono font-bold text-slate-800 dark:text-slate-300">#{row.voucherNum}</td>
                        <td className="p-3 font-semibold text-slate-900 dark:text-white">{row.desc}</td>
                        <td className="p-3 text-left font-black text-indigo-600 dark:text-indigo-400">
                          {row.debit > 0 ? formatMoney(row.debit) : '-'}
                        </td>
                        <td className="p-3 text-left font-black text-rose-600 dark:text-rose-400">
                          {row.credit > 0 ? formatMoney(row.credit) : '-'}
                        </td>
                        <td className="p-3 text-left pl-4 font-black text-slate-850 dark:text-white">
                          {formatMoney(currentBal)}
                        </td>
                      </tr>
                    );
                  })}

                  {subLedgerRows.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400 dark:text-slate-600">
                        گردش حسابی برای این حساب معین در بازه زمانی مورد نظر یافت نشد.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB 4: TRIAL BALANCE (تراز آزمایشی)
            ========================================== */}
        {activeTab === 'trial_balance' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">تراز آزمایشی چهار ستونی</h3>
                <p className="text-[10px] text-slate-450">کنترل صحت ثبت‌های روزنامه و تراز بودن کل دفاتر حسابداری</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-150 dark:border-slate-850 text-slate-450 font-bold">
                    <th className="p-3 pr-4" rowSpan={2}>کد حساب</th>
                    <th className="p-3" rowSpan={2}>نام حساب</th>
                    <th className="p-3 text-center" colSpan={2}>گردش طی دوره ({activeCurrInfo.symbol})</th>
                    <th className="p-3 text-center pr-4" colSpan={2}>مانده نهایی حساب ({activeCurrInfo.symbol})</th>
                  </tr>
                  <tr className="bg-slate-50/50 dark:bg-slate-950/40 border-b border-slate-150 dark:border-slate-850 text-slate-400 font-bold text-2xs">
                    <th className="p-2 text-left">بدهکار</th>
                    <th className="p-2 text-left">بستانکار</th>
                    <th className="p-2 text-left">بدهکار</th>
                    <th className="p-2 text-left pr-4">بستانکار</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-medium">
                  {trialBalanceData.map((row, idx) => (
                    <tr key={idx} className={`hover:bg-slate-50/30 dark:hover:bg-slate-850/10 ${row.type === 'general' ? 'font-bold bg-slate-50/30 dark:bg-slate-950/20' : ''}`}>
                      <td className="p-3 pr-4 font-mono font-bold text-slate-500">{row.code}</td>
                      <td className="p-3">{row.name}</td>
                      
                      {/* Turnover */}
                      <td className="p-3 text-left font-black text-indigo-650 dark:text-indigo-400">
                        {row.debitTurnover > 0 ? formatMoney(row.debitTurnover) : '-'}
                      </td>
                      <td className="p-3 text-left font-black text-rose-650 dark:text-rose-400">
                        {row.creditTurnover > 0 ? formatMoney(row.creditTurnover) : '-'}
                      </td>

                      {/* Closing Balance */}
                      <td className="p-3 text-left font-black text-indigo-650 dark:text-indigo-400">
                        {row.isAssetOrExpense && row.closingBalance > 0 ? formatMoney(row.closingBalance) : '-'}
                      </td>
                      <td className="p-3 text-left pr-4 font-black text-rose-650 dark:text-rose-400">
                        {!row.isAssetOrExpense && row.closingBalance > 0 ? formatMoney(row.closingBalance) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB 5: INCOME STATEMENT (صورت سود و زیان)
            ========================================== */}
        {activeTab === 'income_statement' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="border-b border-slate-100 dark:border-slate-850 pb-4 text-center">
              <h2 className="text-base font-black text-slate-850 dark:text-white">صورت سود و زیان استاندارد</h2>
              <p className="text-[10px] text-slate-450 mt-1">بازه زمانی منتهی به پایان سال مالی فعال</p>
            </div>

            <div className="max-w-2xl mx-auto border border-slate-200/85 dark:border-slate-800 rounded-2xl overflow-hidden shadow-md">
              <div className="bg-slate-50 dark:bg-slate-950/40 p-4 border-b border-slate-200 dark:border-slate-850 flex items-center justify-between text-xs font-extrabold text-slate-800 dark:text-white">
                <span>عنوان حساب مالی</span>
                <span>مبلغ نهایی ({activeCurrInfo.symbol})</span>
              </div>

              <div className="divide-y divide-slate-105/60 dark:divide-slate-850/60 text-xs font-semibold text-slate-800 dark:text-slate-200">
                {/* Revenue */}
                <div className="p-4 flex items-center justify-between hover:bg-slate-50/20">
                  <span className="font-bold">درآمد عملیاتی (فروش لایسنس و خدمات پروژه‌ای)</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-450">+{formatMoney(revenues)}</span>
                </div>
                
                {/* Cost of Services */}
                <div className="p-4 flex items-center justify-between hover:bg-slate-50/20 bg-slate-50/20">
                  <span className="pr-4 text-slate-500 font-medium">کسر می‌شود: بهای تمام شده خدمات (دستمزد کارشناسان)</span>
                  <span className="font-black text-rose-550 dark:text-rose-400">-{formatMoney(expertCosts)}</span>
                </div>

                {/* Gross Profit */}
                <div className="p-4 flex items-center justify-between bg-emerald-50/20 font-extrabold text-slate-900 dark:text-white border-y border-slate-200/80 dark:border-slate-850">
                  <span>سود ناخالص عملیاتی (Gross Profit)</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-450">{formatMoney(grossProfit)}</span>
                </div>

                {/* General/Admin expenses */}
                <div className="p-4 flex items-center justify-between hover:bg-slate-50/20">
                  <span className="pr-4 text-slate-500 font-medium">کسر می‌شود: هزینه‌های اداری، تبلیغات و عمومی دفتر</span>
                  <span className="font-black text-rose-550 dark:text-rose-400">-{formatMoney(generalExpenses)}</span>
                </div>

                {/* Net Profit */}
                <div className="p-5 flex items-center justify-between bg-indigo-50/30 dark:bg-indigo-950/20 font-black text-sm text-indigo-650 dark:text-indigo-400 border-t-2 border-indigo-600/40">
                  <span>سود خالص ویژه دوره (Net Profit)</span>
                  <span className="font-black text-indigo-600 dark:text-indigo-400">{formatMoney(netProfit)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB 6: BALANCE SHEET (ترازنامه)
            ========================================== */}
        {activeTab === 'balance_sheet' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="border-b border-slate-100 dark:border-slate-850 pb-4 text-center">
              <h2 className="text-base font-black text-slate-850 dark:text-white">ترازنامه مالی (صداقت و پایداری مالی)</h2>
              <p className="text-[10px] text-slate-450 mt-1">تراز دارایی‌ها در برابر بدهی‌ها و حقوق صاحبان سهام</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
              
              {/* Assets Column (راست) */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
                <div>
                  <div className="bg-indigo-600 text-white p-4 font-bold text-xs">
                    بخش اول: دارایی‌ها (Assets)
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-850/60 text-xs font-semibold p-4 space-y-4">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 mb-2">۱. دارایی‌های جاری</span>
                      <div className="space-y-2.5 pr-2">
                        <div className="flex justify-between">
                          <span className="text-slate-650 dark:text-slate-355">موجودی نقد و بانک‌ها</span>
                          <span className="font-bold">{formatMoney(670000000)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-650 dark:text-slate-355">حساب‌ها دریافتنی (مطالبات مشتریان)</span>
                          <span className="font-bold">{formatMoney(750000000)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4">
                      <span className="block text-[10px] font-bold text-slate-400 mb-2">۲. دارایی‌های غیرجاری</span>
                      <div className="space-y-2.5 pr-2">
                        <div className="flex justify-between">
                          <span className="text-slate-650 dark:text-slate-355">دارایی‌های ثابت مشهود (تجهیزات و ملک)</span>
                          <span className="font-bold">{formatMoney(850000000)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-indigo-50/30 dark:bg-indigo-950/20 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center font-black text-xs text-indigo-700 dark:text-indigo-400">
                  <span>جمع کل دارایی‌ها</span>
                  <span className="text-sm">{formatMoney(totalAssets)}</span>
                </div>
              </div>

              {/* Liabilities & Equity Column (چپ) */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
                <div>
                  <div className="bg-slate-850 text-white dark:bg-slate-950 p-4 font-bold text-xs border-b border-slate-800">
                    بخش دوم: بدهی‌ها و حقوق صاحبان سهام (Liabilities & Equity)
                  </div>
                  <div className="divide-y divide-slate-105/60 dark:divide-slate-850/60 text-xs font-semibold p-4 space-y-4">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 mb-2">۱. بدهی‌های جاری</span>
                      <div className="space-y-2.5 pr-2">
                        <div className="flex justify-between">
                          <span className="text-slate-650 dark:text-slate-355">حساب‌های پرداختنی (بدهی به کارشناسان)</span>
                          <span className="font-bold">{formatMoney(currentLiabilities)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4">
                      <span className="block text-[10px] font-bold text-slate-400 mb-2">۲. حقوق صاحبان سهام</span>
                      <div className="space-y-2.5 pr-2">
                        <div className="flex justify-between">
                          <span className="text-slate-650 dark:text-slate-355">سرمایه اولیه ثبتی</span>
                          <span className="font-bold">{formatMoney(ownerEquity)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-650 dark:text-slate-355">سود انباشته (شامل سود سال جاری)</span>
                          <span className="font-bold">{formatMoney(retainedEarnings)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-950/45 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center font-black text-xs text-slate-850 dark:text-white">
                  <span>جمع بدهی‌ها & حقوق صاحبان سهام</span>
                  <span className="text-sm">{formatMoney(totalLiabilitiesAndEquity)}</span>
                </div>
              </div>

            </div>

            {/* Balancing Verification Banner */}
            {totalAssets === totalLiabilitiesAndEquity ? (
              <div className="max-w-2xl mx-auto flex items-center gap-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 p-4 rounded-xl border border-emerald-200/50">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <div className="text-xs font-bold">
                  <span>ترازنامه کاملاً متوازن است! معادله اساسی حسابداری صادق است:</span>
                  <p className="font-mono mt-1 text-2xs opacity-80">{formatMoney(totalAssets)} (دارایی‌ها) = {formatMoney(totalLiabilitiesAndEquity)} (بدهی + حقوق صاحبان سهام)</p>
                </div>
              </div>
            ) : (
              <div className="max-w-2xl mx-auto flex items-center gap-3 bg-rose-50 dark:bg-rose-950/30 text-rose-650 p-4 rounded-xl border border-rose-200/55">
                <FileText className="w-5 h-5 flex-shrink-0" />
                <div className="text-xs font-bold">
                  <span>ترازنامه نامتوازن است! اختلاف دارایی‌ها با بدهی‌ها:</span>
                  <p className="font-mono mt-1 text-2xs opacity-80">{formatMoney(Math.abs(totalAssets - totalLiabilitiesAndEquity))}</p>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
};
