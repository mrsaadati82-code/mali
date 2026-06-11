import React, { useState } from 'react';
import { 
  Menu, 
  Search, 
  Sun, 
  Moon, 
  Building2, 
  ShieldCheck, 
  Coins,
  MapPin,
  Command,
  Plus
} from 'lucide-react';
import { useApp, UserRole } from '../context/AppContext';

interface NavbarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  onOpenCommandPalette: () => void;
  onOpenQuickVoucher: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  sidebarOpen, 
  setSidebarOpen, 
  onOpenCommandPalette,
  onOpenQuickVoucher 
}) => {
  const {
    companies,
    activeCompany,
    setActiveCompany,
    branches,
    activeBranch,
    setActiveBranch,
    currencies,
    activeCurrency,
    setActiveCurrency,
    currentRole,
    setCurrentRole,
    darkMode,
    setDarkMode
  } = useApp();

  const [companyDropdown, setCompanyDropdown] = useState(false);
  const [branchDropdown, setBranchDropdown] = useState(false);
  const [currencyDropdown, setCurrencyDropdown] = useState(false);
  const [roleDropdown, setRoleDropdown] = useState(false);

  const activeBranchList = branches.filter(b => b.companyId === activeCompany.id);

  const rolesList: { value: UserRole; label: string; desc: string; color: string }[] = [
    { value: 'ceo', label: 'مدیرعامل', desc: 'دسترسی کامل و تایید نهایی اسناد', color: 'text-red-500 bg-red-500/10' },
    { value: 'financial_manager', label: 'مدیر مالی', desc: 'تایید اول اسناد و مدیریت بودجه', color: 'text-amber-500 bg-amber-500/10' },
    { value: 'accountant', label: 'حسابدار', desc: 'ثبت، ویرایش و تایید اولیه اسناد', color: 'text-indigo-500 bg-indigo-500/10' },
    { value: 'cashier', label: 'صندوق‌دار', desc: 'ثبت درآمد و هزینه‌ها و دریافت/پرداخت', color: 'text-emerald-500 bg-emerald-500/10' }
  ];

  const currentRoleInfo = rolesList.find(r => r.value === currentRole) || rolesList[0];
  const activeCurrencyInfo = currencies.find(c => c.code === activeCurrency) || currencies[0];

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6 shadow-sm shadow-slate-100/40 dark:border-slate-850 dark:bg-slate-900 transition-colors duration-200">
      
      {/* Left Area (Search & Switchers) */}
      <div className="flex items-center gap-3 md:gap-4 flex-1">
        {/* Burger Menu Toggler */}
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 lg:hidden transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>

        {/* Global Search Bar (Trigger Command Palette) */}
        <div 
          onClick={onOpenCommandPalette}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 w-64 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 hover:bg-slate-100/60 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:bg-slate-950/80 dark:hover:border-slate-750 cursor-pointer transition-all"
        >
          <Search className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium flex-1 text-right">جستجو در ماژول‌ها...</span>
          <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[9px] font-semibold dark:bg-slate-900 dark:border-slate-800 dark:text-slate-500">
            <Command className="w-2.5 h-2.5" />
            <span>K</span>
          </div>
        </div>
      </div>

      {/* Right Area (Selectors & Dropdowns) */}
      <div className="flex items-center gap-2 md:gap-3">
        
        {/* Multi-Company Selector */}
        <div className="relative">
          <button
            onClick={() => {
              setCompanyDropdown(!companyDropdown);
              setBranchDropdown(false);
              setCurrencyDropdown(false);
              setRoleDropdown(false);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 dark:text-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 transition-all border border-transparent dark:border-slate-800/40"
          >
            <Building2 className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden sm:inline max-w-[110px] truncate">{activeCompany.name}</span>
            <span className="sm:hidden">{activeCompany.name.split(' ')[0]}</span>
          </button>

          {companyDropdown && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setCompanyDropdown(false)} />
              <div className="absolute left-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-950 z-20">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 border-b border-slate-100 dark:border-slate-900 mb-1">تغییر شرکت فعال</div>
                {companies.map((company) => (
                  <button
                    key={company.id}
                    onClick={() => {
                      setActiveCompany(company);
                      setCompanyDropdown(false);
                    }}
                    className={`
                      w-full text-right px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors
                      ${activeCompany.id === company.id 
                        ? 'text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-950/40 font-bold' 
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-355 dark:hover:text-white dark:hover:bg-slate-900'}
                    `}
                  >
                    <span>{company.name}</span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">#{company.registrationNumber}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Branch Selector */}
        <div className="relative">
          <button
            onClick={() => {
              setBranchDropdown(!branchDropdown);
              setCompanyDropdown(false);
              setCurrencyDropdown(false);
              setRoleDropdown(false);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 dark:text-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 transition-all border border-transparent dark:border-slate-800/40"
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-500" />
            <span className="hidden md:inline truncate max-w-[100px]">{activeBranch.name}</span>
            <span className="md:hidden">شعبه</span>
          </button>

          {branchDropdown && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setBranchDropdown(false)} />
              <div className="absolute left-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-950 z-20">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 border-b border-slate-100 dark:border-slate-900 mb-1">تغییر شعبه فعال</div>
                {activeBranchList.map((branch) => (
                  <button
                    key={branch.id}
                    onClick={() => {
                      setActiveBranch(branch);
                      setBranchDropdown(false);
                    }}
                    className={`
                      w-full text-right px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors
                      ${activeBranch.id === branch.id 
                        ? 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/40 font-bold' 
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-355 dark:hover:text-white dark:hover:bg-slate-900'}
                    `}
                  >
                    <span>{branch.name}</span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">کد: {branch.code}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Multi-Currency Selector */}
        <div className="relative">
          <button
            onClick={() => {
              setCurrencyDropdown(!currencyDropdown);
              setCompanyDropdown(false);
              setBranchDropdown(false);
              setRoleDropdown(false);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 dark:text-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 transition-all border border-transparent dark:border-slate-800/40"
          >
            <Coins className="w-3.5 h-3.5 text-amber-500" />
            <span>{activeCurrencyInfo.symbol} ({activeCurrencyInfo.name.split(' ')[0]})</span>
          </button>

          {currencyDropdown && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setCurrencyDropdown(false)} />
              <div className="absolute left-0 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-950 z-20">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 border-b border-slate-100 dark:border-slate-900 mb-1">واحد پول گزارشات</div>
                {currencies.map((curr) => (
                  <button
                    key={curr.code}
                    onClick={() => {
                      setActiveCurrency(curr.code);
                      setCurrencyDropdown(false);
                    }}
                    className={`
                      w-full text-right px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors
                      ${activeCurrency === curr.code 
                        ? 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/40 font-bold' 
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-355 dark:hover:text-white dark:hover:bg-slate-900'}
                    `}
                  >
                    <span>{curr.name}</span>
                    <span className="text-[11px] font-bold text-amber-500">{curr.symbol}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Role Switcher (دسترسی‌ها) */}
        <div className="relative">
          <button
            onClick={() => {
              setRoleDropdown(!roleDropdown);
              setCompanyDropdown(false);
              setBranchDropdown(false);
              setCurrencyDropdown(false);
            }}
            className={`
              flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all border border-transparent
              ${currentRoleInfo.color}
            `}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{currentRoleInfo.label}</span>
          </button>

          {roleDropdown && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setRoleDropdown(false)} />
              <div className="absolute left-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-950 z-20">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 border-b border-slate-100 dark:border-slate-900 mb-1">شبیه‌ساز سطح دسترسی مالی</div>
                {rolesList.map((role) => (
                  <button
                    key={role.value}
                    onClick={() => {
                      setCurrentRole(role.value);
                      setRoleDropdown(false);
                    }}
                    className={`
                      w-full text-right px-3 py-2.5 rounded-lg transition-colors flex flex-col gap-0.5
                      ${currentRole === role.value 
                        ? 'bg-slate-100 dark:bg-slate-850' 
                        : 'hover:bg-slate-50 dark:hover:bg-slate-900'}
                    `}
                  >
                    <div className="flex items-center gap-1.5 justify-between">
                      <span className="text-xs font-bold text-slate-800 dark:text-white">{role.label}</span>
                      {currentRole === role.value && <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />}
                    </div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed">{role.desc}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Dark/Light Mode Toggler */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
        >
          {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
        </button>

        {/* Quick Action: New Voucher */}
        <button
          onClick={onOpenQuickVoucher}
          className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 hover:bg-indigo-700 active:scale-95 transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>ثبت سریع سند</span>
        </button>

      </div>
    </header>
  );
};
