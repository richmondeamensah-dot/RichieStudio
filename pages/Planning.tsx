
import React, { useState } from 'react';
import { PlanningRow } from '../types';
import { analyzeFinancialData } from '../services/geminiService';

interface PlanningProps {
  data: PlanningRow[];
  onUpdate: (data: PlanningRow[]) => void;
}

const Planning: React.FC<PlanningProps> = ({ data, onUpdate }) => {
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleCellChange = (id: string, field: keyof PlanningRow, value: string) => {
    const numericValue = parseFloat(value.replace(/[^0-9.-]/g, '')) || 0;
    const newData = data.map(row => 
      row.id === id ? { ...row, [field]: numericValue } : row
    );
    onUpdate(newData);
  };

  const handleAIAnalysis = async () => {
    setIsAnalyzing(true);
    setAiAnalysis(null);
    const result = await analyzeFinancialData(data);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const formatNum = (num: number) => {
    return (num / 1000).toLocaleString() + 'k';
  };

  return (
    <div className="p-6 flex flex-col h-full overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-black dark:text-white">Q3 2024 Forecast</h1>
          <p className="text-sm text-slate-500">Last edited by Sarah Jenkins 2 hours ago</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleAIAnalysis}
            disabled={isAnalyzing}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-600 text-white font-bold py-2 px-4 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20"
          >
            <span className="material-symbols-outlined text-[20px]">psychology</span>
            {isAnalyzing ? 'Thinking...' : 'AI Insights'}
          </button>
          <button className="flex items-center gap-2 bg-primary hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-xl text-sm transition-all shadow-lg shadow-blue-500/20">
            <span className="material-symbols-outlined text-[20px]">save</span>
            Save Baseline
          </button>
        </div>
      </div>

      {aiAnalysis && (
        <div className="mb-6 bg-emerald-500/5 border border-emerald-500/20 p-6 rounded-2xl relative animate-in zoom-in-95 duration-300">
          <button onClick={() => setAiAnalysis(null)} className="absolute top-4 right-4 text-emerald-500/50 hover:text-emerald-500">
            <span className="material-symbols-outlined">close</span>
          </button>
          <div className="flex items-center gap-2 mb-4 text-emerald-500 font-bold">
            <span className="material-symbols-outlined">auto_awesome</span>
            AI Strategic Overview
          </div>
          <div className="prose prose-sm dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
            {aiAnalysis}
          </div>
        </div>
      )}

      <div className="flex-1 bg-white dark:bg-surface-dark rounded-2xl border border-slate-200 dark:border-border-dark shadow-sm overflow-hidden flex flex-col">
        <div className="p-3 border-b border-slate-200 dark:border-border-dark flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2">
            <button className="p-1.5 text-slate-500 hover:text-primary hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"><span className="material-symbols-outlined text-[20px]">filter_list</span></button>
            <div className="h-4 w-px bg-slate-300 dark:bg-slate-600"></div>
            <button className="p-1.5 text-slate-500 hover:text-primary hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"><span className="material-symbols-outlined text-[20px]">add_row_below</span></button>
            <button className="p-1.5 text-slate-500 hover:text-red-500 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"><span className="material-symbols-outlined text-[20px]">delete</span></button>
          </div>
          <div className="flex items-center gap-3">
             <div className="flex items-center gap-1.5 px-2 py-1 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] font-bold text-slate-500 uppercase">Live Sync</span>
             </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-[#151b22] shadow-sm">
              <tr>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-left border-b border-r border-slate-200 dark:border-slate-700 w-64">Account / Dept</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right border-b border-slate-200 dark:border-slate-700">Jul '24</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right border-b border-slate-200 dark:border-slate-700">Aug '24</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right border-b border-slate-200 dark:border-slate-700">Sep '24</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right border-b border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/50">Q3 Total</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right border-b border-slate-200 dark:border-slate-700">Budget</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right border-b border-slate-200 dark:border-slate-700">Var %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-sm">
              {data.map((row) => {
                const total = row.jul24 + row.aug24 + row.sep24;
                const varPct = ((total - row.budget) / row.budget) * 100;
                
                return (
                  <tr key={row.id} className={`${row.isHeader ? 'bg-slate-50/50 dark:bg-slate-800/20 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors'}`}>
                    <td className={`p-4 border-r border-slate-100 dark:border-slate-800 sticky left-0 z-10 bg-inherit ${row.isHeader ? '' : 'pl-8 text-slate-500'}`}>
                      <div className="flex items-center gap-2">
                        {row.isHeader && <span className="material-symbols-outlined text-[16px] text-slate-400">expand_more</span>}
                        {row.account}
                      </div>
                    </td>
                    <td className="p-0 border-r border-slate-100 dark:border-slate-800">
                      <input 
                        className="w-full bg-transparent border-none text-right p-4 focus:ring-1 focus:ring-inset focus:ring-primary tabular-nums dark:text-slate-200"
                        value={row.jul24}
                        onChange={(e) => handleCellChange(row.id, 'jul24', e.target.value)}
                      />
                    </td>
                    <td className="p-0 border-r border-slate-100 dark:border-slate-800">
                      <input 
                        className="w-full bg-transparent border-none text-right p-4 focus:ring-1 focus:ring-inset focus:ring-primary tabular-nums dark:text-slate-200"
                        value={row.aug24}
                        onChange={(e) => handleCellChange(row.id, 'aug24', e.target.value)}
                      />
                    </td>
                    <td className="p-0 border-r border-slate-100 dark:border-slate-800">
                      <input 
                        className="w-full bg-transparent border-none text-right p-4 focus:ring-1 focus:ring-inset focus:ring-primary tabular-nums dark:text-slate-200"
                        value={row.sep24}
                        onChange={(e) => handleCellChange(row.id, 'sep24', e.target.value)}
                      />
                    </td>
                    <td className="p-4 text-right bg-slate-50 dark:bg-slate-800/50 font-bold tabular-nums dark:text-white">{formatNum(total)}</td>
                    <td className="p-4 text-right text-slate-500 tabular-nums">{formatNum(row.budget)}</td>
                    <td className={`p-4 text-right font-bold tabular-nums ${varPct >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      {varPct.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Planning;
