import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Folder, 
  ChevronRight, 
  ChevronDown, 
  Coins, 
  Database
} from 'lucide-react';
import { useApp, AccountNode } from '../context/AppContext';

export const ChartOfAccounts: React.FC = () => {
  const { accounts, addAccount, currencies, activeCurrency } = useApp();
  const [search, setSearch] = useState('');
  
  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAccName, setNewAccName] = useState('');
  const [newAccCode, setNewAccCode] = useState('');
  const [newAccType, setNewAccType] = useState<AccountNode['type']>('detail');
  const [newAccParentId, setNewAccParentId] = useState<string>('');

  // Expand/collapse states for nodes
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    'a1': true,
    'a1_1': true,
    'a1_1_1': true
  });

  const toggleNode = (id: string) => {
    setExpandedNodes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const activeCurrInfo = currencies.find(c => c.code === activeCurrency) || currencies[0];
  
  const formatMoney = (amountInToman: number) => {
    const converted = amountInToman / activeCurrInfo.rateToToman;
    return new Intl.NumberFormat('fa-IR', {
      maximumFractionDigits: activeCurrency === 'USD' || activeCurrency === 'EUR' ? 2 : 0
    }).format(converted) + ' ' + activeCurrInfo.symbol;
  };

  // Helper to build hierarchy
  const buildTree = (nodes: AccountNode[], parentId: string | null = null): AccountNode[] => {
    return nodes
      .filter(n => n.parentId === parentId)
      .map(n => ({
        ...n,
        children: buildTree(nodes, n.id)
      }));
  };

  const accountTree = buildTree(accounts);

  // Filter accounts based on search
  const matchesSearch = (node: AccountNode): boolean => {
    if (node.name.includes(search) || node.code.includes(search)) return true;
    if (node.children) {
      return node.children.some(child => matchesSearch(child));
    }
    return false;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName || !newAccCode) return;
    addAccount(newAccName, newAccCode, newAccType, newAccParentId || null);
    setShowAddModal(false);
    setNewAccName('');
    setNewAccCode('');
    setNewAccParentId('');
  };

  // Recurse and render tree nodes
  const renderNode = (node: AccountNode, depth = 0) => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedNodes[node.id];
    const isMatched = search ? matchesSearch(node) : true;

    if (!isMatched) return null;

    const colors = {
      group: 'border-r-4 border-indigo-600 bg-indigo-50/20 text-indigo-900 dark:text-indigo-300 dark:bg-indigo-950/20',
      general: 'border-r-4 border-emerald-500 bg-emerald-50/10 text-emerald-900 dark:text-emerald-355 dark:bg-emerald-950/10',
      subsidiary: 'border-r-4 border-amber-500 bg-amber-50/10 text-amber-900 dark:text-amber-355 dark:bg-amber-950/10',
      detail: 'border-r-4 border-slate-300 bg-slate-50 text-slate-800 dark:text-slate-200 dark:bg-slate-850 dark:border-slate-700'
    };

    const labels = {
      group: 'گروه',
      general: 'کل',
      subsidiary: 'معین',
      detail: 'تفصیلی'
    };

    return (
      <div key={node.id} className="space-y-1.5" style={{ marginRight: `${depth * 16}px` }}>
        <div className={`flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 transition-all ${colors[node.type]}`}>
          <div className="flex items-center gap-2">
            {/* Collapse Toggle */}
            {hasChildren ? (
              <button 
                onClick={() => toggleNode(node.id)}
                className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            ) : (
              <div className="w-6" />
            )}

            <Folder className="w-4.5 h-4.5 opacity-60 text-slate-500" />
            
            {/* Account Code & Name */}
            <span className="font-mono text-xs font-bold bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200/60 dark:border-slate-750">
              {node.code}
            </span>
            <span className="text-xs font-extrabold">{node.name}</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/5 font-bold text-slate-500">
              {labels[node.type]}
            </span>
            <span className="text-xs font-black tracking-tight">{formatMoney(node.balance)}</span>
            <button
              onClick={() => {
                setNewAccParentId(node.id);
                // Pre-set next logical type
                if (node.type === 'group') setNewAccType('general');
                else if (node.type === 'general') setNewAccType('subsidiary');
                else setNewAccType('detail');
                setShowAddModal(true);
              }}
              className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors"
              title="افزودن زیرحساب"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Children Render */}
        {hasChildren && isExpanded && (
          <div className="mr-2 pr-2 border-r border-slate-200/60 dark:border-slate-800 space-y-1.5">
            {node.children!.map(child => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Upper Info Box & Search */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">ساختار درختواره کدینگ حساب‌ها</h2>
            <p className="text-[10px] text-slate-400 font-medium">تعریف و مدیریت نامحدود سطوح حسابداری طبق استانداردهای مالی کشور</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="جستجو در کد یا نام حساب..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2 text-xs font-semibold text-slate-700 dark:bg-slate-950 dark:border-slate-800 dark:text-white outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
          <button
            onClick={() => {
              setNewAccParentId('');
              setNewAccType('group');
              setShowAddModal(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>گروه حساب جدید</span>
          </button>
        </div>
      </div>

      {/* Main Tree Container */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm space-y-3">
        {accountTree.map(node => renderNode(node))}
      </div>

      {/* Developer WordPress Info Panel */}
      <div className="bg-slate-900 text-slate-300 p-5 rounded-2xl border border-slate-800 flex items-start gap-4">
        <div className="p-2 bg-indigo-600/10 rounded-xl text-indigo-400">
          <Database className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-xs font-extrabold text-white">اتصال درختواره کدینگ حساب‌ها به مدیریت پروژه وردپرس</h4>
          <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
            این درختواره به صورت یک Taxonomy اختصاصی وردپرس (مثلا `wp_hamahang_accounts`) پیاده‌سازی خواهد شد. هر تسک، کارشناس، پروژه و یا تراکنش در وردپرس مستقیماً با اختصاص یک اصطلاح (Term ID) به کدهای تفصیلی حساب متصل شده و اسناد به صورت خودکار صادر می‌گردد.
          </p>
        </div>
      </div>

      {/* Add Account Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-850 mb-4">
              <h3 className="text-sm font-bold text-slate-850 dark:text-white">تعریف حساب جدید</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                بستن
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium text-slate-700 dark:text-slate-300">
              {/* Type Selector */}
              <div>
                <label className="block text-[10px] font-bold text-slate-450 mb-1.5">سطح حساب</label>
                <select
                  value={newAccType}
                  onChange={(e) => setNewAccType(e.target.value as AccountNode['type'])}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                >
                  <option value="group">گروه حساب (سطح ۱)</option>
                  <option value="general">حساب کل (سطح ۲)</option>
                  <option value="subsidiary">حساب معین (سطح ۳)</option>
                  <option value="detail">حساب تفصیلی (سطح ۴ - مرتبط با پروژه‌ها)</option>
                </select>
              </div>

              {/* Parent Selector */}
              {newAccType !== 'group' && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 mb-1.5">حساب والد (بالادستی)</label>
                  <select
                    value={newAccParentId}
                    onChange={(e) => setNewAccParentId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                    required
                  >
                    <option value="">انتخاب حساب والد...</option>
                    {accounts
                      .filter(a => {
                        if (newAccType === 'general') return a.type === 'group';
                        if (newAccType === 'subsidiary') return a.type === 'general';
                        if (newAccType === 'detail') return a.type === 'subsidiary';
                        return false;
                      })
                      .map(a => (
                        <option key={a.id} value={a.id}>({a.code}) {a.name}</option>
                      ))
                    }
                  </select>
                </div>
              )}

              {/* Code */}
              <div>
                <label className="block text-[10px] font-bold text-slate-450 mb-1.5">کد حساب (عددی)</label>
                <input
                  type="text"
                  placeholder="مثال: ۱۰۱۰۰۱۰۳"
                  value={newAccCode}
                  onChange={(e) => setNewAccCode(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-right"
                  required
                />
              </div>

              {/* Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-450 mb-1.5">نام حساب</label>
                <input
                  type="text"
                  placeholder="مثال: بانک سامان - شعبه سعادت‌آباد"
                  value={newAccName}
                  onChange={(e) => setNewAccName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold"
                  required
                />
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
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"
                >
                  ثبت حساب جدید
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
