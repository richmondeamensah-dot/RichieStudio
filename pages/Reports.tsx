
import React from 'react';
import { PlanningRow } from '../types';

interface ReportsProps {
  planningData: PlanningRow[];
}

const Reports: React.FC<ReportsProps> = ({ planningData }) => {
  const revItems = planningData.filter(r => !r.isHeader && r.account.match(/4\d{3}/));
  const expItems = planningData.filter(r => !r.isHeader && r.account.match(/5\d{3}/));

  const sumItems = (items: PlanningRow[]) => items.reduce((acc, r) => acc + (r.jul24 + r.aug24 + r.sep24), 0);
  const sumBudget = (items: PlanningRow[]) => items.reduce((acc, r) => acc + r.budget, 0);

  const totalRev = sumItems(revItems);
  const totalExp = sumItems(expItems);
  const budgetRev = sumBudget(revItems);
  const budgetExp = sumBudget(expItems);

  const format = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 0 });

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex justify-between items-end border-b border-slate-200 dark:border-slate-800 pb-8">
        <div>
          <h1 className="text-4xl font-black dark:text-white tracking-tight">Consolidated P&L</h1>
          <p className="text-slate-500 mt-2 font-medium">Fiscal Year 2024 • Jan - Sep Actuals & Forecast</p>
        </div>
        <div className="flex gap-2">
           <button className="h-10 px-4 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-white text-sm font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">download</span> Export PDF
           </button>
        </div>
      </div>

      <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-border-dark rounded-2xl overflow-hidden shadow-xl">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-xs font-bold uppercase tracking-widest border-b border-slate-200 dark:border-slate-700">
              <th className="px-8 py-4">Line Item</th>
              <th className="px-8 py-4 text-right">Actual / Forecast</th>
              <th className="px-8 py-4 text-right">Budget</th>
              <th className="px-8 py-4 text-right">Variance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 dark:text-slate-200">
            {/* Revenue */}
            <tr className="bg-slate-50/50 dark:bg-slate-900/40 font-bold">
              <td className="px-8 py-4 uppercase tracking-wider text-xs text-primary">Revenue</td>
              <td className="px-8 py-4 text-right tabular-nums">{format(totalRev)}</td>
              <td className="px-8 py-4 text-right tabular-nums text-slate-500">{format(budgetRev)}</td>
              <td className="px-8 py-4 text-right tabular-nums text-emerald-500">+{format(totalRev - budgetRev)}</td>
            </tr>
            {revItems.map(item => (
              <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="px-8 py-3 pl-16 text-slate-500">{item.account}</td>
                <td className="px-8 py-3 text-right tabular-nums">{format(item.jul24 + item.aug24 + item.sep24)}</td>
                <td className="px-8 py-3 text-right tabular-nums text-slate-400">{format(item.budget)}</td>
                <td className="px-8 py-3 text-right tabular-nums">{( ( (item.jul24+item.aug24+item.sep24) / item.budget - 1) * 100).toFixed(1)}%</td>
              </tr>
            ))}

            {/* Expenses */}
            <tr className="bg-slate-50/50 dark:bg-slate-900/40 font-bold">
              <td className="px-8 py-4 uppercase tracking-wider text-xs text-orange-500">Cost of Goods Sold</td>
              <td className="px-8 py-4 text-right tabular-nums">({format(totalExp)})</td>
              <td className="px-8 py-4 text-right tabular-nums text-slate-500">({format(budgetExp)})</td>
              <td className="px-8 py-4 text-right tabular-nums text-red-500">({format(totalExp - budgetExp)})</td>
            </tr>
            {expItems.map(item => (
              <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="px-8 py-3 pl-16 text-slate-500">{item.account}</td>
                <td className="px-8 py-3 text-right tabular-nums">{format(item.jul24 + item.aug24 + item.sep24)}</td>
                <td className="px-8 py-3 text-right tabular-nums text-slate-400">{format(item.budget)}</td>
                <td className="px-8 py-3 text-right tabular-nums">{( ( (item.jul24+item.aug24+item.sep24) / item.budget - 1) * 100).toFixed(1)}%</td>
              </tr>
            ))}

            {/* Totals */}
            <tr className="bg-primary/10 border-t-2 border-primary font-black text-lg">
              <td className="px-8 py-6 dark:text-white">Net Operating Income</td>
              <td className="px-8 py-6 text-right tabular-nums dark:text-white">{format(totalRev - totalExp)}</td>
              <td className="px-8 py-6 text-right tabular-nums text-primary/60">{format(budgetRev - budgetExp)}</td>
              <td className="px-8 py-6 text-right tabular-nums text-emerald-500">+{format((totalRev - totalExp) - (budgetRev - budgetExp))}</td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div className="text-center text-xs text-slate-500 py-10 border-t border-slate-200 dark:border-slate-800">
        Confidential Internal Document • FinSight FP&A Platform • Generated {new Date().toLocaleDateString()}
      </div>
    </div>
  );
};

export default Reports;
