import React, { useState } from 'react';
import { 
  Code2, 
  Database, 
  Terminal, 
  Copy, 
  Check, 
  Cpu,
  GitPullRequest
} from 'lucide-react';

export const WordPressDev: React.FC = () => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const copyToClipboard = (text: string, sectionId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionId);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const dbSchemaCode = `
-- 1. جدول اسناد حسابداری (Vouchers)
CREATE TABLE \`wp_hamahang_vouchers\` (
  \`id\` bigint(20) NOT NULL AUTO_INCREMENT,
  \`voucher_number\` int(11) NOT NULL,
  \`date\` datetime DEFAULT CURRENT_TIMESTAMP,
  \`description\` text DEFAULT NULL,
  \`status\` varchar(50) DEFAULT 'draft', -- draft, approved, finalized
  \`company_id\` varchar(50) NOT NULL,
  \`branch_id\` varchar(50) NOT NULL,
  \`fiscal_year_id\` varchar(50) NOT NULL,
  \`currency\` varchar(10) DEFAULT 'TOMAN',
  \`exchange_rate\` decimal(15,4) DEFAULT '1.0000',
  \`created_by\` bigint(20) NOT NULL, -- User ID in WordPress
  \`is_auto_generated\` tinyint(1) DEFAULT '0',
  \`source_type\` varchar(50) DEFAULT NULL, -- income, expense, settlement
  PRIMARY KEY (\`id\`),
  KEY \`voucher_number\` (\`voucher_number\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. جدول ردیف‌های اسناد (Voucher Rows / Articles)
CREATE TABLE \`wp_hamahang_voucher_rows\` (
  \`id\` bigint(20) NOT NULL AUTO_INCREMENT,
  \`voucher_id\` bigint(20) NOT NULL,
  \`account_id\` varchar(50) NOT NULL,
  \`account_name\` varchar(255) NOT NULL,
  \`debit\` decimal(15,2) DEFAULT '0.00', -- بدهکار
  \`credit\` decimal(15,2) DEFAULT '0.00', -- بستانکار
  \`description\` varchar(255) DEFAULT NULL,
  \`cost_center_id\` varchar(50) DEFAULT NULL,
  PRIMARY KEY (\`id\`),
  FOREIGN KEY (\`voucher_id\`) REFERENCES \`wp_hamahang_vouchers\`(\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

  const phpSnippet = `<?php
/**
 * هماهنگ ERP - تابع اتصال گام پروژه به حسابداری دوطرفه
 * این تابع به محض تغییر وضعیت یک گام پروژه به "تکمیل شده"، سند حسابداری صادر می‌کند.
 */
add_action('hamahang_project_step_status_changed', 'hamahang_auto_generate_voucher_on_step_complete', 10, 3);

