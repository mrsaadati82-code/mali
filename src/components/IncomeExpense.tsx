import React, { useState } from 'react';
import { 
  DollarSign, 
  Plus, 
  Search, 
  Filter, 
  ArrowUpRight, 
  ArrowDownRight, 
  Layers
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const IncomeExpense: React.FC = () => {
  const { 
    incomesExpenses, 
    addIncomeExpense, 
    categories, 
    costCenters, 
    treasuryAccounts,
    currencies,
    activeCurrency
  } = useApp();

  const [typeFilter, setTypeFilter] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newType, setNewType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState(0);
  const [newCategory, setNewCategory] = useState('');
  const [newProjectId, setNewProjectId] = useState('');
  const [newBankAccountId, setNewBankAccountId] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const activeCurrInfo = currencies.find(c => c.code === activeCurrency) || currencies[0];
  
  const formatMoney = (amountInToman: number) => {
    const converted = amountInToman / activeCurrInfo.rateToToman;
    return new Intl.NumberFormat('fa-IR', {
      maximumFractionDigits: activeCurrency === 'USD' || activeCurrency === 'EUR' ? 2 : 0
    }).format(converted) + ' ' + activeCurrInfo.symbol;
  };

  // Filter items
  const filteredItems = incomesExpenses.filter(item => {
    const matchesType = typeFilter === 'ALL' || item.type === typeFilter;
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchesProject = projectFilter === 'all' || item.projectId === projectFilter;
    const matchesSearch = item.title.includes(search) || item.description.includes(search);
    return matchesType && matchesCategory && matchesProject && matchesSearch;
  });

  // Calculate stats for filtered items
  const filteredIncome = filteredItems.filter(i => i.type === 'INCOME').reduce((sum, i) => sum + i.amount, 0);
  const filteredExpense = filteredItems.filter(i => i.type === 'EXPENSE').reduce((sum, i) => sum + i.amount, 0);
  const netCashFlow = filteredIncome - filteredExpense;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || newAmount <= 0 || !newCategory || !newBankAccountId) {
      alert('لطفاً تمامی فیلدهای الزامی را پر کنید.');
      return;
    }

    addIncomeExpense({
      type: newType,
      title: newTitle,
      amount: newAmount,
      currency: activeCurrency,
      date: new Date().toLocaleDateString('fa-IR'),
      category: newCategory,
      projectId: newProjectId || undefined,
      costCenterId: newProjectId || undefined,
      accountId: newType === 'INCOME' ? 'a5' : 'a6_2', // dynamic mapping to revenue/expense
      bankAccountId: newBankAccountId,
      description: newDesc
    });

    setShowAddModal(false);
    setNewTitle('');
    setNewAmount(0);
    setNewCategory('');
    setNewProjectId('');
    setNewBankAccountId('');
    setNewDesc('');
  };

  return (
    <div className="space-y-6">
      
      {/* Visual Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Total Incomes */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400">کل درآمدهای ثبت‌شده</span>
            <h3 className="text-base font-black text-slate-850 dark:text-white mt-1">{formatMoney(filteredIncome)}</h3>
            <span className="text-[9px] text-emerald-500 font-semibold mt-1 block">جریان ورودی وجوه نقد</span>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        {/* Total Expenses */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400">کل هزینه‌های ثبت‌شده</span>
            <h3 className="text-base font-black text-slate-850 dark:text-white mt-1">{formatMoney(filteredExpense)}</h3>
            <span className="text-[9px] text-rose-500 font-semibold mt-1 block">جریان خروجی وجوه نقد</span>
          </div>
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400">
            <ArrowDownRight className="w-5 h-5" />
          </div>
        </div>

        {/* Net Flow */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400">خالص جریان نقدینگی (سود)</span>
            <h3 className={`text-base font-black mt-1 ${netCashFlow >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-rose-600'}`}>
              {formatMoney(netCashFlow)}
            </h3>
            <span className="text-[9px] text-slate-400 font-semibold mt-1 block">تفاوت نقدینگی ورودی و خروجی</span>
          </div>
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Advanced Filter Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm">
        
        {/* Search */}
        <div className="relative w-full md:w-64">
          <Search className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="جستجو در عنوان یا توضیحات..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2 text-xs font-semibold text-slate-700 dark:bg-slate-950 dark:border-slate-800 dark:text-white outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          {/* Type */}
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 dark:bg-slate-950/40 dark:border-slate-800 p-0.5 rounded-xl text-xs font-bold">
            <button 
              onClick={() => setTypeFilter('ALL')} 
              className={`px-3 py-1.5 rounded-lg ${typeFilter === 'ALL' ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-800'}`}
            >
              همه
            </button>
            <button 
              onClick={() => setTypeFilter('INCOME')} 
              className={`px-3 py-1.5 rounded-lg ${typeFilter === 'INCOME' ? 'bg-white text-emerald-600 shadow-sm dark:bg-slate-900 dark:text-emerald-400' : 'text-slate-500 hover:text-slate-800'}`}
            >
              درآمد
            </button>
            <button 
              onClick={() => setTypeFilter('EXPENSE')} 
              className={`px-3 py-1.5 rounded-lg ${typeFilter === 'EXPENSE' ? 'bg-white text-rose-600 shadow-sm dark:bg-slate-900 dark:text-rose-400' : 'text-slate-500 hover:text-slate-800'}`}
            >
              هزینه
            </button>
          </div>

          {/* Category */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-50 border border-slate-200 dark:bg-slate-950/40 dark:border-slate-800 rounded-xl">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-transparent border-0 outline-0 text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <option value="all">همه دسته‌بندی‌ها</option>
              {[...categories.income, ...categories.expense].map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Project */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-50 border border-slate-200 dark:bg-slate-950/40 dark:border-slate-800 rounded-xl">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="bg-transparent border-0 outline-0 text-xs font-semibold text-slate-700 dark:text-slate-300 max-w-[120px]"
            >
              <option value="all">همه پروژه‌ها</option>
              {costCenters.filter(cc => cc.type === 'PROJECT').map(cc => (
                <option key={cc.id} value={cc.id}>{cc.name}</option>
              ))}
            </select>
          </div>

          {/* Add Entry Button */}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت درآمد/هزینه جدید</span>
          </button>
        </div>
      </div>

      {/* Items Grid/List Table */}
      <div className="bg-white rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-150 dark:border-slate-850 text-slate-400 font-bold">
                <th className="p-4 pr-6">عنوان تراکنش</th>
                <th className="p-4">دسته‌بندی</th>
                <th className="p-4">تاریخ</th>
                <th className="p-4">حساب بانکی/صندوق</th>
                <th className="p-4">پروژه مرتبط (مرکز هزینه)</th>
                <th className="p-4 text-center">سند حسابداری</th>
                <th className="p-4 text-left pl-6">مبلغ تراکنش</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/80 dark:divide-slate-850/60 font-medium">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-55/30 dark:hover:bg-slate-850/10">
                  <td className="p-4 pr-6">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.type === 'INCOME' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/30'}`}>
                        {item.type === 'INCOME' ? <ArrowUpRight className="w-4.5 h-4.5" /> : <ArrowDownRight className="w-4.5 h-4.5" />}
                      </div>
                      <div>
                        <span className="font-bold text-slate-850 dark:text-white block">{item.title}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5 max-w-[200px] truncate block" title={item.description}>
                          {item.description}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-355 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                      {item.category}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-slate-500">{item.date}</td>
                  <td className="p-4 text-slate-650 dark:text-slate-355">
                    {treasuryAccounts.find(t => t.id === item.bankAccountId)?.name || 'صندوق مرکزی'}
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-400 font-bold">
                    {item.projectId ? costCenters.find(c => c.id === item.projectId)?.name : 'بدون پروژه'}
                  </td>
                  <td className="p-4 text-center">
                    {item.voucherId ? (
                      <span className="text-indigo-600 dark:text-indigo-400 font-mono font-bold hover:underline cursor-pointer">
                        #{item.voucherId.replace(/\D/g, '') || '۱۰۲'}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className={`p-4 text-left pl-6 font-black ${item.type === 'INCOME' ? 'text-emerald-600 dark:text-emerald-455' : 'text-rose-650'}`}>
                    {item.type === 'INCOME' ? '+' : '-'}{formatMoney(item.amount)}
                  </td>
                </tr>
              ))}

              {filteredItems.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 dark:text-slate-600">
                    تراکنشی با فیلترهای اعمال شده یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-850 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-850 dark:text-white">ثبت تراکنش نقد و بانک جدید</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">ثبت دستی هزینه‌ها و درآمدهای سازمان مستقل یا مرتبط با پروژه</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">بستن</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium">
              
              {/* Type Toggle */}
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">نوع تراکنش</label>
                <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setNewType('INCOME');
                      setNewCategory(categories.income[0]);
                    }}
                    className={`py-2 rounded-lg text-xs font-bold text-center transition-all ${newType === 'INCOME' ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/10' : 'text-slate-500'}`}
                  >
                    درآمد (ورودی نقدینگی)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewType('EXPENSE');
                      setNewCategory(categories.expense[0]);
                    }}
                    className={`py-2 rounded-lg text-xs font-bold text-center transition-all ${newType === 'EXPENSE' ? 'bg-rose-500 text-white shadow-md shadow-rose-500/10' : 'text-slate-500'}`}
                  >
                    هزینه (خروجی نقدینگی)
                  </button>
                </div>
              </div>

              {/* Title & Amount */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-455 mb-1.5">عنوان تراکنش</label>
                  <input
                    type="text"
                    placeholder="مثال: اجاره دفتر مرکزی فروردین"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-455 mb-1.5">مبلغ تراکنش ({activeCurrInfo.symbol})</label>
                  <input
                    type="number"
                    placeholder="مثال: ۱۵,۰۰۰,۰۰۰"
                    value={newAmount || ''}
                    onChange={(e) => setNewAmount(Number(e.target.value))}
                    className={`w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-left ${newType === 'INCOME' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-450'}`}
                    required
                  />
                </div>
              </div>

              {/* Category & Bank Account */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-455 mb-1.5">دسته‌بندی موضوعی</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                    required
                  >
                    <option value="">انتخاب دسته‌بندی...</option>
                    {(newType === 'INCOME' ? categories.income : categories.expense).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-455 mb-1.5">حساب خزانه‌داری (بانک/صندوق مبدا)</label>
                  <select
                    value={newBankAccountId}
                    onChange={(e) => setNewBankAccountId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                    required
                  >
                    <option value="">انتخاب حساب خزانه‌داری...</option>
                    {treasuryAccounts.map(t => (
                      <option key={t.id} value={t.id}>{t.name} (مانده: {formatMoney(t.balance)})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Associated Project */}
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">پروژه مرتبط (مرکز هزینه/درآمد)</label>
                <select
                  value={newProjectId}
                  onChange={(e) => setNewProjectId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                >
                  <option value="">فاقد انتساب به پروژه (هزینه/درآمد عمومی)</option>
                  {costCenters.filter(cc => cc.type === 'PROJECT').map(cc => (
                    <option key={cc.id} value={cc.id}>{cc.name}</option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-slate-455 mb-1.5">توضیحات و جزئیات بابت سند</label>
                <textarea
                  placeholder="توضیحاتی پیرامون جزئیات تراکنش..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold outline-none"
                />
              </div>

              {/* Simulated Auto-Voucher Banner */}
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 rounded-xl flex items-start gap-2.5">
                <Plus className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] leading-relaxed">
                  <strong>توجه:</strong> ثبت این تراکنش به صورت خودکار یک سند حسابداری دوبل پیش‌نویس صادر می‌کند که در بخش اسناد قابل مشاهده و تایید است. همچنین به صورت آنلاین موجودی حساب در خزانه‌داری را تغییر می‌دهد.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-355 rounded-xl text-xs font-bold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={!newTitle || newAmount <= 0}
                  className={`
                    px-4 py-2 rounded-xl text-xs font-bold shadow-md transition-all
                    ${newTitle && newAmount > 0 
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-600/10' 
                      : 'bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-650 cursor-not-allowed'}
                  `}
                >
                  ثبت تراکنش و صدور سند
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
