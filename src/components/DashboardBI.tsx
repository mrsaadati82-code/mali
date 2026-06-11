import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Briefcase, 
  Users, 
  Filter, 
  Search, 
  Calendar,
  Layers,
  Sparkles,
  Info
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const DashboardBI: React.FC = () => {
  const { 
    incomesExpenses, 
    projectSteps, 
    costCenters,
    currencies,
    activeCurrency
  } = useApp();

  const [dateFilter, setDateFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // --------------------------------------------------------
  // CURRENCY CONVERSION UTILITY
  // --------------------------------------------------------
  const activeCurrInfo = currencies.find(c => c.code === activeCurrency) || currencies[0];
  
  const formatMoney = (amountInToman: number) => {
    // Convert Toman to active currency
    const converted = amountInToman / activeCurrInfo.rateToToman;
    return new Intl.NumberFormat('fa-IR', {
      maximumFractionDigits: activeCurrency === 'USD' || activeCurrency === 'EUR' ? 2 : 0
    }).format(converted) + ' ' + activeCurrInfo.symbol;
  };

  // Calculate totals in Toman first
  const totalIncome = incomesExpenses
    .filter(ie => ie.type === 'INCOME')
    .reduce((sum, ie) => sum + ie.amount, 0);

  const totalExpense = incomesExpenses
    .filter(ie => ie.type === 'EXPENSE')
    .reduce((sum, ie) => sum + ie.amount, 0);

  const grossProfit = totalIncome - totalExpense;

  const totalReceivables = 750000000; // Mocked from customer balances (company standard)
  const pendingSettlements = projectSteps
    .filter(s => s.status === 'PENDING')
    .reduce((sum, s) => sum + s.amount, 0);

  const debtorProjectsCount = costCenters.filter(cc => cc.type === 'PROJECT').length;

  // --------------------------------------------------------
  // CHART DATA PREPARATION (SVG CHARTS)
  // --------------------------------------------------------
  // Monthly income vs expense data
  const monthlyData = [
    { name: 'فروردین', income: 180000000, expense: 110000000 },
    { name: 'اردیبهشت', income: 240000000, expense: 130000000 },
    { name: 'خرداد', income: 310000000, expense: 170000000 },
    { name: 'تیر', income: 290000000, expense: 190000000 },
    { name: 'مرداد', income: 380000000, expense: 220000000 },
    { name: 'شهریور', income: 440000000, expense: 220000000 }
  ];

  // --------------------------------------------------------
  // RENDERING
  // --------------------------------------------------------
  return (
    <div className="space-y-6">
      
      {/* Upper Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm shadow-slate-100/40">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600">
            <Filter className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">فیلتر هوشمند اطلاعات</h2>
            <p className="text-[10px] text-slate-400 font-medium">محدوده تاریخ و پروژه‌های فعال</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
          {/* Date Filter */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-50 border border-slate-200 dark:bg-slate-950/40 dark:border-slate-800 rounded-xl">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <select 
              value={dateFilter} 
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent border-0 outline-0 text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <option value="all">شش ماهه اخیر</option>
              <option value="3m">سه ماهه اخیر</option>
              <option value="1m">ماه جاری</option>
            </select>
          </div>

          {/* Project Filter */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-50 border border-slate-200 dark:bg-slate-950/40 dark:border-slate-800 rounded-xl">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <select 
              value={projectFilter} 
              onChange={(e) => setProjectFilter(e.target.value)}
              className="bg-transparent border-0 outline-0 text-xs font-semibold text-slate-700 dark:text-slate-300 max-w-[130px]"
            >
              <option value="all">همه پروژه‌ها</option>
              {costCenters.filter(cc => cc.type === 'PROJECT').map(cc => (
                <option key={cc.id} value={cc.id}>{cc.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* KPI Cards (5 required KPI metrics) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* KPI 1: Total Income (درآمد کل) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 h-1.5 w-full bg-emerald-500" />
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-slate-450 dark:text-slate-400">درآمد کل دوره</span>
              <h3 className="text-lg font-extrabold text-slate-800 dark:text-white mt-1.5 tracking-tight">{formatMoney(totalIncome)}</h3>
            </div>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-450">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-[10px] font-bold text-emerald-600">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>۱۸.۴٪ رشد نسبت به قبل</span>
          </div>
        </div>

        {/* KPI 2: Receivables (مطالبات مشتریان) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 h-1.5 w-full bg-amber-500" />
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-slate-450 dark:text-slate-400">مطالبات مشتریان</span>
              <h3 className="text-lg font-extrabold text-slate-800 dark:text-white mt-1.5 tracking-tight">{formatMoney(totalReceivables)}</h3>
            </div>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-450">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-[10px] font-bold text-amber-600">
            <Info className="w-3.5 h-3.5" />
            <span>۲ پروژه در وضعیت تسویه نهایی</span>
          </div>
        </div>

        {/* KPI 3: Expert Settlements (تسویه‌های کارشناسان) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 h-1.5 w-full bg-indigo-500" />
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-slate-450 dark:text-slate-400">تسویه کارشناسان</span>
              <h3 className="text-lg font-extrabold text-slate-800 dark:text-white mt-1.5 tracking-tight">{formatMoney(pendingSettlements)}</h3>
            </div>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-450">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-[10px] font-bold text-slate-500 dark:text-slate-400">
            <span>{projectSteps.filter(s => s.status === 'PENDING').length} گام پروژه در صف تسویه</span>
          </div>
        </div>

        {/* KPI 4: Gross Profit (سود ناخالص) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 h-1.5 w-full bg-blue-500" />
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-slate-450 dark:text-slate-400">سود ناخالص</span>
              <h3 className="text-lg font-extrabold text-slate-800 dark:text-white mt-1.5 tracking-tight">{formatMoney(grossProfit)}</h3>
            </div>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-450">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-[10px] font-bold text-emerald-600">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>حاشیه سود سودآور ۵۵٪</span>
          </div>
        </div>

        {/* KPI 5: Debtor Projects (پروژه‌های بدهکار) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 h-1.5 w-full bg-rose-500" />
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-slate-450 dark:text-slate-400">پروژه‌های بدهکار</span>
              <h3 className="text-lg font-extrabold text-slate-800 dark:text-white mt-1.5 tracking-tight">{debtorProjectsCount} پروژه</h3>
            </div>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-450">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-[10px] font-bold text-rose-600">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>نیاز به پیگیری و دریافت وجه</span>
          </div>
        </div>

      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: Interactive SVG Line Chart (درآمد و هزینه ماهانه) */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">نمودار روند درآمد و هزینه</h3>
              <p className="text-[10px] text-slate-450 dark:text-slate-450 mt-0.5">مقایسه جریان ورودی و خروجی نقدینگی در ۶ ماه گذشته</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-indigo-600" />
                <span className="text-slate-650 dark:text-slate-300">درآمد</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                <span className="text-slate-650 dark:text-slate-300">هزینه</span>
              </div>
            </div>
          </div>

          {/* SVG Line Chart */}
          <div className="w-full h-64 relative">
            <svg viewBox="0 0 600 240" className="w-full h-full overflow-visible">
              {/* Grid Lines */}
              <line x1="40" y1="30" x2="560" y2="30" stroke="#f1f5f9" strokeDasharray="4 4" className="dark:stroke-slate-800/40" />
              <line x1="40" y1="80" x2="560" y2="80" stroke="#f1f5f9" strokeDasharray="4 4" className="dark:stroke-slate-800/40" />
              <line x1="40" y1="130" x2="560" y2="130" stroke="#f1f5f9" strokeDasharray="4 4" className="dark:stroke-slate-800/40" />
              <line x1="40" y1="180" x2="560" y2="180" stroke="#f1f5f9" strokeDasharray="4 4" className="dark:stroke-slate-800/40" />
              <line x1="40" y1="210" x2="560" y2="210" stroke="#e2e8f0" className="dark:stroke-slate-800" />

              {/* Y Axis Labels */}
              <text x="30" y="35" textAnchor="end" className="text-[9px] font-bold fill-slate-400">۵۰۰ م</text>
              <text x="30" y="85" textAnchor="end" className="text-[9px] font-bold fill-slate-400">۳۵۰ م</text>
              <text x="30" y="135" textAnchor="end" className="text-[9px] font-bold fill-slate-400">۲۰۰ م</text>
              <text x="30" y="185" textAnchor="end" className="text-[9px] font-bold fill-slate-400">۱۰۰ م</text>
              <text x="30" y="214" textAnchor="end" className="text-[9px] font-bold fill-slate-400">۰</text>

              {/* X Axis Labels */}
              {monthlyData.map((d, idx) => {
                const x = 70 + idx * 90;
                return (
                  <text key={idx} x={x} y="230" textAnchor="middle" className="text-[10px] font-bold fill-slate-500 dark:fill-slate-400">
                    {d.name}
                  </text>
                );
              })}

              {/* Income Line & Area */}
              {/* Path calculation: y_coord = 210 - (val / 500M) * 180 */}
              <path
                d={`M 70,${210 - (180/500)*180} 
                   L 160,${210 - (240/500)*180} 
                   L 250,${210 - (310/500)*180} 
                   L 340,${210 - (290/500)*180} 
                   L 430,${210 - (380/500)*180} 
                   L 520,${210 - (440/500)*180}`}
                fill="none"
                stroke="rgb(79, 70, 229)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={`M 70,${210 - (180/500)*180} 
                   L 160,${210 - (240/500)*180} 
                   L 250,${210 - (310/500)*180} 
                   L 340,${210 - (290/500)*180} 
                   L 430,${210 - (380/500)*180} 
                   L 520,${210 - (440/500)*180}
                   L 520,210 L 70,210 Z`}
                fill="url(#incomeGradient)"
                opacity="0.1"
              />

              {/* Expense Line */}
              <path
                d={`M 70,${210 - (110/500)*180} 
                   L 160,${210 - (130/500)*180} 
                   L 250,${210 - (170/500)*180} 
                   L 340,${210 - (190/500)*180} 
                   L 430,${210 - (220/500)*180} 
                   L 520,${210 - (220/500)*180}`}
                fill="none"
                stroke="rgb(244, 63, 94)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1"
              />

              {/* Data Points (Dots) */}
              {monthlyData.map((d, idx) => {
                const x = 70 + idx * 90;
                const yInc = 210 - (d.income / 500) * 180;
                const yExp = 210 - (d.expense / 500) * 180;
                return (
                  <g key={idx}>
                    <circle cx={x} cy={yInc} r="4" fill="rgb(79, 70, 229)" stroke="white" strokeWidth="1.5" className="cursor-pointer hover:r-6 transition-all" />
                    <circle cx={x} cy={yExp} r="4" fill="rgb(244, 63, 94)" stroke="white" strokeWidth="1.5" className="cursor-pointer hover:r-6 transition-all" />
                  </g>
                );
              })}

              {/* Gradients */}
              <defs>
                <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgb(79, 70, 229)" />
                  <stop offset="100%" stopColor="rgb(79, 70, 229)" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Chart 2: Donut Chart (توزیع دارایی‌ها در خزانه‌داری) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-1.5">موجودی نقدینگی خزانه‌داری</h3>
          <p className="text-[10px] text-slate-450 dark:text-slate-450 mb-6">سهم موجودی هر صندوق یا حساب بانکی از کل نقدینگی</p>

          <div className="flex flex-col items-center justify-center h-48 relative">
            {/* SVG Donut Chart */}
            <svg viewBox="0 0 160 160" className="w-40 h-40">
              {/* Background circle */}
              <circle cx="80" cy="80" r="55" fill="none" stroke="#f1f5f9" strokeWidth="16" className="dark:stroke-slate-800" />
              {/* Bank Saman (35%) */}
              <circle cx="80" cy="80" r="55" fill="none" stroke="#4f46e5" strokeWidth="16" strokeDasharray="121 346" strokeDashoffset="0" className="transition-all" />
              {/* Bank Melli (45%) */}
              <circle cx="80" cy="80" r="55" fill="none" stroke="#10b981" strokeWidth="16" strokeDasharray="155 346" strokeDashoffset="-121" className="transition-all" />
              {/* Central Cash (20%) */}
              <circle cx="80" cy="80" r="55" fill="none" stroke="#f59e0b" strokeWidth="16" strokeDasharray="70 346" strokeDashoffset="-276" className="transition-all" />
            </svg>

            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-2xs font-bold text-slate-400">کل موجودی نقد</span>
              <span className="text-sm font-black text-slate-800 dark:text-white mt-0.5">{formatMoney(670000000)}</span>
            </div>
          </div>

          <div className="mt-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                <span className="text-slate-600 dark:text-slate-305">بانک سامان</span>
              </div>
              <span className="font-bold text-slate-800 dark:text-white">{formatMoney(230000000)} (۳۵٪)</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-slate-600 dark:text-slate-305">بانک ملی</span>
              </div>
              <span className="font-bold text-slate-800 dark:text-white">{formatMoney(320000000)} (۴۸٪)</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-slate-600 dark:text-slate-305">صندوق مرکزی</span>
              </div>
              <span className="font-bold text-slate-800 dark:text-white">{formatMoney(120000000)} (۱۷٪)</span>
            </div>
          </div>
        </div>

      </div>

      {/* Tables Section: Debtor Clients & Project Balances */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Table 1: Debtor Customers (لیست بدهکاران تجاری) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">لیست مشتریان بدهکار</h3>
              <p className="text-[10px] text-slate-450 mt-0.5">مطالبات سررسید شده تجاری مشتریان پروژه‌ها</p>
            </div>
            <div className="relative">
              <Search className="absolute right-3 top-2 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text" 
                placeholder="جستجوی مشتری..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-40 bg-slate-50 border border-slate-200 rounded-xl pr-8 pl-3 py-1.5 text-2xs font-semibold text-slate-700 dark:bg-slate-950 dark:border-slate-800 dark:text-white outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 font-bold">
                  <th className="pb-3 pr-2">نام مشتری</th>
                  <th className="pb-3 text-center">پروژه مرتبط</th>
                  <th className="pb-3 text-left">مانده بدهی</th>
                  <th className="pb-3 text-left pl-2">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/60 dark:divide-slate-850/40 font-medium">
                <tr className="hover:bg-slate-50/55 dark:hover:bg-slate-850/10">
                  <td className="py-3.5 pr-2 font-bold text-slate-850 dark:text-white">شرکت ملی نفت ایران</td>
                  <td className="py-3.5 text-center text-slate-500">پرتال خدمات جامع نفت</td>
                  <td className="py-3.5 text-left font-black text-rose-500">{formatMoney(450000000)}</td>
                  <td className="py-3.5 text-left pl-2">
                    <span className="bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 px-2 py-0.5 rounded text-[10px] font-bold">بدهکار فعال</span>
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/55 dark:hover:bg-slate-850/10">
                  <td className="py-3.5 pr-2 font-bold text-slate-850 dark:text-white">شرکت داده‌پردازی آریا</td>
                  <td className="py-3.5 text-center text-slate-500">پلتفرم مدیریت زنجیره تامین</td>
                  <td className="py-3.5 text-left font-black text-rose-500">{formatMoney(300000000)}</td>
                  <td className="py-3.5 text-left pl-2">
                    <span className="bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 px-2 py-0.5 rounded text-[10px] font-bold">بدهکار فعال</span>
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/55 dark:hover:bg-slate-850/10">
                  <td className="py-3.5 pr-2 font-bold text-slate-850 dark:text-white">آژانس هواپیمایی پارس</td>
                  <td className="py-3.5 text-center text-slate-500">وب‌سایت رزرو آنلاین پرواز</td>
                  <td className="py-3.5 text-left font-black text-slate-400">{formatMoney(0)}</td>
                  <td className="py-3.5 text-left pl-2">
                    <span className="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold">تسویه شده</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 2: Project Balance (مانده هر پروژه) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">سود و زیان پروژه‌ها (مراکز هزینه)</h3>
              <p className="text-[10px] text-slate-450 mt-0.5">درآمد و هزینه‌های تخصیص یافته به تفکیک پروژه‌ها</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Project 1: Portal Naft */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold text-slate-800 dark:text-white">پروژه پرتال نفت و گاز</span>
                <span className="font-semibold text-emerald-500">سودآور + {formatMoney(105000000)}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                <div className="h-full bg-emerald-500" style={{ width: '70%' }} />
                <div className="h-full bg-rose-500" style={{ width: '30%' }} />
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                <span>پیش‌پرداخت دریافت شده: {formatMoney(150000000)}</span>
                <span>هزینه کارشناسان: {formatMoney(45000000)}</span>
              </div>
            </div>

            {/* Project 2: Hamahang Pro */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold text-slate-800 dark:text-white">پروژه افزونه هماهنگ پرو</span>
                <span className="font-semibold text-emerald-500">سودآور + {formatMoney(8000000)}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                <div className="h-full bg-emerald-500" style={{ width: '55%' }} />
                <div className="h-full bg-rose-500" style={{ width: '45%' }} />
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                <span>فروش لایسنس: {formatMoney(45000000)}</span>
                <span>هزینه و دستمزدها: {formatMoney(37000000)}</span>
              </div>
            </div>

            {/* Project 3: Cloud Support */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold text-slate-800 dark:text-white">پشتیبانی سرورهای ابری</span>
                <span className="font-semibold text-rose-550 dark:text-rose-400">زیان‌ده - {formatMoney(32000000)}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                <div className="h-full bg-emerald-500" style={{ width: '20%' }} />
                <div className="h-full bg-rose-500" style={{ width: '80%' }} />
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                <span>کل دریافتی: {formatMoney(0)}</span>
                <span>هزینه سرور + کارشناس: {formatMoney(32000000)}</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
