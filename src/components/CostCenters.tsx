import React, { useState } from 'react';
import { 
  ArrowLeftRight, 
  Plus
} from 'lucide-react';
import { useApp, CostCenter } from '../context/AppContext';

export const CostCenters: React.FC = () => {
  const { costCenters, addCostCenter, incomesExpenses, experts, currencies, activeCurrency } = useApp();
  const [activeReportTab, setActiveReportTab] = useState<'project' | 'customer' | 'expert' | 'service'>('project');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<CostCenter['type']>('PROJECT');
  const [newCode, setNewCode] = useState('');
  const [newBudget, setNewBudget] = useState(0);

  const activeCurrInfo = currencies.find(c => c.code === activeCurrency) || currencies[0];
  
  const formatMoney = (amountInToman: number) => {
    const converted = amountInToman / activeCurrInfo.rateToToman;
    return new Intl.NumberFormat('fa-IR', {
      maximumFractionDigits: activeCurrency === 'USD' || activeCurrency === 'EUR' ? 2 : 0
    }).format(converted) + ' ' + activeCurrInfo.symbol;
  };

  const handleAddCenter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newCode) return;
    addCostCenter(newName, newType, newCode, newBudget);
    setShowAddModal(false);
    setNewName('');
    setNewCode('');
    setNewBudget(0);
  };

  // ==========================================
  // PROFITABILITY CALCULATIONS
  // ==========================================
  
  // 1. Project Profitability
  const projectProfitability = costCenters
    .filter(cc => cc.type === 'PROJECT')
    .map(cc => {
      // Revenues tagged to this project
      const revenue = incomesExpenses
        .filter(ie => ie.type === 'INCOME' && ie.projectId === cc.id)
        .reduce((sum, ie) => sum + ie.amount, 0);

      // Expenses tagged to this project
      const expense = incomesExpenses
        .filter(ie => ie.type === 'EXPENSE' && ie.projectId === cc.id)
        .reduce((sum, ie) => sum + ie.amount, 0);

      const net = revenue - expense;
      const margin = revenue > 0 ? (net / revenue) * 100 : -100;

      return {
        id: cc.id,
        name: cc.name,
        code: cc.code,
        budget: cc.budget || 0,
        revenue,
        expense,
        net,
        margin
      };
    });

  // 2. Customer Profitability (Mocked with realistic numbers)
  const customerProfitability = [
    { name: 'شرکت ملی نفت ایران', revenue: 450000000, cost: 45000000, net: 405000000, margin: 90 },
    { name: 'شرکت داده‌پردازی آریا', revenue: 300000000, cost: 28000000, net: 272000000, margin: 90 },
    { name: 'آژانس هواپیمایی پارس', revenue: 150000000, cost: 32000000, net: 118000000, margin: 78 }
  ];

  // 3. Expert Profitability (ROI)
  const expertProfitability = experts.map(exp => {
    // How much project budget they worked on (weighted roughly)
    const revenueShare = exp.projectsCount * 65000000; 
    const cost = exp.paidBalance + exp.pendingBalance;
    const net = revenueShare - cost;
    const roi = cost > 0 ? (net / cost) * 100 : 0;

    return {
      name: exp.name,
      role: exp.role,
      revenueShare,
      cost,
      net,
      roi
    };
  });

  // 4. Service Profitability
  const serviceProfitability = [
    { name: 'توسعه وب و پرتال سفارشی', revenue: 180000000, cost: 45000000, net: 135000000, margin: 75 },
    { name: 'طراحی افزونه‌های اختصاصی وردپرس', revenue: 45000000, cost: 37000000, net: 8000000, margin: 17 },
    { name: 'مشاوره امنیت و پشتیبانی ابری', revenue: 85000000, cost: 32000000, net: 53000000, margin: 62 }
  ];

  return (
    <div className="space-y-6">
      
      {/* Top Summary & Actions */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600">
            <ArrowLeftRight className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">مراکز هزینه، درآمد و سودآوری پروژه‌ها</h2>
            <p className="text-[10px] text-slate-450 dark:text-slate-400 mt-0.5">تخصیص هزینه‌ها به پروژه‌ها، تیم‌ها و واحدها و تحلیل دقیق سودآوری کارشناسان و خدمات</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all w-full md:w-auto justify-center"
          >
            <Plus className="w-4 h-4" />
            <span>تعریف مرکز هزینه جدید</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Directory & BI Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Cost Centers List (Directory) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white pb-3 border-b border-slate-105 dark:border-slate-850">ساختار مراکز هزینه & درآمد</h3>
          
          <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
            {costCenters.map((cc) => {
              const types = {
                PROJECT: { label: 'پروژه', style: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400' },
                UNIT: { label: 'واحد سازمانی', style: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400' },
                TEAM: { label: 'تیم فنی', style: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400' },
                BRANCH: { label: 'شعبه', style: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' }
              };
              const t = types[cc.type] || types.PROJECT;

              return (
                <div key={cc.id} className="p-3.5 rounded-xl border border-slate-150 dark:border-slate-850 flex items-center justify-between hover:bg-slate-50/20 transition-all">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-slate-500 font-bold">
                      {cc.name[0]}
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-850 dark:text-white">{cc.name}</h4>
                      <span className="font-mono text-[9px] text-slate-400">کد: {cc.code}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${t.style}`}>
                      {t.label}
                    </span>
                    {cc.budget ? (
                      <span className="text-[10px] text-slate-450 font-bold">بودجه: {formatMoney(cc.budget)}</span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Profitability Reports (BI) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-105 dark:border-slate-850 pb-4 gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">گزارش‌های تفصیلی سودآوری (Profitability BI)</h3>
              <p className="text-[10px] text-slate-450">تحلیل حاشیه سود و سودآوری پروژه‌ها، مشتریان و سرویس‌ها</p>
            </div>
            
            <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-950 p-0.5 rounded-xl border border-slate-200 dark:border-slate-800 text-2xs font-bold w-full sm:w-auto">
              <button
                onClick={() => setActiveReportTab('project')}
                className={`px-3 py-1.5 rounded-lg transition-all ${activeReportTab === 'project' ? 'bg-white text-indigo-600 dark:bg-slate-900 dark:text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                پروژه‌ها
              </button>
              <button
                onClick={() => setActiveReportTab('customer')}
                className={`px-3 py-1.5 rounded-lg transition-all ${activeReportTab === 'customer' ? 'bg-white text-indigo-600 dark:bg-slate-900 dark:text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                مشتریان
              </button>
              <button
                onClick={() => setActiveReportTab('expert')}
                className={`px-3 py-1.5 rounded-lg transition-all ${activeReportTab === 'expert' ? 'bg-white text-indigo-600 dark:bg-slate-900 dark:text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                کارشناسان
              </button>
              <button
                onClick={() => setActiveReportTab('service')}
                className={`px-3 py-1.5 rounded-lg transition-all ${activeReportTab === 'service' ? 'bg-white text-indigo-600 dark:bg-slate-900 dark:text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                خدمات
              </button>
            </div>
          </div>

          {/* REPORT 1: PROJECT PROFITABILITY */}
          {activeReportTab === 'project' && (
            <div className="overflow-x-auto animate-in fade-in duration-150">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-150 dark:border-slate-850 text-slate-450 font-bold">
                    <th className="p-3 pr-4">پروژه (مرکز هزینه)</th>
                    <th className="p-3 text-left">درآمد حاصله</th>
                    <th className="p-3 text-left">هزینه‌های مستقیم</th>
                    <th className="p-3 text-left">سود ناخالص</th>
                    <th className="p-3 text-left pl-4">حاشیه سود</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-medium">
                  {projectProfitability.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/20">
                      <td className="p-3 pr-4">
                        <span className="font-bold text-slate-850 dark:text-white block">{p.name}</span>
                        <span className="text-[9px] text-slate-400 font-mono">کد: {p.code}</span>
                      </td>
                      <td className="p-3 text-left font-black text-emerald-600 dark:text-emerald-455">
                        {formatMoney(p.revenue)}
                      </td>
                      <td className="p-3 text-left font-black text-rose-600">
                        {formatMoney(p.expense)}
                      </td>
                      <td className={`p-3 text-left font-black ${p.net >= 0 ? 'text-indigo-650 dark:text-indigo-400' : 'text-rose-600'}`}>
                        {formatMoney(p.net)}
                      </td>
                      <td className="p-3 text-left pl-4 font-bold">
                        <span className={`px-2 py-0.5 rounded text-[10px] ${p.margin >= 50 ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30' : p.margin > 0 ? 'bg-amber-50 text-amber-605 dark:bg-amber-950/30' : 'bg-rose-50 text-rose-600'}`}>
                          {p.margin.toFixed(0)}٪
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* REPORT 2: CUSTOMER PROFITABILITY */}
          {activeReportTab === 'customer' && (
            <div className="overflow-x-auto animate-in fade-in duration-150">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-150 dark:border-slate-850 text-slate-455 font-bold">
                    <th className="p-3 pr-4">نام مشتری تجاری</th>
                    <th className="p-3 text-left">کل حجم قراردادها</th>
                    <th className="p-3 text-left">هزینه‌های کارمزد</th>
                    <th className="p-3 text-left">سود خالص</th>
                    <th className="p-3 text-left pl-4">حاشیه سود</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-medium">
                  {customerProfitability.map((cust, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/20">
                      <td className="p-3 pr-4 font-bold text-slate-855 dark:text-white">{cust.name}</td>
                      <td className="p-3 text-left font-black text-emerald-600 dark:text-emerald-455">
                        {formatMoney(cust.revenue)}
                      </td>
                      <td className="p-3 text-left font-black text-rose-600">
                        {formatMoney(cust.cost)}
                      </td>
                      <td className="p-3 text-left font-black text-indigo-650 dark:text-indigo-450">
                        {formatMoney(cust.net)}
                      </td>
                      <td className="p-3 text-left pl-4 font-bold">
                        <span className="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 px-2 py-0.5 rounded text-[10px]">
                          {cust.margin}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* REPORT 3: EXPERT PROFITABILITY (ROI) */}
          {activeReportTab === 'expert' && (
            <div className="overflow-x-auto animate-in fade-in duration-150">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-150 dark:border-slate-850 text-slate-455 font-bold">
                    <th className="p-3 pr-4">نام کارشناس</th>
                    <th className="p-3 text-left">سهم درآمد حاصله</th>
                    <th className="p-3 text-left">کل دستمزد دریافتی</th>
                    <th className="p-3 text-left">ارزش افزوده (خالص)</th>
                    <th className="p-3 text-left pl-4">نرخ بازگشت (ROI)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-medium">
                  {expertProfitability.map((exp, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/20">
                      <td className="p-3 pr-4">
                        <span className="font-bold text-slate-855 dark:text-white block">{exp.name}</span>
                        <span className="text-[9px] text-slate-400 mt-0.5">{exp.role}</span>
                      </td>
                      <td className="p-3 text-left font-black text-emerald-600 dark:text-emerald-455">
                        {formatMoney(exp.revenueShare)}
                      </td>
                      <td className="p-3 text-left font-black text-rose-600">
                        {formatMoney(exp.cost)}
                      </td>
                      <td className="p-3 text-left font-black text-indigo-655 dark:text-indigo-400">
                        {formatMoney(exp.net)}
                      </td>
                      <td className="p-3 text-left pl-4 font-bold">
                        <span className="bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 px-2 py-0.5 rounded text-[10px]">
                          +{exp.roi.toFixed(0)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* REPORT 4: SERVICE PROFITABILITY */}
          {activeReportTab === 'service' && (
            <div className="overflow-x-auto animate-in fade-in duration-150">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-150 dark:border-slate-850 text-slate-455 font-bold">
                    <th className="p-3 pr-4">عنوان سرویس / خط تجاری</th>
                    <th className="p-3 text-left">کل درآمد</th>
                    <th className="p-3 text-left">هزینه‌های مستقیم</th>
                    <th className="p-3 text-left">سود خالص</th>
                    <th className="p-3 text-left pl-4">حاشیه سود</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 font-medium">
                  {serviceProfitability.map((serv, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/20">
                      <td className="p-3 pr-4 font-bold text-slate-855 dark:text-white">{serv.name}</td>
                      <td className="p-3 text-left font-black text-emerald-600 dark:text-emerald-455">
                        {formatMoney(serv.revenue)}
                      </td>
                      <td className="p-3 text-left font-black text-rose-600">
                        {formatMoney(serv.cost)}
                      </td>
                      <td className="p-3 text-left font-black text-indigo-650 dark:text-indigo-450">
                        {formatMoney(serv.net)}
                      </td>
                      <td className="p-3 text-left pl-4 font-bold">
                        <span className={`px-2 py-0.5 rounded text-[10px] ${serv.margin >= 50 ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30' : 'bg-amber-50 text-amber-600'}`}>
                          {serv.margin}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

      </div>

      {/* Add Cost Center Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-205 dark:border-slate-800 shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-850 mb-4">
              <h3 className="text-sm font-bold text-slate-855 dark:text-white">تعریف مرکز هزینه & درآمد جدید</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">بستن</button>
            </div>

            <form onSubmit={handleAddCenter} className="space-y-4 text-xs font-medium">
              
              {/* Type */}
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">دسته‌بندی مرکز</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as CostCenter['type'])}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                  required
                >
                  <option value="PROJECT">پروژه (مرکز سود و هزینه)</option>
                  <option value="UNIT">واحد سازمانی / دپارتمان</option>
                  <option value="TEAM">تیم فنی / تخصصی</option>
                  <option value="BRANCH">شعبه جغرافیایی</option>
                </select>
              </div>

              {/* Code */}
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">کد مرکز (حروف و عدد)</label>
                <input
                  type="text"
                  placeholder="مثال: PRJ-HAM-02"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-right"
                  required
                />
              </div>

              {/* Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">نام مرکز هزینه</label>
                <input
                  type="text"
                  placeholder="مثال: پروژه وب‌سایت هما"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                  required
                />
              </div>

              {/* Budget */}
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">بودجه مصوب (اختیاری - {activeCurrInfo.symbol})</label>
                <input
                  type="number"
                  placeholder="مثال: ۱۵۰,۰۰۰,۰۰۰"
                  value={newBudget || ''}
                  onChange={(e) => setNewBudget(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-left text-indigo-650"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-705 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-355 rounded-xl text-xs font-bold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"
                >
                  ثبت مرکز جدید
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
