
import React from 'react';
import { Page } from '../types';

interface HeaderProps {
  activePage: Page;
}

const Header: React.FC<HeaderProps> = ({ activePage }) => {
  const getPageTitle = () => {
    switch (activePage) {
      case Page.Dashboard: return 'Executive Financial Overview';
      case Page.Budget: return 'Master Budget Control Center';
      case Page.Planning: return 'Q3 2024 Planning & Forecasting';
      case Page.Reports: return 'Profit & Loss Statement';
      case Page.DataManagement: return 'Data Management & Integrations';
      default: return 'FinSight Suite';
    }
  };

  return (
    <header className="h-16 flex items-center justify-between border-b border-slate-200 dark:border-border-dark bg-white dark:bg-[#111418] px-6 shrink-0 z-20 transition-colors">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-black tracking-tight text-slate-900 dark:text-white uppercase">{getPageTitle()}</h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1 border border-slate-200 dark:border-slate-700">
          <button className="px-3 py-1.5 text-xs font-semibold rounded bg-white dark:bg-primary dark:text-white shadow-sm text-slate-700">Fiscal Year 2026</button>
          <button className="px-3 py-1.5 text-xs font-medium rounded hover:bg-white/50 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400">YTD</button>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" title="Search">
            <span className="material-symbols-outlined text-[20px]">search</span>
          </button>
          <button className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 relative transition-colors" title="Notifications">
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            <span className="absolute top-2.5 right-2.5 size-1.5 bg-red-500 rounded-full border border-white dark:border-background-dark"></span>
          </button>
          <button className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" title="Help">
            <span className="material-symbols-outlined text-[20px]">help</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
