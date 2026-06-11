import React, { useState, useEffect, useRef } from 'react';
import { Search, Command, X, Shield, Coins, Navigation2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, onNavigate }) => {
  const { setCurrentRole, setActiveCurrency } = useApp();
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when palette opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setSearch('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Handle outside click & ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const commands = [
    // Navigation Commands
    { id: 'nav_dashboard', title: 'رفتن به: داشبورد مالی & BI', category: 'ناوبری', icon: Navigation2, action: () => onNavigate('dashboard') },
    { id: 'nav_coding', title: 'رفتن به: کدینگ حساب‌ها (درختواره)', category: 'ناوبری', icon: Navigation2, action: () => onNavigate('coding') },
    { id: 'nav_vouchers', title: 'رفتن به: اسناد حسابداری', category: 'ناوبری', icon: Navigation2, action: () => onNavigate('vouchers') },
    { id: 'nav_journal', title: 'رفتن به: دفتر روزنامه', category: 'ناوبری', icon: Navigation2, action: () => onNavigate('journal') },
    { id: 'nav_ledger', title: 'رفتن به: دفتر کل', category: 'ناوبری', icon: Navigation2, action: () => onNavigate('ledger') },
    { id: 'nav_trial_balance', title: 'رفتن به: تراز آزمایشی', category: 'ناوبری', icon: Navigation2, action: () => onNavigate('trial_balance') },
    { id: 'nav_income_statement', title: 'رفتن به: صورت سود و زیان', category: 'ناوبری', icon: Navigation2, action: () => onNavigate('income_statement') },
    { id: 'nav_balance_sheet', title: 'رفتن به: ترازنامه مالی', category: 'ناوبری', icon: Navigation2, action: () => onNavigate('balance_sheet') },
    { id: 'nav_settlements', title: 'رفتن به: تسویه کارشناسان پروژه', category: 'ناوبری', icon: Navigation2, action: () => onNavigate('settlements') },
    { id: 'nav_treasury', title: 'رفتن به: خزانه‌داری (صندوق و بانک)', category: 'ناوبری', icon: Navigation2, action: () => onNavigate('treasury') },
    { id: 'nav_cost_centers', title: 'رفتن به: مراکز هزینه & درآمد', category: 'ناوبری', icon: Navigation2, action: () => onNavigate('cost_centers') },
    { id: 'nav_wp', title: 'رفتن به: مستندات اتصال به وردپرس', category: 'ناوبری', icon: Navigation2, action: () => onNavigate('wordpress_dev') },

    // Role Commands
    { id: 'role_ceo', title: 'تغییر نقش به: مدیرعامل', category: 'سطح دسترسی مالی', icon: Shield, action: () => { setCurrentRole('ceo'); onClose(); } },
    { id: 'role_fm', title: 'تغییر نقش به: مدیر مالی', category: 'سطح دسترسی مالی', icon: Shield, action: () => { setCurrentRole('financial_manager'); onClose(); } },
    { id: 'role_acc', title: 'تغییر نقش به: حسابدار', category: 'سطح دسترسی مالی', icon: Shield, action: () => { setCurrentRole('accountant'); onClose(); } },
    { id: 'role_cash', title: 'تغییر نقش به: صندوق‌دار', category: 'سطح دسترسی مالی', icon: Shield, action: () => { setCurrentRole('cashier'); onClose(); } },

    // Currency Commands
    { id: 'curr_toman', title: 'تغییر ارز گزارشات به: تومان ایران', category: 'ارزها', icon: Coins, action: () => { setActiveCurrency('TOMAN'); onClose(); } },
    { id: 'curr_usd', title: 'تغییر ارز گزارشات به: دلار آمریکا ($)', category: 'ارزها', icon: Coins, action: () => { setActiveCurrency('USD'); onClose(); } },
    { id: 'curr_eur', title: 'تغییر ارز گزارشات به: یورو اروپا (€)', category: 'ارزها', icon: Coins, action: () => { setActiveCurrency('EUR'); onClose(); } }
  ];

  const filteredCommands = commands.filter(cmd => 
    cmd.title.toLowerCase().includes(search.toLowerCase()) ||
    cmd.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % filteredCommands.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />

      {/* Palette Box */}
      <div className="relative w-full max-w-xl rounded-2xl border border-slate-250 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950 overflow-hidden flex flex-col max-h-[60vh] animate-in fade-in slide-in-from-top-4 duration-200">
        
        {/* Search Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-150 dark:border-slate-850">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            placeholder="کلمه‌ای تایپ کنید (مثال: تراز، دلار، مدیرعامل، سند)..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent border-0 outline-0 text-sm font-medium text-slate-850 dark:text-white placeholder-slate-400 text-right pr-1"
          />
          <kbd className="hidden sm:flex items-center gap-0.5 px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-[10px] text-slate-400 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-500">
            <span>ESC</span>
          </kbd>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5 max-h-[40vh] scrollbar-thin">
          {filteredCommands.length > 0 ? (
            // Group by category
            Object.entries(
              filteredCommands.reduce((acc, cmd) => {
                if (!acc[cmd.category]) acc[cmd.category] = [];
                acc[cmd.category].push(cmd);
                return acc;
              }, {} as Record<string, typeof filteredCommands>)
            ).map(([category, items]) => (
              <div key={category} className="space-y-0.5">
                <div className="px-3 py-1 text-[10px] font-bold text-slate-400 select-none">{category}</div>
                {items.map((item) => {
                  // Find the absolute index in the filtered list
                  const absoluteIndex = filteredCommands.findIndex(c => c.id === item.id);
                  const isSelected = absoluteIndex === selectedIndex;

                  return (
                    <button
                      key={item.id}
                      onClick={item.action}
                      onMouseEnter={() => setSelectedIndex(absoluteIndex)}
                      className={`
                        w-full text-right px-3 py-2.5 rounded-xl flex items-center gap-3 transition-all
                        ${isSelected 
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 font-semibold' 
                          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900/60'}
                      `}
                    >
                      <item.icon className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                      <span className="text-xs flex-1">{item.title}</span>
                      {isSelected && (
                        <kbd className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded text-white font-medium">
                          Enter
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-slate-400 dark:text-slate-600">
              <Command className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs">هیچ موردی پیدا نشد</p>
            </div>
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-150 text-[10px] text-slate-400 flex items-center justify-between dark:bg-slate-950/40 dark:border-slate-850">
          <span>برای پیمایش از کلیدهای جهت‌نما ↑↓ استفاده کنید</span>
          <span>سازگار با ساختار پروژه وردپرسی هماهنگ</span>
        </div>
      </div>
    </div>
  );
};