function hamahang_auto_generate_voucher_on_step_complete($step_id, $new_status, $old_status) {
    if ($new_status !== 'settled') {
        return;
    }

    global $wpdb;

    // ۱. دریافت اطلاعات گام پروژه
    $step = $wpdb->get_row($wpdb->prepare(
        "SELECT * FROM {$wpdb->prefix}hamahang_project_steps WHERE id = %d", 
        $step_id
    ));

    if (!$step) {
        return;
    }

    // ۲. محاسبه شماره سند بعدی
    $next_number = (int) $wpdb->get_var("SELECT MAX(voucher_number) FROM {$wpdb->prefix}hamahang_vouchers") + 1;
    if (!$next_number) {
        $next_number = 1001;
    }

    // ۳. درج هدر سند حسابداری در پایگاه داده
    $wpdb->insert(
        "{$wpdb->prefix}wp_hamahang_vouchers",
        array(
            'voucher_number'    => $next_number,
            'date'              => current_time('mysql'),
            'description'       => sprintf('ثبت خودکار سند کارمزد کارشناس بابت گام: %s', $step->step_name),
            'status'            => 'draft', // ارسال به گردش کار تاییدات
            'company_id'        => 'c1',
            'branch_id'         => 'b1',
            'fiscal_year_id'    => 'fy2', // سال مالی ۱۴۰۵
            'currency'          => 'TOMAN',
            'exchange_rate'     => 1.0,
            'created_by'        => get_current_user_id(),
            'is_auto_generated' => 1,
            'source_type'       => 'settlement'
        )
    );

    $voucher_id = $wpdb->insert_id;

    if ($voucher_id) {
        // ۴. ثبت آرتیکل بدهکار (هزینه دستمزد کارشناسان - کد ۶۰۱۰۰۱۰۱)
        $wpdb->insert(
            "{$wpdb->prefix}wp_hamahang_voucher_rows",
            array(
                'voucher_id'     => $voucher_id,
                'account_id'     => 'a6_1_1_1',
                'account_name'   => 'هزینه حقوق و دستمزد کارشناسان',
                'debit'          => $step->amount,
                'credit'         => 0.00,
                'description'    => sprintf('بدهکار - دستمزد %s بابت %s', $step->expert_name, $step->step_name),
                'cost_center_id' => $step->project_id // مرکز هزینه پروژه
            )
        );

        // ۵. ثبت آرتیکل بستانکار (بانک پرداخت‌کننده یا بدهی به کارشناس)
        $wpdb->insert(
            "{$wpdb->prefix}wp_hamahang_voucher_rows",
            array(
                'voucher_id'     => $voucher_id,
                'account_id'     => 'a1_1_1_1', // حساب بانک ملی یا سامان
                'account_name'   => 'بانک ملی - شعبه مرکزی',
                'debit'          => 0.00,
                'credit'         => $step->amount,
                'description'    => sprintf('بستانکار - پرداخت از بانک بابت تسویه گام پروژه'),
                'cost_center_id' => $step->project_id
            )
        );

        // ۶. فعال‌سازی اکشن اختصاصی برای توسعه سایر بخش‌ها
        do_action('hamahang_voucher_auto_generated', $voucher_id, $step_id);
    }
}
`;

  const apiEndpoints = [
    { method: 'GET', path: '/wp-json/hamahang-erp/v1/vouchers', desc: 'دریافت لیست تمام اسناد حسابداری همراه با فیلتر وضعیت و سال مالی' },
    { method: 'POST', path: '/wp-json/hamahang-erp/v1/vouchers', desc: 'ثبت سند حسابداری جدید (دستی) همراه با آرایه آرتیکل‌های تراز شده' },
    { method: 'POST', path: '/wp-json/hamahang-erp/v1/vouchers/<id>/approve', desc: 'تغییر وضعیت تایید سند بر اساس نقش کاربر فعال (حسابدار، مدیرمالی، مدیرعامل)' },
    { method: 'GET', path: '/wp-json/hamahang-erp/v1/accounts-tree', desc: 'دریافت ساختار درختواره کدینگ حساب‌ها (Taxonomy Terms)' },
    { method: 'GET', path: '/wp-json/hamahang-erp/v1/reports/trial-balance', desc: 'دریافت خروجی تراز آزمایشی چهار ستونی به صورت JSON جهت رندر فرانت‌اند' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-455">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">مستندات فنی و راهنمای توسعه پلاگین وردپرسی هماهنگ</h2>
            <p className="text-[10px] text-slate-400 mt-0.5">کدهای آماده، ساختار دیتابیس MySQL و توابع REST API جهت اتصال پنل حسابداری به سیستم مدیریت پروژه</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[10px] text-slate-450 bg-slate-950 px-3 py-1 rounded-xl">
          <Cpu className="w-3.5 h-3.5 text-indigo-400" />
          <span>سازگار با PHP 8.2+ & WordPress 6.5+</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Area: DB Schemas and Endpoints */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* MySQL Schema Panel */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-105 dark:border-slate-850 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-4.5 h-4.5 text-indigo-600" />
                <h3 className="text-xs font-bold text-slate-850 dark:text-white">۱. ساختار جداول اختصاصی دیتابیس وردپرس (MySQL)</h3>
              </div>
              <button 
                onClick={() => copyToClipboard(dbSchemaCode, 'db')}
                className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 rounded-lg text-[10px] font-bold text-slate-700 dark:text-slate-355 transition-all"
              >
                {copiedSection === 'db' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSection === 'db' ? 'کپی شد!' : 'کپی کد SQL'}</span>
              </button>
            </div>
            <div className="p-4 bg-slate-950 text-slate-300 font-mono text-[10px] overflow-x-auto max-h-72 leading-relaxed text-left">
              <pre>{dbSchemaCode}</pre>
            </div>
          </div>

          {/* PHP Code Snippet Panel */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-105 dark:border-slate-850 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="w-4.5 h-4.5 text-indigo-600" />
                <h3 className="text-xs font-bold text-slate-855 dark:text-white">۲. تابع صدور خودکار سند حسابداری (کد PHP وردپرس)</h3>
              </div>
              <button 
                onClick={() => copyToClipboard(phpSnippet, 'php')}
                className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 rounded-lg text-[10px] font-bold text-slate-700 dark:text-slate-355 transition-all"
              >
                {copiedSection === 'php' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSection === 'php' ? 'کپی شد!' : 'کپی کد PHP'}</span>
              </button>
            </div>
            <div className="p-4 bg-slate-950 text-slate-300 font-mono text-[10px] overflow-x-auto max-h-96 leading-relaxed text-left">
              <pre>{phpSnippet}</pre>
            </div>
          </div>

        </div>

        {/* Right Area: API Endpoints and Architecture Hooks */}
        <div className="space-y-6">
          
          {/* REST API Endpoints */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-800 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-850">۳. توابع وب‌سرویس (REST API Endpoints)</h3>
            
            <div className="space-y-3">
              {apiEndpoints.map((ep, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${ep.method === 'GET' ? 'bg-emerald-500 text-white' : 'bg-indigo-600 text-white'}`}>
                      {ep.method}
                    </span>
                    <span className="font-mono text-[10px] text-slate-800 dark:text-slate-200 font-bold">{ep.path}</span>
                  </div>
                  <p className="text-[9px] text-slate-450 leading-relaxed font-semibold">{ep.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* WordPress Hook System */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-850 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-800 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-850">۴. هوک‌های توسعه‌پذیری (WP Hooks)</h3>
            
            <div className="space-y-3 text-xs font-medium">
              
              {/* Action Hook */}
              <div className="p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 space-y-1">
                <div className="flex items-center gap-1.5 text-[9px] font-bold text-indigo-600">
                  <GitPullRequest className="w-3.5 h-3.5" />
                  <span>Action Hook</span>
                </div>
                <code className="block font-mono text-[9px] text-slate-700 dark:text-slate-300">do_action('hamahang_voucher_finalized', $voucher_id);</code>
                <p className="text-[9px] text-slate-450 leading-relaxed">این هوک بلافاصله پس از نهایی شدن و بسته‌شدن هر سند صادر می‌گردد (مناسب برای ارسال پیامک یا نوتیفیکیشن تلگرام به مدیران).</p>
              </div>

              {/* Filter Hook */}
              <div className="p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 space-y-1">
                <div className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-600">
                  <GitPullRequest className="w-3.5 h-3.5" />
                  <span>Filter Hook</span>
                </div>
                <code className="block font-mono text-[9px] text-slate-700 dark:text-slate-300">apply_filters('hamahang_voucher_rows', $rows, $voucher_id);</code>
                <p className="text-[9px] text-slate-455 leading-relaxed">این فیلتر امکان تغییر و ویرایش دینامیک آرتیکل‌های مالی را پیش از ثبت نهایی در دیتابیس توسط سایر پلاگین‌ها فراهم می‌سازد.</p>
              </div>

            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
