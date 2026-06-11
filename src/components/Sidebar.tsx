import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Network, 
  FileSpreadsheet, 
  ArrowLeftRight, 
  Users, 
  DollarSign, 
  Wallet, 
  CalendarDays, 
  PieChart, 
  Code2, 
  ChevronDown,
  X,
  Building2,
  GitPullRequest
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, setCurrentTab, isOpen, setIsOpen }) => {
  const { vouchers, projectSteps, activeCompany } = useApp();
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({
    reports: true,
    treasury: false
  });

  const pendingVouchers = vouchers.filter(v => v.status === 'DRAFT' || v.status === 'ACCOUNTANT_APPROVED' || v.status === 'MANAGER_APPROVED').length;
  const pendingSettlements = projectSteps.filter(s => s.status === 'PENDING').length;

  const toggleMenu = (key: string) => {
    setExpandedMenus(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const navItems = [
    {
      id: 'dashboard',
      label: 'داشبورد مالی & BI',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'coding',
      label: 'کدینگ حساب‌ها',
      icon: Network,
      badge: null
    },
    {
      id: 'vouchers',
      label: 'اسناد حسابداری',
      icon: FileSpreadsheet,
      badge: pendingVouchers > 0 ? pendingVouchers : null,
      badgeColor: 'bg-amber-500 text-white'
    },
    {
      id: 'reports_group',
      label: 'دفاتر و گزارشات مالی',
      icon: PieChart,
      isGroup: true,
      groupKey: 'reports',
      children: [
        { id: 'journal', label: 'دفتر روزنامه' },
        { id: 'ledger', label: 'دفتر کل' },
        { id: 'subsidiary_ledger', label: 'دفتر معین' },
        { id: 'trial_balance', label: 'تراز آزمایشی' },
        { id: 'income_statement', label: 'صورت سود و زیان' },
        { id: 'balance_sheet', label: 'ترازنامه' }
      ]
    },
    {
      id: 'income_expense',
      label: 'درآمدها و هزینه‌ها',
      icon: DollarSign,
      badge: null
    },
    {
      id: 'settlements',
      label: 'تسویه کارشناسان',
      icon: Users,
      badge: pendingSettlements > 0 ? pendingSettlements : null,
      badgeColor: 'bg-indigo-500 text-white'
    },
    {
      id: 'treasury_group',
      label: 'خزانه‌داری',
      icon: Wallet,
      isGroup: true,
      groupKey: 'treasury',
      children: [
        { id: 'treasury', label: 'صندوق‌ها و حساب‌ها' },
        { id: 'transfers', label: 'انتقال و گردش حساب' }
      ]
    },
    {
      id: 'cost_centers',
      label: 'مراکز هزینه & درآمد',
      icon: ArrowLeftRight,
      badge: null
    },
    {
      id: 'fiscal_year',
      label: 'سال مالی & دوره‌ها',
      icon: CalendarDays,
      badge: null
    },
    {
      id: 'wordpress_dev',
      label: 'توسعه وردپرس (API)',
      icon: GitPullRequest,
      badge: 'Dev',
      badgeColor: 'bg-emerald-500 text-white'
    }
  ];

  const handleItemClick = (id: string) => {
    setCurrentTab(id);
    // Close sidebar on mobile
    if (window.innerWidth < 1024) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 bottom-0 right-0 z-45 w-72 bg-slate-900 text-slate-300 border-l border-slate-800/60
        flex flex-col h-full transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
      `}>
        {/* Header / Logo */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 ring-4 ring-indigo-500/10">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-base text-white tracking-tight">هماهنگ ERP</h1>
              <p className="text-[10px] text-slate-400 font-medium">پلتفرم مدیریت مالی پروژه</p>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Company Quick Summary */}
        <div className="p-4 mx-4 my-3 rounded-xl bg-slate-950/60 border border-slate-800/40">
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-slate-300 font-medium truncate">{activeCompany.name}</span>
          </div>
          <div className="flex items-center justify-between mt-2 text-[10px] text-slate-500">
            <span>شناسه ثبت: {activeCompany.registrationNumber}</span>
            <span className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">وردپرس آماده</span>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
          {navItems.map((item) => {
            if (item.isGroup) {
              const isExpanded = expandedMenus[item.groupKey!];
              return (
                <div key={item.id} className="space-y-1">
                  <button
                    onClick={() => toggleMenu(item.groupKey!)}
                    className={`
                      w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                      ${isExpanded ? 'text-slate-200 bg-slate-850/30' : 'text-slate-400 hover:text-slate-250 hover:bg-slate-800/40'}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="w-4.5 h-4.5" />
                      <span>{item.label}</span>
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>
                  {isExpanded && (
                    <div className="mr-6 pr-2 border-r border-slate-800 space-y-1 my-1">
                      {item.children?.map((child) => (
                        <button
                          key={child.id}
                          onClick={() => handleItemClick(child.id)}
                          className={`
                            w-full text-right block px-4 py-2 rounded-lg text-xs font-medium transition-all duration-150
                            ${currentTab === child.id 
                              ? 'text-indigo-400 bg-indigo-500/10 font-semibold' 
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'}
                          `}
                        >
                          {child.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`
                  w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive 
                    ? 'text-white bg-indigo-600 shadow-md shadow-indigo-600/10 font-semibold' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'}
                `}
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-4.5 h-4.5" />
                  <span>{item.label}</span>
                </div>
                {item.badge !== null && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${item.badgeColor || 'bg-slate-800 text-slate-400'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer Info (WordPress Sync Status) */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/20 text-center">
          <div className="flex items-center justify-center gap-2 text-xs text-slate-400 font-medium">
            <Code2 className="w-4 h-4 text-slate-500" />
            <span>اتصال به وردپرس: فعال</span>
          </div>
          <p className="text-[10px] text-slate-600 mt-1">طراحی ماژولار و توسعه‌پذیر</p>
        </div>
      </aside>
    </>
  );
};
