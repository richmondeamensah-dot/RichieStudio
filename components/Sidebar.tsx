
import React from 'react';
import { Page } from '../types';

interface SidebarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activePage, onNavigate }) => {
  const navItems = [
    { id: Page.Dashboard, label: 'Dashboard', icon: 'dashboard' },
    { id: Page.Budget, label: 'Budget', icon: 'account_balance' },
    { id: Page.Planning, label: 'Planning', icon: 'table_chart' },
    { id: Page.Reports, label: 'Reports', icon: 'description' },
    { id: Page.DataManagement, label: 'Data Import', icon: 'database' },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 border-r border-slate-200 dark:border-border-dark bg-white dark:bg-[#111418] h-full shrink-0 transition-colors">
      <div className="p-6 flex items-center gap-3">
        <div className="size-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
          <span className="material-symbols-outlined font-bold">monitoring</span>
        </div>
        <div>
          <h1 className="text-base font-bold leading-tight dark:text-white">FinSight</h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">FP&A Suite</p>
        </div>
      </div>
      
      <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
              activePage === item.id 
                ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
            <span className="text-sm font-semibold">{item.label}</span>
          </button>
        ))}
        
        <div className="pt-6 pb-2">
          <p className="px-3 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">System</p>
        </div>
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <span className="material-symbols-outlined text-[20px]">settings</span>
          <span className="text-sm font-medium">Settings</span>
        </button>
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-border-dark">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
          <div className="size-8 rounded-full bg-cover bg-center ring-2 ring-primary/20" style={{ backgroundImage: 'url(https://picsum.photos/id/64/100/100)' }}></div>
          <div className="flex flex-col">
            <p className="text-sm font-bold dark:text-white">Alex Morgan</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Sr. Financial Lead</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
