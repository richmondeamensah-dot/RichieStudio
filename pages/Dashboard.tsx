
import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartDataPoint, PlanningRow } from '../types';

interface DashboardProps {
  chartData: ChartDataPoint[];
  planningData: PlanningRow[];
}

const Dashboard: React.FC<DashboardProps> = ({ chartData, planningData }) => {
  const stats = useMemo(() => {
    const totalRev = planningData.filter(r => r.isHeader && r.account.includes('Revenue')).reduce((acc, r) => acc + (r.jul24 + r.aug24 + r.sep24), 0);
    const totalExp = planningData.filter(r => r.isHeader && r.account.includes('COGS')).reduce((acc, r) => acc + (r.jul24 + r.aug24 + r.sep24), 0);
    const ebitda = totalRev - totalExp;
    
    return [
      { label: 'Total Revenue', value: totalRev, change: 12.5, trend: 'up', icon: 'show_chart', color: 'emerald' },
      { label: 'OpEx / COGS', value: totalExp, change: -2.0, trend: 'down', icon: 'trending_down', color: 'orange' },
      { label: 'EBITDA', value: ebitda, change: 18.2, trend: 'up', icon: 'bar_chart', color: 'primary' },
      { label: 'Cash on Hand', value: 1800000, change: 5.4, trend: 'up', icon: 'account_balance_wallet', color: 'blue' },
    ];
  }, [planningData]);

  const formatCurrency = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}k`;
    return `$${val}`;
  };

  return (
    <div className="p-6 lg:p-10 space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-border-dark p-6 rounded-2xl shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <p className="text-slate-500 dark:text-slate-400 text-sm font-semibold uppercase tracking-wider">{stat.label}</p>
              <div className={`p-2 rounded-lg ${stat.color === 'emerald' ? 'bg-emerald-500/10 text-emerald-500' : stat.color === 'orange' ? 'bg-orange-500/10 text-orange-500' : 'bg-primary/10 text-primary'}`}>
                <span className="material-symbols-outlined text-[20px]">{stat.icon}</span>
              </div>
            </div>
            <p className="text-3xl font-black tabular-nums dark:text-white">{formatCurrency(stat.value)}</p>
            <div className="flex items-center gap-2 mt-4">
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${stat.change >= 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                {stat.change > 0 ? '+' : ''}{stat.change}%
              </span>
              <span className="text-xs text-slate-400">vs last period</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-surface-dark border border-slate-200 dark:border-border-dark p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-lg font-bold dark:text-white">Revenue & EBITDA Trend</h3>
              <p className="text-sm text-slate-500">L12M Performance Analysis</p>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <span className="size-3 rounded-full bg-primary"></span>
                <span className="text-xs font-semibold text-slate-500">Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-3 rounded-full bg-emerald-500"></span>
                <span className="text-xs font-semibold text-slate-500">EBITDA</span>
              </div>
            </div>
          </div>
          
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#137fec" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#137fec" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12 }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12 }} 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#137fec" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="ebitda" 
                  stroke="#10b981" 
                  strokeWidth={3} 
                  fill="transparent" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-border-dark p-6 rounded-2xl shadow-sm">
          <h3 className="text-lg font-bold mb-6 dark:text-white">OpEx Composition</h3>
          <div className="flex flex-col items-center justify-center py-4">
             {/* Simple Custom Donut with Conic Gradient */}
            <div className="relative size-48 rounded-full shadow-lg" style={{ background: 'conic-gradient(#137fec 0% 40%, #10b981 40% 65%, #f59e0b 65% 85%, #64748b 85% 100%)' }}>
              <div className="absolute inset-4 bg-white dark:bg-surface-dark rounded-full flex flex-col items-center justify-center">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-tight">Total OpEx</span>
                <span className="text-2xl font-black dark:text-white">$8.2M</span>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            {[
              { label: 'R&D', color: 'bg-primary', percent: '40%' },
              { label: 'Sales & Marketing', color: 'bg-emerald-500', percent: '25%' },
              { label: 'G&A', color: 'bg-amber-500', percent: '20%' },
              { label: 'Other', color: 'bg-slate-500', percent: '15%' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`size-2.5 rounded-full ${item.color}`}></span>
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{item.label}</span>
                </div>
                <span className="text-sm font-bold dark:text-white">{item.percent}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
