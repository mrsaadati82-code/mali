import React, { useState } from 'react';
import { 
  Wallet, 
  ArrowLeftRight 
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Treasury: React.FC = () => {
  const { 
    treasuryAccounts, 
    transferMoney, 
    depositMoney, 
    withdrawMoney,
    incomesExpenses,
    currencies,
    activeCurrency 
  } = useApp();

  const [selectedAccId, setSelectedAccId] = useState<string>('t1');
  const [showTransferModal, setShowTransferModal] = useState(false);
  
  // Transfer Form States
  const [transferFrom, setTransferFrom] = useState('');
  const [transferTo, setTransferTo] = useState('');
  const [transferAmount, setTransferAmount] = useState(0);
  const [transferDesc, setTransferDesc] = useState('');

  // Deposit/Withdraw States
  const [dwType, setDwType] = useState<'DEPOSIT' | 'WITHDRAW'>('DEPOSIT');
  const [dwAmount, setDwAmount] = useState(0);
  const [dwDesc, setDwDesc] = useState('');
  const [showDWModal, setShowDWModal] = useState(false);

  const activeCurrInfo = currencies.find(c => c.code === activeCurrency) || currencies[0];
  
  const formatMoney = (amountInToman: number) => {
    const converted = amountInToman / activeCurrInfo.rateToToman;
    return new Intl.NumberFormat('fa-IR', {
      maximumFractionDigits: activeCurrency === 'USD' || activeCurrency === 'EUR' ? 2 : 0
    }).format(converted) + ' ' + activeCurrInfo.symbol;
  };

  const selectedAccount = treasuryAccounts.find(t => t.id === selectedAccId) || treasuryAccounts[0];

  // Calculate account turnover (گردش حساب)
  // Join incomes/expenses and transfers that touch the selected account
  const turnover: { date: string; type: 'IN' | 'OUT'; title: string; amount: number; balanceAfter: number }[] = [];
  
  // 1. Initial opening balance
  let runningBalance = selectedAccount.balance * 0.5; // simulated 50% opening balance
  turnover.push({
    date: '۱۴۰۵/۰۱/۰۱',
    type: 'IN',
    title: 'موجودی افتتاحیه خزانه‌داری',
    amount: runningBalance,
    balanceAfter: runningBalance
  });

  // 2. Add incomes/expenses that touch this account
  incomesExpenses
    .filter(ie => ie.bankAccountId === selectedAccount.id)
    .forEach(ie => {
      const isIncoming = ie.type === 'INCOME';
      runningBalance = isIncoming ? runningBalance + ie.amount : runningBalance - ie.amount;
      turnover.push({
        date: ie.date,
        type: isIncoming ? 'IN' : 'OUT',
        title: ie.title,
        amount: ie.amount,
        balanceAfter: runningBalance
      });
    });

  // Sort turnover by date
  turnover.sort((a, b) => a.date.localeCompare(b.date));

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferFrom || !transferTo || transferAmount <= 0) return;
    
    const sourceAcc = treasuryAccounts.find(t => t.id === transferFrom);
    if (sourceAcc && sourceAcc.balance < transferAmount) {
      alert('موجودی حساب مبدا برای این انتقال کافی نیست!');
      return;
    }

    transferMoney(transferFrom, transferTo, transferAmount, transferDesc || 'انتقال داخلی بین حساب‌ها');
    setShowTransferModal(false);
    setTransferFrom('');
    setTransferTo('');
    setTransferAmount(0);
    setTransferDesc('');
  };

  const handleDWSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (dwAmount <= 0) return;

    if (dwType === 'DEPOSIT') {
      depositMoney(selectedAccId, dwAmount, dwDesc);
    } else {
      const acc = treasuryAccounts.find(t => t.id === selectedAccId);
      if (acc && acc.balance < dwAmount) {
        alert('موجودی برای برداشت کافی نیست!');
        return;
      }
      withdrawMoney(selectedAccId, dwAmount, dwDesc);
    }

    setShowDWModal(false);
    setDwAmount(0);
    setDwDesc('');
  };

  return (
    <div className="space-y-6">
      
      {/* Top Treasury Summary */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">مدیریت خزانه‌داری و گردش وجوه نقد</h2>
            <p className="text-[10px] text-slate-450 dark:text-slate-400 mt-0.5">کنترل موجودی بانک‌ها، انتقال وجوه داخلی و رصد ریز گردش حساب‌های نقدینگی</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            onClick={() => setShowTransferModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>انتقال وجه داخلی</span>
          </button>
          <button
            onClick={() => {
              setDwType('DEPOSIT');
              setShowDWModal(true);
            }}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-755 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-355 rounded-xl text-xs font-bold"
          >
            واریز / برداشت نقدی
          </button>
        </div>
      </div>

      {/* Grid of Bank Accounts / Cash Boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {treasuryAccounts.map((acc) => {
          const isActive = acc.id === selectedAccId;
          return (
            <div 
              key={acc.id}
              onClick={() => setSelectedAccId(acc.id)}
              className={`
                p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between
                ${isActive 
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/10' 
                  : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:border-slate-850 text-slate-850 dark:text-white'}
              `}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[9px] px-2 py-0.5 rounded font-bold ${isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                    {acc.type === 'BANK' ? 'بانک عمومی' : 'صندوق نقدی'}
                  </span>
                  <Wallet className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                </div>
                <h4 className="text-xs font-black truncate">{acc.name}</h4>
                {acc.accountNumber && (
                  <p className={`text-[9px] font-mono mt-1 ${isActive ? 'text-indigo-200' : 'text-slate-400'}`}>
                    {acc.accountNumber}
                  </p>
                )}
              </div>

              <div className="mt-6">
                <span className={`block text-[9px] ${isActive ? 'text-indigo-200' : 'text-slate-400'} font-bold`}>موجودی فعلی</span>
                <span className="text-sm font-black tracking-tight">{formatMoney(acc.balance)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Account Turnover (گردش حساب منتخب) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-4 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">ریز گردش حساب: {selectedAccount.name}</h3>
            <p className="text-[10px] text-slate-450">تاریخچه تراکنش‌های ورودی و خروجی متصل به این حساب</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-150 dark:border-slate-850 text-slate-400 font-bold">
                <th className="p-3 pr-4">تاریخ تراکنش</th>
                <th className="p-3">شرح رویداد مالی</th>
                <th className="p-3 text-center">نوع گردش</th>
                <th className="p-3 text-left">مبلغ تراکنش</th>
                <th className="p-3 text-left pl-4">مانده لحظه‌ای حساب</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-medium">
              {turnover.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-55/30 dark:hover:bg-slate-850/10">
                  <td className="p-3 pr-4 font-mono text-slate-500">{row.date}</td>
                  <td className="p-3 font-bold text-slate-900 dark:text-white">{row.title}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${row.type === 'IN' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30' : 'bg-rose-50 text-rose-650'}`}>
                      {row.type === 'IN' ? 'ورودی (بدهکار)' : 'خروجی (بستانکار)'}
                    </span>
                  </td>
                  <td className={`p-3 text-left font-black ${row.type === 'IN' ? 'text-emerald-650' : 'text-rose-650'}`}>
                    {row.type === 'IN' ? '+' : '-'}{formatMoney(row.amount)}
                  </td>
                  <td className="p-3 text-left pl-4 font-black text-slate-850 dark:text-white">
                    {formatMoney(row.balanceAfter)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Internal Transfer Modal */}
      {showTransferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowTransferModal(false)} />
          
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-850 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-855 dark:text-white">ثبت انتقال وجه داخلی</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">انتقال نقدینگی بین صندوق‌ها و حساب‌های بانکی سازمان</p>
              </div>
              <button onClick={() => setShowTransferModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">بستن</button>
            </div>

            <form onSubmit={handleTransferSubmit} className="space-y-4 text-xs font-medium">
              
              {/* Source Account */}
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5 font-sans">حساب مبدا (کاهش موجودی)</label>
                <select
                  value={transferFrom}
                  onChange={(e) => setTransferFrom(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-205 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                  required
                >
                  <option value="">انتخاب حساب مبدا...</option>
                  {treasuryAccounts.map(t => (
                    <option key={t.id} value={t.id}>{t.name} (مانده: {formatMoney(t.balance)})</option>
                  ))}
                </select>
              </div>

              {/* Destination Account */}
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">حساب مقصد (افزایش موجودی)</label>
                <select
                  value={transferTo}
                  onChange={(e) => setTransferTo(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-205 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                  required
                >
                  <option value="">انتخاب حساب مقصد...</option>
                  {treasuryAccounts.filter(t => t.id !== transferFrom).map(t => (
                    <option key={t.id} value={t.id}>{t.name} (مانده: {formatMoney(t.balance)})</option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">مبلغ انتقال ({activeCurrInfo.symbol})</label>
                <input
                  type="number"
                  placeholder="مثال: ۵,۰۰۰,۰۰۰"
                  value={transferAmount || ''}
                  onChange={(e) => setTransferAmount(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-205 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-left text-indigo-600 dark:text-indigo-400"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">توضیحات و بابت انتقال</label>
                <input
                  type="text"
                  placeholder="مثال: واریز به تنخواه گردان دفتر فنی جهت خریدهای جزئی"
                  value={transferDesc}
                  onChange={(e) => setTransferDesc(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-205 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowTransferModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-355 rounded-xl text-xs font-bold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={transferAmount <= 0}
                  className={`
                    px-4 py-2 rounded-xl text-xs font-bold shadow-md transition-all
                    ${transferAmount > 0 
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-600/10' 
                      : 'bg-slate-200 text-slate-400 dark:bg-slate-850 dark:text-slate-655 cursor-not-allowed'}
                  `}
                >
                  تایید و صدور سند انتقال
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Deposit/Withdraw Modal */}
      {showDWModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowDWModal(false)} />
          
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-850 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-855 dark:text-white">واریز یا برداشت نقدی خزانه‌داری</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">افزایش یا کاهش مستقیم موجودی صندوق/بانک منتخب</p>
              </div>
              <button onClick={() => setShowDWModal(false)} className="text-slate-400 hover:text-slate-650 font-bold">بستن</button>
            </div>

            <form onSubmit={handleDWSubmit} className="space-y-4 text-xs font-medium">
              
              {/* Type Toggle */}
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">نوع عملیات نقدی</label>
                <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-950 p-1 rounded-xl border border-slate-205 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setDwType('DEPOSIT')}
                    className={`py-2 rounded-lg text-xs font-bold text-center transition-all ${dwType === 'DEPOSIT' ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/10' : 'text-slate-500'}`}
                  >
                    واریز (افزایش موجودی)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDwType('WITHDRAW')}
                    className={`py-2 rounded-lg text-xs font-bold text-center transition-all ${dwType === 'WITHDRAW' ? 'bg-rose-500 text-white shadow-md shadow-rose-500/10' : 'text-slate-500'}`}
                  >
                    برداشت (کاهش موجودی)
                  </button>
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">مبلغ عملیات ({activeCurrInfo.symbol})</label>
                <input
                  type="number"
                  placeholder="مثال: ۱۰,۰۰۰,۰۰۰"
                  value={dwAmount || ''}
                  onChange={(e) => setDwAmount(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-205 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-left text-indigo-600 dark:text-indigo-400"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">توضیحات بابت رویداد</label>
                <input
                  type="text"
                  placeholder="مثال: واریز سهم سرمایه شرکاء به صندوق"
                  value={dwDesc}
                  onChange={(e) => setDwDesc(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-205 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowDWModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-355 rounded-xl text-xs font-bold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={dwAmount <= 0}
                  className={`
                    px-4 py-2 rounded-xl text-xs font-bold shadow-md transition-all
                    ${dwAmount > 0 
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-600/10' 
                      : 'bg-slate-200 text-slate-400 dark:bg-slate-850 dark:text-slate-655 cursor-not-allowed'}
                  `}
                >
                  ثبت عملیات خزانه‌داری
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
