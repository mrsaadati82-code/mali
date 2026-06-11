import React, { useState } from 'react';
import { 
  Users, 
  CheckSquare, 
  Square
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ExpertSettlement: React.FC = () => {
  const { 
    experts, 
    projectSteps, 
    settlementHistory, 
    settleExpertSteps, 
    payExpertManually,
    treasuryAccounts,
    currencies,
    activeCurrency 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'experts' | 'settle' | 'history'>('experts');
  const [selectedExpertId, setSelectedExpertId] = useState<string>('e1');
  const [selectedSteps, setSelectedSteps] = useState<string[]>([]);
  const [paymentAccount, setPaymentAccount] = useState<string>('t1');
  const [settleDesc, setSettleDesc] = useState('');

  // Manual payment states
  const [manualAmount, setManualAmount] = useState(0);
  const [manualDesc, setManualDesc] = useState('');
  const [showManualModal, setShowManualModal] = useState(false);

  const activeCurrInfo = currencies.find(c => c.code === activeCurrency) || currencies[0];
  
  const formatMoney = (amountInToman: number) => {
    const converted = amountInToman / activeCurrInfo.rateToToman;
    return new Intl.NumberFormat('fa-IR', {
      maximumFractionDigits: activeCurrency === 'USD' || activeCurrency === 'EUR' ? 2 : 0
    }).format(converted) + ' ' + activeCurrInfo.symbol;
  };

  const selectedExpert = experts.find(e => e.id === selectedExpertId);
  const expertPendingSteps = projectSteps.filter(s => s.expertId === selectedExpertId && s.status === 'PENDING');

  // Toggle step selection
  const toggleStepSelection = (stepId: string) => {
    setSelectedSteps(prev => 
      prev.includes(stepId) ? prev.filter(id => id !== stepId) : [...prev, stepId]
    );
  };

  // Select all steps
  const selectAllSteps = () => {
    if (selectedSteps.length === expertPendingSteps.length) {
      setSelectedSteps([]);
    } else {
      setSelectedSteps(expertPendingSteps.map(s => s.id));
    }
  };

  // Perform group settlement
  const handleGroupSettle = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSteps.length === 0) return;

    settleExpertSteps(
      selectedExpertId, 
      selectedSteps, 
      paymentAccount, 
      settleDesc || 'تسویه گروهی مراحل پروژه'
    );

    // Reset states
    setSelectedSteps([]);
    setSettleDesc('');
    setActiveTab('experts');
  };

  // Perform manual payout
  const handleManualPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualAmount <= 0) return;

    payExpertManually(
      selectedExpertId,
      manualAmount,
      paymentAccount,
      manualDesc || 'پرداخت علی‌الحساب'
    );

    setShowManualModal(false);
    setManualAmount(0);
    setManualDesc('');
    setActiveTab('experts');
  };

  return (
    <div className="space-y-6">
      
      {/* Top Navigation Cards */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">تسویه کارشناسان پروژه و پرداخت دستمزد</h2>
            <p className="text-[10px] text-slate-450 dark:text-slate-400 mt-0.5">مدیریت مراحل پروژه، پرداخت‌های دستی علی‌الحساب و صدور خودکار اسناد مالی کارمزدها</p>
          </div>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold w-full md:w-auto">
          <button
            onClick={() => setActiveTab('experts')}
            className={`px-4 py-2 rounded-lg transition-all flex-1 md:flex-none ${activeTab === 'experts' ? 'bg-white text-indigo-600 dark:bg-slate-900 dark:text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
          >
            کارشناسان & مانده
          </button>
          <button
            onClick={() => {
              setActiveTab('settle');
              // Pre-select first expert
              if (experts.length > 0) setSelectedExpertId(experts[0].id);
            }}
            className={`px-4 py-2 rounded-lg transition-all flex-1 md:flex-none ${activeTab === 'settle' ? 'bg-white text-indigo-600 dark:bg-slate-900 dark:text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
          >
            تسویه گروهی مراحل
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-lg transition-all flex-1 md:flex-none ${activeTab === 'history' ? 'bg-white text-indigo-600 dark:bg-slate-900 dark:text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
          >
            تاریخچه پرداخت‌ها
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm">
        
        {/* ==========================================
            TAB 1: EXPERTS LIST & REPORT (گزارش مانده)
            ========================================== */}
        {activeTab === 'experts' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">گزارش مانده حساب کارشناسان</h3>
                <p className="text-[10px] text-slate-450">مجموع دریافتی‌ها، مطالبات معوقه و گام‌های در انتظار تایید مالی</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {experts.map(expert => (
                <div key={expert.id} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-950/20 flex flex-col justify-between hover:shadow-md transition-all">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 font-bold">
                        {expert.name[0]}
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-850 dark:text-white">{expert.name}</h4>
                        <p className="text-[9px] text-slate-400 mt-0.5">{expert.role} • {expert.projectsCount} پروژه فعال</p>
                      </div>
                    </div>
                    <span className="bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 px-2 py-0.5 rounded text-[9px] font-bold">کارشناس مجرب</span>
                  </div>

                  {/* Balance details */}
                  <div className="grid grid-cols-2 gap-4 mt-6 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800/80 text-xs">
                    <div>
                      <span className="block text-[9px] text-slate-400 font-bold">تسویه شده (دریافتی)</span>
                      <span className="font-black text-emerald-600 dark:text-emerald-405">{formatMoney(expert.paidBalance)}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 font-bold">مطالبات منتظر تسویه</span>
                      <span className="font-black text-rose-550 dark:text-rose-400">{formatMoney(expert.pendingBalance)}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-850">
                    <button
                      onClick={() => {
                        setSelectedExpertId(expert.id);
                        setActiveTab('settle');
                      }}
                      disabled={expert.pendingBalance === 0}
                      className={`
                        flex-1 py-1.5 rounded-xl text-[11px] font-bold shadow-sm transition-all text-center
                        ${expert.pendingBalance > 0 
                          ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/10' 
                          : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600 cursor-not-allowed'}
                      `}
                    >
                      تسویه مراحل پروژه
                    </button>
                    <button
                      onClick={() => {
                        setSelectedExpertId(expert.id);
                        setShowManualModal(true);
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-355 rounded-xl text-[11px] font-bold"
                    >
                      پرداخت علی‌الحساب (دستی)
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==========================================
            TAB 2: SMART GROUP SETTLEMENT (تسویه گروهی)
            ========================================== */}
        {activeTab === 'settle' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-4 gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">تسویه گروهی و چندمرحله‌ای کارشناسان</h3>
                <p className="text-[10px] text-slate-450">انتخاب مراحل پروژه تکمیل‌شده جهت پرداخت دستمزد و صدور سند اتوماتیک</p>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs text-slate-400 font-bold whitespace-nowrap">انتخاب کارشناس:</span>
                <select
                  value={selectedExpertId}
                  onChange={(e) => {
                    setSelectedExpertId(e.target.value);
                    setSelectedSteps([]);
                  }}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-950 dark:border-slate-800 dark:text-white"
                >
                  {experts.map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.role.split(' ')[0]})</option>
                  ))}
                </select>
              </div>
            </div>

            {selectedExpert && (
              <form onSubmit={handleGroupSettle} className="space-y-6">
                
                {/* Steps List Table */}
                <div className="border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden">
                  <div className="bg-slate-50 dark:bg-slate-950 p-4 border-b border-slate-200 dark:border-slate-850 flex items-center justify-between text-xs font-extrabold text-slate-800 dark:text-white">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={selectAllSteps}
                        className="text-indigo-600 hover:text-indigo-700"
                        disabled={expertPendingSteps.length === 0}
                      >
                        {selectedSteps.length === expertPendingSteps.length ? 'لغو انتخاب همه' : 'انتخاب همه مراحل'}
                      </button>
                    </div>
                    <span>مراحل در انتظار تایید مالی برای {selectedExpert.name}</span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-850/60 font-semibold text-xs">
                    {expertPendingSteps.map(step => {
                      const isChecked = selectedSteps.includes(step.id);
                      return (
                        <div 
                          key={step.id} 
                          onClick={() => toggleStepSelection(step.id)}
                          className={`
                            p-4 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-850/10 cursor-pointer transition-colors
                            ${isChecked ? 'bg-indigo-50/20 dark:bg-indigo-950/15' : ''}
                          `}
                        >
                          <div className="flex items-center gap-3">
                            {isChecked ? (
                              <CheckSquare className="w-5 h-5 text-indigo-600" />
                            ) : (
                              <Square className="w-5 h-5 text-slate-300 dark:text-slate-700" />
                            )}
                            <div>
                              <span className="font-bold text-slate-900 dark:text-white">{step.stepName}</span>
                              <span className="block text-[9px] text-slate-400 mt-0.5">پروژه: {step.projectName} • تاریخ تکمیل: {step.date}</span>
                            </div>
                          </div>
                          <span className="font-black text-indigo-600 dark:text-indigo-400">{formatMoney(step.amount)}</span>
                        </div>
                      );
                    })}

                    {expertPendingSteps.length === 0 && (
                      <div className="py-12 text-center text-slate-400 dark:text-slate-600">
                        هیچ مرحله پروژه در انتظار تسویه برای این کارشناس ثبت نشده است.
                      </div>
                    )}
                  </div>
                </div>

                {/* Settle Details Form (when steps are selected) */}
                {selectedSteps.length > 0 && (
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/80 space-y-4 animate-in fade-in duration-200">
                    <h4 className="text-xs font-extrabold text-slate-850 dark:text-white">اطلاعات پرداخت و ثبت سند حسابداری</h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-450 mb-1.5">پرداخت از محل حساب/صندوق</label>
                        <select
                          value={paymentAccount}
                          onChange={(e) => setPaymentAccount(e.target.value)}
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                          required
                        >
                          {treasuryAccounts.map(t => (
                            <option key={t.id} value={t.id}>{t.name} (مانده: {formatMoney(t.balance)})</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-455 mb-1.5">توضیحات و بابت سند</label>
                        <input
                          type="text"
                          placeholder="بابت تسویه کامل مراحل پروژه طراحی قالب..."
                          value={settleDesc}
                          onChange={(e) => setSettleDesc(e.target.value)}
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800 gap-4">
                      <div className="flex items-center gap-6 text-xs font-bold">
                        <div>
                          <span className="text-slate-400">تعداد مراحل انتخابی:</span>
                          <span className="mr-1.5 text-slate-900 dark:text-white font-black">{selectedSteps.length} گام</span>
                        </div>
                        <div>
                          <span className="text-slate-400">کل مبلغ پرداختی:</span>
                          <span className="mr-1.5 text-indigo-650 dark:text-indigo-400 font-black">
                            {formatMoney(projectSteps.filter(s => selectedSteps.includes(s.id)).reduce((sum, s) => sum + s.amount, 0))}
                          </span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 active:scale-95 transition-all"
                      >
                        تایید نهایی، پرداخت و صدور خودکار سند
                      </button>
                    </div>
                  </div>
                )}

              </form>
            )}
          </div>
        )}

        {/* ==========================================
            TAB 3: SETTLEMENT HISTORY (تاریخچه پرداخت‌ها)
            ========================================== */}
        {activeTab === 'history' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">تاریخچه تسویه‌حساب‌های کارشناسان</h3>
                <p className="text-[10px] text-slate-450">سوابق پرداخت‌های سیستمی و دستی به تفکیک کارشناسان</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-150 dark:border-slate-850 text-slate-450 font-bold">
                    <th className="p-3 pr-4">نام کارشناس</th>
                    <th className="p-3">تاریخ پرداخت</th>
                    <th className="p-3">روش پرداخت (حساب مبدا)</th>
                    <th className="p-3">توضیحات و بابت</th>
                    <th className="p-3 text-center">شماره سند اتوماتیک</th>
                    <th className="p-3 text-left pl-4">مبلغ پرداختی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-medium">
                  {settlementHistory.map((history) => (
                    <tr key={history.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-850/10">
                      <td className="p-3 pr-4 font-bold text-slate-900 dark:text-white">{history.expertName}</td>
                      <td className="p-3 text-slate-500 font-mono">{history.date}</td>
                      <td className="p-3 text-slate-600 dark:text-slate-355">{history.paymentMethod}</td>
                      <td className="p-3 max-w-[280px] truncate" title={history.description}>{history.description}</td>
                      <td className="p-3 text-center font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {history.voucherId ? `#${history.voucherId.replace(/\D/g, '') || '۱۰۴'}` : '-'}
                      </td>
                      <td className="p-3 text-left pl-4 font-black text-emerald-600 dark:text-emerald-455">
                        {formatMoney(history.amount)}
                      </td>
                    </tr>
                  ))}

                  {settlementHistory.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400 dark:text-slate-600">
                        هیچ پرداخت قبلی ثبت نشده است.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* Manual Payout Modal */}
      {showManualModal && selectedExpert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowManualModal(false)} />
          
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-850 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-850 dark:text-white">پرداخت علی‌الحساب به کارشناس</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">ثبت پرداخت خارج از سیستم تسویه مراحل</p>
              </div>
              <button onClick={() => setShowManualModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">بستن</button>
            </div>

            <form onSubmit={handleManualPay} className="space-y-4 text-xs font-medium">
              <div>
                <span className="block text-[10px] font-bold text-slate-400 mb-1">کارشناس دریافت کننده</span>
                <span className="font-extrabold text-slate-800 dark:text-white">{selectedExpert.name} ({selectedExpert.role})</span>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">مبلغ پرداختی ({activeCurrInfo.symbol})</label>
                <input
                  type="number"
                  placeholder="مثال: ۱۰,۰۰۰,۰۰۰"
                  value={manualAmount || ''}
                  onChange={(e) => setManualAmount(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-indigo-600 dark:text-indigo-400"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">حساب پرداخت‌کننده (بانک/صندوق)</label>
                <select
                  value={paymentAccount}
                  onChange={(e) => setPaymentAccount(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                  required
                >
                  {treasuryAccounts.map(t => (
                    <option key={t.id} value={t.id}>{t.name} (مانده: {formatMoney(t.balance)})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5 font-sans">توضیحات و بابت پرداخت</label>
                <input
                  type="text"
                  placeholder="مثال: علی‌الحساب قرارداد مشاوره شبکه فروردین‌ماه"
                  value={manualDesc}
                  onChange={(e) => setManualDesc(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-355 rounded-xl text-xs font-bold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={manualAmount <= 0}
                  className={`
                    px-4 py-2 rounded-xl text-xs font-bold shadow-md transition-all
                    ${manualAmount > 0 
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-600/10' 
                      : 'bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-650 cursor-not-allowed'}
                  `}
                >
                  ثبت پرداخت و صدور سند خودکار
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
