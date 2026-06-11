import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { CommandPalette } from './components/CommandPalette';
import { DashboardBI } from './components/DashboardBI';
import { ChartOfAccounts } from './components/ChartOfAccounts';
import { Vouchers } from './components/Vouchers';
import { FinancialReports } from './components/FinancialReports';
import { ExpertSettlement } from './components/ExpertSettlement';
import { IncomeExpense } from './components/IncomeExpense';
import { Treasury } from './components/Treasury';
import { CostCenters } from './components/CostCenters';
import { FiscalYearModule } from './components/FiscalYear';
import { WordPressDev } from './components/WordPressDev';
import { X, Sparkles } from 'lucide-react';

// Main Inner Shell to consume context
const DashboardShell: React.FC = () => {
  const { darkMode, currentRole } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [showWelcomeAlert, setShowWelcomeAlert] = useState(true);

  // Bind Ctrl+K / Cmd+K to Command Palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Map tabs to components
  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return <DashboardBI />;
      case 'coding':
        return <ChartOfAccounts />;
      case 'vouchers':
        return <Vouchers />;
      
      // Financial Reports
      case 'journal':
        return <FinancialReports initialTab="journal" />;
      case 'ledger':
        return <FinancialReports initialTab="ledger" />;
      case 'subsidiary_ledger':
        return <FinancialReports initialTab="subsidiary_ledger" />;
      case 'trial_balance':
        return <FinancialReports initialTab="trial_balance" />;
      case 'income_statement':
        return <FinancialReports initialTab="income_statement" />;
      case 'balance_sheet':
        return <FinancialReports initialTab="balance_sheet" />;
        
      case 'income_expense':
        return <IncomeExpense />;
      case 'settlements':
        return <ExpertSettlement />;
      case 'treasury':
        return <Treasury />;
      case 'transfers':
        return <Treasury />;
      case 'cost_centers':
        return <CostCenters />;
      case 'fiscal_year':
        return <FiscalYearModule />;
      case 'wordpress_dev':
        return <WordPressDev />;
      default:
        return <DashboardBI />;
    }
  };

  const roleLabels = {
    ceo: 'مدیرعامل (دسترسی کامل)',
    financial_manager: 'مدیر مالی',
    accountant: 'حسابدار ارشد',
    cashier: 'صندوق‌دار خزانه‌داری'
  };

  return (
    <div className={`flex h-screen w-full overflow-hidden bg-slate-50 font-sans text-slate-900 ${darkMode ? 'dark bg-slate-950 text-slate-100' : ''}`} dir="rtl">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
      />

      {/* Main Content Shell */}
      <div className="flex flex-1 flex-col overflow-hidden">
        
        {/* Top Header / Navbar */}
        <Navbar 
          sidebarOpen={sidebarOpen} 
          setSidebarOpen={setSidebarOpen} 
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onOpenQuickVoucher={() => {
            setCurrentTab('vouchers');
            // Allow state transition before showing modal/simulation
            setTimeout(() => {
              const addBtn = document.querySelector('[title="ثبت سند جدید"]') || document.querySelector('button:has-text("ثبت سند جدید")');
              if (addBtn) (addBtn as HTMLButtonElement).click();
            }, 100);
          }}
        />

        {/* Dynamic Content Scroll Window */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scrollbar-thin">
          
          {/* Welcome Alert / WordPress Sync Status */}
          {showWelcomeAlert && (
            <div className="relative bg-gradient-to-r from-indigo-600 to-indigo-700 text-white p-5 rounded-2xl border border-indigo-550/50 shadow-lg shadow-indigo-600/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="flex items-start md:items-center gap-3.5">
                <div className="p-2.5 bg-white/10 rounded-xl text-white flex-shrink-0 animate-pulse">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs md:text-sm font-black">به پیش‌نمایش پلتفرم جامع حسابداری «هماهنگ ERP» خوش آمدید!</h3>
                  <p className="text-[10px] md:text-xs text-indigo-150 mt-1 leading-relaxed">
                    این داشبورد به صورت ۱۰۰٪ ماژولار، ریسپانسیو و هماهنگ با هسته مدیریت پروژه وردپرس طراحی شده است. هم‌اکنون می‌توانید نقش‌های مالی مختلف را شبیه‌سازی کنید، اسناد دوبل تراز ثبت کنید یا کدهای اتصال به دیتابیس وردپرس را در زبانه آخر بررسی نمایید.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                <span className="bg-white/20 px-3 py-1 rounded-xl text-[10px] font-bold whitespace-nowrap">
                  نقش فعال: {roleLabels[currentRole]}
                </span>
                <button 
                  onClick={() => setShowWelcomeAlert(false)}
                  className="p-1 rounded-lg hover:bg-white/10 text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Active Module View */}
          {renderContent()}

        </main>
      </div>

      {/* Global Command Palette */}
      <CommandPalette 
        isOpen={commandPaletteOpen} 
        onClose={() => setCommandPaletteOpen(false)} 
        onNavigate={(tab) => {
          setCurrentTab(tab);
          setCommandPaletteOpen(false);
        }}
      />

    </div>
  );
};

// Outer App wrapper with Context Provider
export default function App() {
  return (
    <AppProvider>
      <DashboardShell />
    </AppProvider>
  );
}
