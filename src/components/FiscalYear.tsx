import React, { useState } from 'react';
import { 
  CalendarDays, 
  Lock, 
  Unlock, 
  Plus, 
  CheckCircle, 
  Clock, 
  ShieldAlert
} from 'lucide-react';
import { useApp, FiscalYear } from '../context/AppContext';

export const FiscalYearModule: React.FC = () => {
  const { 
    fiscalYears, 
    activeFiscalYear, 
    setActiveFiscalYear, 
    createFiscalYear, 
    closeFiscalYear,
    financialLocks,
    toggleFinancialLock
  } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newYearName, setNewYearName] = useState('');
  const [newYearStart, setNewYearStart] = useState('۱۴۰۶/۰۱/۰۱');
  const [newYearEnd, setNewYearEnd] = useState('۱۴۰۶/۱۲/۲۹');

  const [showCloseWizard, setShowCloseWizard] = useState<FiscalYear | null>(null);
  const [wizardStep, setWizardStep] = useState(1);
  const [wizardClosing, setWizardClosing] = useState(false);

  // Lock period form states
  const [lockStart, setLockStart] = useState('۱۴۰۵/۰۱/۰۱');
  const [lockEnd, setLockEnd] = useState('۱۴۰۵/۰۲/۰۱');

  const handleCreateYear = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newYearName) return;
    createFiscalYear(newYearName, newYearStart, newYearEnd);
    setShowAddModal(false);
    setNewYearName('');
  };

  const handleCloseYear = () => {
    if (!showCloseWizard) return;
    setWizardClosing(true);
    
    // Simulate steps
    setTimeout(() => {
      setWizardStep(2); // Voucher generated
      setTimeout(() => {
        setWizardStep(3); // Balances transferred
        setTimeout(() => {
          closeFiscalYear(showCloseWizard.id);
          setWizardClosing(false);
          setShowCloseWizard(null);
          setWizardStep(1);
        }, 1200);
      }, 1200);
    }, 1200);
  };

  const currentLock = financialLocks.find(l => l.fiscalYearId === activeFiscalYear.id) || { isLocked: false, startDate: '', endDate: '' };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">سال‌های مالی، بستن حساب‌ها و قفل دوره‌ها</h2>
            <p className="text-[10px] text-slate-450 dark:text-slate-400 mt-0.5">کنترل چرخه حیات مالی سازمان، بستن دوره‌ها و بستن سال‌های مالی همراه با انتقال آنلاین مانده‌ها</p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 transition-all w-full md:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>ایجاد سال مالی جدید</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Fiscal Years List */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-850">لیست سال‌های مالی شرکت</h3>
          
          <div className="space-y-3">
            {fiscalYears.map((fy) => {
              const isActive = fy.id === activeFiscalYear.id;
              const isOpen = fy.status === 'OPEN';

              return (
                <div 
                  key={fy.id}
                  className={`
                    p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all
                    ${isActive 
                      ? 'border-indigo-600 bg-indigo-50/10 dark:bg-indigo-950/10' 
                      : 'border-slate-200 dark:border-slate-850'}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isOpen ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                      <CalendarDays className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-extrabold text-slate-850 dark:text-white">{fy.name}</h4>
                        {isActive && (
                          <span className="bg-indigo-600 text-white px-1.5 py-0.5 rounded text-[8px] font-bold">سال مالی فعال</span>
                        )}
                      </div>
                      <p className="text-[9px] text-slate-400 mt-1">بازه زمانی: {fy.startDate} الی {fy.endDate}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 justify-end">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isOpen ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}>
                      {isOpen ? 'دوره باز عملیاتی' : 'بسته شده و قطعی'}
                    </span>
                    
                    {!isActive && (
                      <button
                        onClick={() => setActiveFiscalYear(fy)}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-205 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-355 rounded-lg text-[10px] font-bold"
                      >
                        فعال‌سازی
                      </button>
                    )}

                    {isOpen && (
                      <button
                        onClick={() => {
                          setShowCloseWizard(fy);
                          setWizardStep(1);
                        }}
                        className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400 rounded-lg text-[10px] font-bold"
                      >
                        بستن سال مالی
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Financial Locks */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-850">قفل دوره‌های مالی (کنترل ویرایش)</h3>
          
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/80 flex items-start gap-3">
              {currentLock.isLocked ? (
                <Lock className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
              ) : (
                <Unlock className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <h4 className="font-extrabold text-slate-850 dark:text-white">وضعیت قفل سال فعال ({activeFiscalYear.name})</h4>
                {currentLock.isLocked ? (
                  <p className="text-[10px] text-rose-600 dark:text-rose-400 mt-1 leading-relaxed font-bold">
                    دوره از {currentLock.startDate} تا {currentLock.endDate} قفل است. هرگونه ثبت سند جدید یا ویرایش متوقف شده است.
                  </p>
                ) : (
                  <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                    هیچ قفلی روی این دوره مالی فعال نیست. حسابداران می‌توانند اسناد را ثبت و ویرایش کنند.
                  </p>
                )}
              </div>
            </div>

            {/* Toggle Lock Form */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-850">
              <span className="block text-[10px] font-bold text-slate-400">بازه زمانی قفل موقت:</span>
              
              <div className="grid grid-cols-2 gap-2 font-medium">
                <div>
                  <label className="block text-[9px] text-slate-455 mb-1">از تاریخ</label>
                  <input
                    type="text"
                    value={lockStart}
                    onChange={(e) => setLockStart(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1.5 text-[11px] text-center"
                  />
                </div>
                <div>
                  <label className="block text-[9px] text-slate-455 mb-1">تا تاریخ</label>
                  <input
                    type="text"
                    value={lockEnd}
                    onChange={(e) => setLockEnd(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1.5 text-[11px] text-center"
                  />
                </div>
              </div>

              <button
                onClick={() => toggleFinancialLock(lockStart, lockEnd)}
                className={`
                  w-full py-2 rounded-xl text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5
                  ${currentLock.isLocked 
                    ? 'bg-emerald-600 hover:bg-emerald-750 text-white' 
                    : 'bg-rose-500 hover:bg-rose-600 text-white'}
                `}
              >
                {currentLock.isLocked ? (
                  <>
                    <Unlock className="w-4 h-4" />
                    <span>باز کردن قفل دوره مالی</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>فعال کردن قفل موقت دوره</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Create Fiscal Year Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-850 mb-4">
              <h3 className="text-sm font-bold text-slate-855 dark:text-white">ایجاد سال مالی جدید</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">بستن</button>
            </div>

            <form onSubmit={handleCreateYear} className="space-y-4 text-xs font-medium">
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">عنوان سال مالی</label>
                <input
                  type="text"
                  placeholder="مثال: سال مالی ۱۴۰۶"
                  value={newYearName}
                  onChange={(e) => setNewYearName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-455 mb-1.5">تاریخ شروع سال</label>
                  <input
                    type="text"
                    value={newYearStart}
                    onChange={(e) => setNewYearStart(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-center"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-455 mb-1.5">تاریخ پایان سال</label>
                  <input
                    type="text"
                    value={newYearEnd}
                    onChange={(e) => setNewYearEnd(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-center"
                    required
                  />
                </div>
              </div>

              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 rounded-xl flex items-start gap-2 text-[10px] leading-relaxed">
                <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>نکته:</strong> پس از ایجاد سال مالی جدید، می‌توانید با استفاده از «جادوگر بستن سال مالی»، تمام مانده‌های سود و زیانی و ترازنامه‌ای سال قبل را به صورت اتوماتیک به این سال جدید منتقل کنید.
                </span>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-755 dark:text-slate-355 rounded-xl text-xs font-bold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"
                >
                  ثبت و افتتاح سال جدید
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Close Fiscal Year Wizard Modal */}
      {showCloseWizard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" />
          
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-850 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-855 dark:text-white">جادوگر هوشمند بستن سال مالی</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">فرآیند سیستمی بستن حساب‌ها و انتقال آنلاین مانده‌ها</p>
              </div>
              {!wizardClosing && (
                <button onClick={() => setShowCloseWizard(null)} className="text-slate-400 hover:text-slate-600 font-bold">بستن</button>
              )}
            </div>

            <div className="space-y-6 text-xs font-medium text-slate-700 dark:text-slate-300">
              {/* Wizard Steps visualization */}
              <div className="flex items-center justify-between border border-slate-150 dark:border-slate-850 rounded-xl p-3 bg-slate-50 dark:bg-slate-950/20">
                <div className={`flex items-center gap-1.5 ${wizardStep >= 1 ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-400'}`}>
                  <span className="w-5 h-5 rounded-full bg-indigo-600/10 flex items-center justify-center text-[10px]">۱</span>
                  <span>بستن موقت</span>
                </div>
                <div className="h-0.5 w-10 bg-slate-200 dark:bg-slate-800" />
                <div className={`flex items-center gap-1.5 ${wizardStep >= 2 ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-400'}`}>
                  <span className="w-5 h-5 rounded-full bg-indigo-600/10 flex items-center justify-center text-[10px]">۲</span>
                  <span>صدور سند سود/زیان</span>
                </div>
                <div className="h-0.5 w-10 bg-slate-200 dark:bg-slate-800" />
                <div className={`flex items-center gap-1.5 ${wizardStep >= 3 ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-400'}`}>
                  <span className="w-5 h-5 rounded-full bg-indigo-600/10 flex items-center justify-center text-[10px]">۳</span>
                  <span>انتقال مانده‌ها</span>
                </div>
              </div>

              {/* Step 1: Explanation */}
              {wizardStep === 1 && (
                <div className="space-y-3 leading-relaxed text-[11px]">
                  <p>شما در حال آغاز فرآیند بستن <strong>{showCloseWizard.name}</strong> هستید. این اقدام شامل مراحل زیر است:</p>
                  <ul className="list-disc pr-4 space-y-1 text-slate-500">
                    <li>بستن حساب‌های درآمدی و هزینه‌ای موقت و انتقال آنها به سود و زیان جاری.</li>
                    <li>ثبت خودکار سند حسابداری بستن حساب‌های سال {showCloseWizard.name}.</li>
                    <li>افتتاح خودکار سال مالی جدید و ثبت سند افتتاحیه ترازنامه (انتقال دارایی‌ها، بدهی‌ها و حقوق صاحبان سهام).</li>
                  </ul>
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-605 dark:text-amber-400 border border-amber-200/40 font-bold flex items-start gap-2">
                    <ShieldAlert className="w-5 h-5 flex-shrink-0" />
                    <span>پس از بستن سال مالی، کلیه اسناد این سال قفل دائم شده و قابلیت هیچ‌گونه تغییر یا ویرایش را نخواهند داشت.</span>
                  </div>
                </div>
              )}

              {/* Step 2: Processing Voucher */}
              {wizardStep === 2 && (
                <div className="py-6 text-center space-y-3">
                  <Clock className="w-10 h-10 text-indigo-600 animate-spin mx-auto" />
                  <h4 className="font-bold text-slate-850 dark:text-white">در حال صدور خودکار سند بستن حساب‌های موقت...</h4>
                  <p className="text-[10px] text-slate-400">سیستم در حال محاسبه مانده حساب سود و زیان جاری و ثبت آرتیکل‌های معین تراز است.</p>
                </div>
              )}

              {/* Step 3: Carrying Balances */}
              {wizardStep === 3 && (
                <div className="py-6 text-center space-y-3">
                  <CheckCircle className="w-10 h-10 text-emerald-500 animate-bounce mx-auto" />
                  <h4 className="font-bold text-slate-850 dark:text-white">سند بستن صادر شد! در حال انتقال آنلاین مانده‌ها...</h4>
                  <p className="text-[10px] text-slate-400">سیستم در حال ایجاد سال مالی جدید و ثبت سند افتتاحیه ترازنامه است.</p>
                </div>
              )}

              {/* Footer Actions */}
              {wizardStep === 1 && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-end gap-2">
                  <button
                    onClick={() => setShowCloseWizard(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-705 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-355 rounded-xl text-xs font-bold"
                  >
                    انصراف
                  </button>
                  <button
                    onClick={handleCloseYear}
                    disabled={wizardClosing}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10"
                  >
                    شروع فرآیند بستن سال
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
};
