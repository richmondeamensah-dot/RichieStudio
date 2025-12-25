
import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, LineChart, Line } from 'recharts';
import { BudgetTab, RevenueStream, OtherRevenue, DriverCategory, DriverRow, ScenarioType, OpExCategory, ExpenseItem, ModelingType } from '../types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Define navigation tabs configuration
const tabs = [
  { id: BudgetTab.Cover, label: 'Cover', icon: 'menu_book' },
  { id: BudgetTab.Executive, label: 'Executive', icon: 'insights' },
  { id: BudgetTab.Scenarios, label: 'Scenarios', icon: 'tune' },
  { id: BudgetTab.RevenuePlanner, label: 'Revenue', icon: 'receipt' },
  { id: BudgetTab.COGS, label: 'COGS', icon: 'precision_manufacturing' },
  { id: BudgetTab.OpEx, label: 'OpEx', icon: 'payments' },
  { id: BudgetTab.PL, label: 'P&L', icon: 'table_view' },
];

const INITIAL_STREAMS: RevenueStream[] = [
  { id: '1', name: 'Spring 2026', asp: 320, noOfStyles: 15, qtyPerStyle: 105, startMonth: 3, sellThroughWeeks: 12, distributions: [0,0,0,0.45,0.30,0.25,0,0,0,0,0,0] },
  { id: '2', name: 'Resort 2026', asp: 320, noOfStyles: 15, qtyPerStyle: 90, startMonth: 5, sellThroughWeeks: 12, distributions: [0,0,0,0,0,0.40,0.30,0.30,0,0,0,0] },
  { id: '3', name: 'Forever Favourite', asp: 250, noOfStyles: 10, qtyPerStyle: 100, startMonth: 2, sellThroughWeeks: 12, distributions: [0,0,0.2,0.2,0.2,0.1,0.1,0.1,0.1,0,0,0] },
];

const INITIAL_COGS: ExpenseItem[] = [
  { id: 'c1', label: 'Direct Labour - COS', modelType: '% of Revenue', percentageOfRevenue: 25.7, monthlyValues: new Array(12).fill(0) },
  { id: 'c2', label: 'Raw Materials - COS', modelType: '% of Revenue', percentageOfRevenue: 8.0, monthlyValues: new Array(12).fill(0) },
  { id: 'c3', label: 'Production Consumables', modelType: 'Manual Input', monthlyValues: [1608, 2616, 2068, 6979, 4194, 8148, 4941, 3538, 5911, 4765, 3828, 4595] },
  { id: 'c4', label: 'Production Overheads', modelType: 'Manual Input', monthlyValues: new Array(12).fill(400) },
  { id: 'c5', label: 'Freight & Delivery - COS', modelType: '% of Revenue', percentageOfRevenue: 4.0, monthlyValues: new Array(12).fill(0) },
  { id: 'c6', label: 'Outsourced Production', modelType: '% of Revenue', percentageOfRevenue: 15.0, monthlyValues: new Array(12).fill(0) },
  { id: 'c7', label: 'Other Overheads', modelType: '% of Revenue', percentageOfRevenue: 0.5, monthlyValues: new Array(12).fill(0) },
  { id: 'c8', label: 'Freight and Delivery - DHL', modelType: 'From Upload', monthlyValues: new Array(12).fill(0) },
];

const INITIAL_OPEX: OpExCategory[] = [
  {
    id: 'op1',
    title: 'Operating Expenses',
    items: [
      { id: 'item1', label: 'Bank & Transaction Charges', modelType: '% of Revenue', percentageOfRevenue: 1, monthlyValues: new Array(12).fill(0) },
      { id: 'item2', label: 'Depreciation & Amortization', modelType: 'Manual Input', monthlyValues: new Array(12).fill(1500) },
      { id: 'item3', label: 'General & Admin Expenses', modelType: 'Manual Input', monthlyValues: [19663, 6724, 8719, 5962, 13779, 30875, 5499, 4076, 3718, 5436, 4108, 13191] },
      { id: 'item4', label: 'Marketing & CSR Expenses', modelType: '% of Revenue', percentageOfRevenue: 8, monthlyValues: new Array(12).fill(0) },
      { id: 'item5', label: 'Professional Services Expenses', modelType: 'Manual Input', monthlyValues: new Array(12).fill(11320) },
      { id: 'item6', label: 'Rent or lease payments', modelType: 'Manual Input', monthlyValues: new Array(12).fill(6520) },
      { id: 'item7', label: 'Travel & Transport Expenses', modelType: 'Manual Input', monthlyValues: [1500, 497, 60790, 41148, 1758, 51114, 18980, 61003, 40748, 1050, 735, 428] },
      { id: 'item8', label: 'Utility Expenses', modelType: 'From Upload', monthlyValues: new Array(12).fill(1073) },
      { id: 'item9', label: 'Wages and Salaries', modelType: 'Manual Input', monthlyValues: new Array(12).fill(39119) },
    ]
  }
];

const INITIAL_DRIVERS: DriverCategory[] = [
  {
    id: 'bs',
    title: 'Balance Sheet Assumptions',
    rows: [
      { id: 'dso', name: 'DSO', unit: 'Days', downside: 15, baseCase: 15, upside: 10, comments: 'linked' },
      { id: 'dpo', name: 'DPO', unit: 'Days', downside: 40, baseCase: 40, upside: 45, comments: 'linked' },
    ]
  },
  {
    id: 'is',
    title: 'Income Statement Drivers',
    rows: [
      { id: 'st', name: 'Sell Through Rate', unit: '%', downside: 0.8, baseCase: 0.9, upside: 1.0, comments: 'applied to collections' },
      { id: 'disc', name: 'Global Discount Rate', unit: '%', downside: 0.1, baseCase: 0.05, upside: 0.05, comments: 'off gross sales' },
    ]
  }
];

const Budget: React.FC = () => {
  const [activeTab, setActiveTab] = useState<BudgetTab>(BudgetTab.Executive);
  const [selectedScenario, setSelectedScenario] = useState<ScenarioType>('Upside');
  const [budgetYear, setBudgetYear] = useState(2026);
  
  const [streams, setStreams] = useState<RevenueStream[]>(INITIAL_STREAMS);
  const [others, setOthers] = useState<OtherRevenue[]>([{ id: 'oth1', label: 'Shipping Revenue', monthlyValues: [3408, 2775, 3867, 10499, 8077, 12805, 6745, 6745, 10624, 8549, 6499, 8574] }]);
  const [cogsItems, setCogsItems] = useState<ExpenseItem[]>(INITIAL_COGS);
  const [opexCategories, setOpexCategories] = useState<OpExCategory[]>(INITIAL_OPEX);
  const [driverCategories] = useState<DriverCategory[]>(INITIAL_DRIVERS);

  // Helper: Get driver values based on scenario
  const getDriverValue = (driverId: string): number => {
    const row = driverCategories.flatMap(c => c.rows).find(r => r.id === driverId);
    if (!row) return 0;
    const val = selectedScenario === 'Downside' ? row.downside : selectedScenario === 'Base Case' ? row.baseCase : row.upside;
    return typeof val === 'number' ? val : parseFloat(val) || 0;
  };

  // Helper: Update collection distribution based on start month
  const autoDistribute = (startMonth: number, weeks: number): number[] => {
    const dist = new Array(12).fill(0);
    const monthsNeeded = Math.ceil(weeks / 4.3);
    for (let i = 0; i < monthsNeeded; i++) {
      const idx = (startMonth + i) % 12;
      dist[idx] = 1 / monthsNeeded;
    }
    return dist;
  };

  const updateStream = (id: string, field: keyof RevenueStream, value: any) => {
    setStreams(prev => prev.map(s => {
      if (s.id !== id) return s;
      const updated = { ...s, [field]: value };
      if (field === 'startMonth' || field === 'sellThroughWeeks') {
        updated.distributions = autoDistribute(updated.startMonth, updated.sellThroughWeeks);
      }
      return updated;
    }));
  };

  // Derived Values for P&L
  const monthlyGrossSales = useMemo(() => {
    const stRate = getDriverValue('st');
    return MONTHS.map((_, i) => streams.reduce((acc, s) => acc + (s.noOfStyles * s.qtyPerStyle * s.asp * (s.distributions[i] || 0) * stRate), 0));
  }, [streams, selectedScenario]);

  const monthlyOtherIncome = useMemo(() => {
    return MONTHS.map((_, i) => others.reduce((acc, o) => acc + (o.monthlyValues[i] || 0), 0));
  }, [others]);

  const monthlyDiscounts = useMemo(() => {
    const dRate = getDriverValue('disc');
    return monthlyGrossSales.map(gross => gross * dRate);
  }, [monthlyGrossSales, selectedScenario]);

  const monthlyVAT = useMemo(() => {
    return monthlyGrossSales.map(gross => gross * 0.171);
  }, [monthlyGrossSales]);

  const monthlyNetSales = useMemo(() => {
    return monthlyGrossSales.map((gross, i) => gross - monthlyDiscounts[i] - monthlyVAT[i] + monthlyOtherIncome[i]);
  }, [monthlyGrossSales, monthlyDiscounts, monthlyVAT, monthlyOtherIncome]);

  const calculateExpenseValue = (item: ExpenseItem, monthIdx: number) => {
    const revenue = monthlyNetSales[monthIdx];
    switch (item.modelType) {
      case '% of Revenue':
        return (item.percentageOfRevenue || 0) / 100 * revenue;
      case 'Manual Input':
        return item.monthlyValues[monthIdx] || 0;
      case 'From Upload':
        // Simulation of data check; in real app this checks against a CSV state
        return item.monthlyValues[monthIdx] || 0;
      default:
        return 0;
    }
  };

  const monthlyTotalCOGS = useMemo(() => {
    return MONTHS.map((_, i) => cogsItems.reduce((acc, item) => acc + calculateExpenseValue(item, i), 0));
  }, [cogsItems, monthlyNetSales]);

  const monthlyTotalOpEx = useMemo(() => {
    return MONTHS.map((_, i) => opexCategories.reduce((acc, cat) => acc + cat.items.reduce((sum, item) => sum + calculateExpenseValue(item, i), 0), 0));
  }, [opexCategories, monthlyNetSales]);

  // Bottom Line Calculations
  const monthlyEBITDA = useMemo(() => monthlyNetSales.map((sales, i) => (sales - monthlyTotalCOGS[i]) - monthlyTotalOpEx[i]), [monthlyNetSales, monthlyTotalCOGS, monthlyTotalOpEx]);
  
  // EBIT assumes D&A is 1500 (fixed line in op1/item2)
  const monthlyEBIT = useMemo(() => monthlyEBITDA.map(ebitda => ebitda - 1500), [monthlyEBITDA]);
  
  // PBT assumes interest is approx 1303/mo (matching reference image logic)
  const monthlyPBT = useMemo(() => monthlyEBIT.map(ebit => ebit - 1303), [monthlyEBIT]);
  
  const monthlyTax = useMemo(() => monthlyPBT.map(pbt => pbt > 0 ? pbt * 0.25 : 0), [monthlyPBT]);
  
  const monthlyNetIncome = useMemo(() => monthlyPBT.map((pbt, i) => pbt - monthlyTax[i]), [monthlyPBT, monthlyTax]);

  const formatCurrency = (val: number) => (val < 0 ? `(${Math.round(Math.abs(val)).toLocaleString()})` : `$${Math.round(val).toLocaleString()}`);
  const formatNum = (val: number) => (val < 0 ? `(${Math.round(Math.abs(val)).toLocaleString()})` : Math.round(Number(val)).toLocaleString());

  const renderTabContent = () => {
    switch (activeTab) {
      case BudgetTab.Executive:
        const totalNetSales = monthlyNetSales.reduce((a,b)=>a+b,0);
        const totalEBITDA = monthlyEBITDA.reduce((a,b)=>a+b,0);
        const totalNetIncome = monthlyNetIncome.reduce((a,b)=>a+b,0);
        const h1Sales = monthlyNetSales.slice(0, 6).reduce((a,b)=>a+b,0);
        const h2Sales = monthlyNetSales.slice(6, 12).reduce((a,b)=>a+b,0);

        return (
          <div className="space-y-10 animate-in fade-in duration-500 pb-20">
             {/* Sticky Header with Controls */}
             <div className="sticky top-0 z-50 bg-background-light/90 dark:bg-[#0f172a]/95 backdrop-blur-md pb-6 pt-2 flex flex-col md:flex-row justify-between items-center gap-6 border-b border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                   <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">Executive Dashboard</h1>
                   <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em]">Operational Performance Summary</p>
                </div>
                <div className="flex items-center gap-4">
                   <div className="bg-slate-100 dark:bg-slate-800/50 p-1.5 rounded-2xl flex items-center border border-slate-200 dark:border-slate-700">
                      {[2025, 2026, 2027].map(y => (
                        <button key={y} onClick={() => setBudgetYear(y)} className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${budgetYear === y ? 'bg-white dark:bg-slate-700 shadow-xl text-primary' : 'text-slate-500 hover:text-slate-700'}`}>{y}</button>
                      ))}
                   </div>
                   <div className="flex gap-2 bg-slate-900 p-1.5 rounded-2xl border border-white/10 shadow-2xl">
                    {(['Downside', 'Base Case', 'Upside'] as ScenarioType[]).map(sc => (
                      <button key={sc} onClick={() => setSelectedScenario(sc)} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${selectedScenario === sc ? 'bg-primary text-white shadow-lg' : 'text-slate-500'}`}>{sc}</button>
                    ))}
                  </div>
                </div>
             </div>

             {/* Top Level KPI Grid */}
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'FY Net Revenue', val: totalNetSales, color: 'text-primary', bg: 'bg-primary/10', spark: monthlyNetSales },
                  { label: 'FY EBITDA', val: totalEBITDA, color: 'text-orange-500', bg: 'bg-orange-500/10', spark: monthlyEBITDA },
                  { label: 'FY Net Income', val: totalNetIncome, color: 'text-emerald-500', bg: 'bg-emerald-500/10', spark: monthlyNetIncome },
                  { label: 'EBITDA Margin', val: ((totalEBITDA / totalNetSales) * 100).toFixed(1), unit: '%', color: 'text-blue-600', bg: 'bg-blue-600/10', spark: monthlyEBITDA.map((v, i) => (v / monthlyNetSales[i]) * 100) },
                ].map((kpi, i) => (
                  <div key={i} className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-border-dark rounded-3xl p-8 shadow-sm transition-all hover:shadow-xl group">
                    <div className="flex justify-between items-start mb-6">
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{kpi.label}</p>
                      <div className={`p-2 rounded-xl ${kpi.bg} ${kpi.color}`}>
                        <span className="material-symbols-outlined text-[18px]">query_stats</span>
                      </div>
                    </div>
                    <p className={`text-4xl font-black ${kpi.color} tracking-tighter tabular-nums`}>{kpi.unit ? `${kpi.val}${kpi.unit}` : formatCurrency(kpi.val)}</p>
                    <div className="mt-6 h-10 w-full opacity-30 group-hover:opacity-100 transition-opacity">
                      <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={kpi.spark.map(v => ({ v }))}>
                            <Area type="monotone" dataKey="v" stroke="currentColor" fill="currentColor" strokeWidth={2} fillOpacity={0.2} />
                         </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                ))}
             </div>

             {/* Charts Section */}
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white dark:bg-surface-dark p-10 rounded-[2.5rem] border border-slate-200 dark:border-border-dark shadow-sm">
                   <div className="flex justify-between items-center mb-10">
                      <div>
                         <h4 className="text-xl font-black dark:text-white uppercase tracking-tight">Revenue vs profitability</h4>
                         <p className="text-xs text-slate-400 uppercase font-black tracking-widest mt-1">Monthly trend analysis</p>
                      </div>
                      <div className="flex gap-6">
                        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-primary"></div><span className="text-[10px] font-black uppercase text-slate-500">Sales</span></div>
                        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-orange-500"></div><span className="text-[10px] font-black uppercase text-slate-500">EBITDA</span></div>
                      </div>
                   </div>
                   <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={MONTHS.map((m, i) => ({ name: m, sales: monthlyNetSales[i], profit: monthlyEBITDA[i] }))}>
                            <defs>
                               <linearGradient id="execSales" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#137fec" stopOpacity={0.15}/><stop offset="95%" stopColor="#137fec" stopOpacity={0}/></linearGradient>
                               <linearGradient id="execProfit" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                            <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '16px', color: '#fff' }} />
                            <Area type="monotone" dataKey="sales" stroke="#137fec" fill="url(#execSales)" strokeWidth={4} />
                            <Area type="monotone" dataKey="profit" stroke="#f59e0b" fill="url(#execProfit)" strokeWidth={4} />
                         </AreaChart>
                      </ResponsiveContainer>
                   </div>
                </div>

                <div className="bg-slate-900 p-10 rounded-[2.5rem] shadow-2xl flex flex-col justify-between text-white border border-white/5 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-10 opacity-5"><span className="material-symbols-outlined text-[150px]">verified</span></div>
                   <div className="relative z-10">
                      <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Strategic Recap</p>
                      <div className="space-y-10">
                         <div>
                            <p className="text-slate-500 font-bold uppercase text-[9px] tracking-widest mb-2">H1 Projected Sales</p>
                            <p className="text-4xl font-black tracking-tighter">{formatCurrency(h1Sales)}</p>
                            <div className="w-full h-1.5 bg-white/10 rounded-full mt-3 overflow-hidden">
                               <div className="h-full bg-primary" style={{ width: `${(h1Sales/totalNetSales)*100}%` }}></div>
                            </div>
                         </div>
                         <div>
                            <p className="text-slate-500 font-bold uppercase text-[9px] tracking-widest mb-2">H2 Projected Sales</p>
                            <p className="text-4xl font-black tracking-tighter">{formatCurrency(h2Sales)}</p>
                            <div className="w-full h-1.5 bg-white/10 rounded-full mt-3 overflow-hidden">
                               <div className="h-full bg-emerald-500" style={{ width: `${(h2Sales/totalNetSales)*100}%` }}></div>
                            </div>
                         </div>
                         <div className="pt-8 border-t border-white/10 flex items-center justify-between">
                            <div>
                               <p className="text-slate-500 font-bold uppercase text-[9px] tracking-widest mb-1">Tax Provision</p>
                               <p className="text-2xl font-black text-red-400 tabular-nums">({formatNum(monthlyTax.reduce((a,b)=>a+b,0))})</p>
                            </div>
                            <div className="text-right">
                               <p className="text-slate-500 font-bold uppercase text-[9px] tracking-widest mb-1">Scenario Confidence</p>
                               <p className="text-2xl font-black text-emerald-400">High</p>
                            </div>
                         </div>
                      </div>
                   </div>
                   <button onClick={() => setActiveTab(BudgetTab.PL)} className="w-full py-4 mt-8 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">View Full Financial Pack</button>
                </div>
             </div>
          </div>
        );

      case BudgetTab.Scenarios:
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
             <div className="sticky top-0 z-50 bg-background-light dark:bg-[#0f172a]/95 backdrop-blur-md flex justify-between items-center p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl mb-4">
                <div className="flex items-center gap-3 ml-2">
                   <span className="material-symbols-outlined text-primary">model_training</span>
                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Live Scenario Driver Manager</span>
                </div>
                <div className="flex gap-2">
                   {(['Downside', 'Base Case', 'Upside'] as ScenarioType[]).map(sc => (
                      <button key={sc} onClick={() => setSelectedScenario(sc)} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${selectedScenario === sc ? 'bg-primary text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>{sc}</button>
                   ))}
                </div>
             </div>
             <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
                <table className="w-full text-[11px] font-medium border-collapse min-w-[1000px]">
                   <thead className="sticky top-0 z-40 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
                      <tr className="text-slate-400 uppercase tracking-widest text-[9px]">
                         <th className="p-4 text-left w-72">Key Operational Driver</th>
                         <th className="p-4 text-center">Unit</th>
                         <th className="p-4 text-center">Downside</th>
                         <th className="p-4 text-center">Base Case</th>
                         <th className="p-4 text-center">Upside</th>
                         <th className="p-4 text-center bg-primary/5 text-primary border-x border-primary/10">Live Model</th>
                         <th className="p-4 text-left">Internal Context</th>
                      </tr>
                   </thead>
                   <tbody>
                      {driverCategories.map(cat => (
                         <React.Fragment key={cat.id}>
                            <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                               <td colSpan={7} className="p-3 pl-6 font-black text-[10px] text-primary uppercase tracking-widest">{cat.title}</td>
                            </tr>
                            {cat.rows.map(row => (
                               <tr key={row.id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 transition-colors">
                                  <td className="p-4 pl-8 font-bold">{row.name}</td>
                                  <td className="p-4 text-center">{row.unit}</td>
                                  <td className="p-4 text-center text-slate-500 tabular-nums">{row.downside}</td>
                                  <td className="p-4 text-center text-slate-500 tabular-nums">{row.baseCase}</td>
                                  <td className="p-4 text-center text-slate-500 tabular-nums">{row.upside}</td>
                                  <td className="p-4 text-center bg-primary/[0.03] font-black text-slate-900 dark:text-white border-x border-primary/10">
                                     {selectedScenario === 'Downside' ? row.downside : selectedScenario === 'Base Case' ? row.baseCase : row.upside}
                                  </td>
                                  <td className="p-4 text-slate-400 italic text-[10px]">{row.comments}</td>
                               </tr>
                            ))}
                         </React.Fragment>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        );

      case BudgetTab.RevenuePlanner:
        return (
          <div className="space-y-12 animate-in fade-in duration-500 pb-20">
            <div className="sticky top-0 z-50 bg-background-light dark:bg-[#0f172a]/95 backdrop-blur-md pb-4 pt-2 flex justify-between items-end border-b border-slate-200 dark:border-slate-800">
               <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Collection Architect</h2>
               <button onClick={() => setStreams([...streams, { id: Math.random().toString(36).substr(2, 9), name: 'New Collection', asp: 300, noOfStyles: 10, qtyPerStyle: 50, startMonth: 0, sellThroughWeeks: 4, distributions: new Array(12).fill(0) }])} className="px-5 py-2.5 bg-primary text-white text-[10px] font-black uppercase rounded-xl shadow-lg">New Collection</button>
            </div>
            <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm overflow-x-auto">
              <table className="w-full text-[11px] font-medium border-collapse min-w-[1300px]">
                <thead className="sticky top-0 z-40 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
                  <tr className="text-slate-400 uppercase tracking-widest text-[9px]">
                    <th className="p-4 pl-10 text-left w-64">Collection / Series</th>
                    <th className="p-4 text-center">Styles</th>
                    <th className="p-4 text-center">Units/Style</th>
                    <th className="p-4 text-center">ASP ($)</th>
                    <th className="p-4 text-center bg-primary/5 text-primary">Revenue</th>
                    <th className="p-4 text-center">Launch Month</th>
                    {MONTHS.map(m => <th key={m} className="p-4 text-center border-l border-slate-100 dark:border-slate-800 w-16">{m}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {streams.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50 transition-all">
                      <td className="p-0 border-r border-slate-100 dark:border-slate-800 sticky left-0 z-10 bg-inherit"><input className="w-full bg-transparent border-none p-4 pl-10 font-black dark:text-white" value={s.name} onChange={(e) => updateStream(s.id, 'name', e.target.value)} /></td>
                      <td className="p-0 text-center"><input className="w-full bg-transparent border-none p-4 text-center tabular-nums dark:text-slate-300" type="number" value={s.noOfStyles} onChange={(e) => updateStream(s.id, 'noOfStyles', parseInt(e.target.value) || 0)} /></td>
                      <td className="p-0 text-center"><input className="w-full bg-transparent border-none p-4 text-center tabular-nums dark:text-slate-300" type="number" value={s.qtyPerStyle} onChange={(e) => updateStream(s.id, 'qtyPerStyle', parseInt(e.target.value) || 0)} /></td>
                      <td className="p-0 text-center"><input className="w-full bg-transparent border-none p-4 text-center tabular-nums dark:text-slate-300" type="number" value={s.asp} onChange={(e) => updateStream(s.id, 'asp', parseFloat(e.target.value) || 0)} /></td>
                      <td className="p-4 text-center font-black text-primary bg-primary/5 tabular-nums">{formatCurrency(s.noOfStyles * s.qtyPerStyle * s.asp)}</td>
                      <td className="p-0 border-l border-slate-100 dark:border-slate-800">
                        <select className="w-full bg-transparent border-none p-4 text-center text-[10px] font-black uppercase appearance-none dark:text-slate-300" value={s.startMonth} onChange={(e) => updateStream(s.id, 'startMonth', parseInt(e.target.value))}>
                          {MONTHS.map((m, i) => <option key={m} value={i} className="bg-slate-900">{m}</option>)}
                        </select>
                      </td>
                      {s.distributions.map((d, i) => (
                        <td key={i} className={`p-0 border-l border-slate-100 dark:border-slate-800 ${d > 0 ? 'bg-primary/5' : ''}`}>
                          <input 
                            className={`w-full bg-transparent border-none p-4 text-center tabular-nums font-black ${d > 0 ? 'text-primary' : 'text-slate-200 dark:text-slate-800'}`} 
                            value={d > 0 ? `${(d * 100).toFixed(0)}%` : '-'} 
                            onChange={(e) => {
                              const newVal = parseFloat(e.target.value.replace('%','')) / 100 || 0;
                              setStreams(prev => prev.map(it => it.id === s.id ? { ...it, distributions: it.distributions.map((v, idx) => idx === i ? newVal : v) } : it));
                            }}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case BudgetTab.COGS:
        return (
          <div className="space-y-8 animate-in fade-in duration-500 pb-20 overflow-visible">
             <div className="sticky top-0 z-50 bg-background-light dark:bg-[#0f172a]/95 backdrop-blur-md pb-4 pt-2 flex justify-between items-end border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Cost of Production Modeling</h2>
                <button onClick={() => setCogsItems([...cogsItems, { id: Date.now().toString(), label: 'New Direct Cost', modelType: 'Manual Input', monthlyValues: new Array(12).fill(0) }])} className="px-5 py-2.5 bg-primary text-white text-[10px] font-black uppercase rounded-xl shadow-lg">Add Line</button>
             </div>
             <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm overflow-x-auto">
                <table className="w-full text-[11px] font-medium border-collapse min-w-[1200px]">
                   <thead className="sticky top-0 z-40 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
                      <tr className="text-slate-400 uppercase tracking-widest text-[9px]">
                         <th className="p-4 pl-10 text-left w-72">Expense line</th>
                         <th className="p-4 text-center">Modelling Strategy</th>
                         <th className="p-4 text-center">Rate / Input</th>
                         {MONTHS.map(m => <th key={m} className="p-4 text-right border-l border-slate-100 dark:border-slate-800">{m}</th>)}
                         <th className="p-4 text-right bg-primary/5 text-primary border-l border-primary/10">FY Total</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {cogsItems.map(item => {
                         const total = MONTHS.reduce((acc, _, i) => acc + calculateExpenseValue(item, i), 0);
                         return (
                            <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                               <td className="p-0 border-r border-slate-100 dark:border-slate-800 sticky left-0 z-10 bg-inherit"><input value={item.label} onChange={(e) => setCogsItems(cogsItems.map(c => c.id === item.id ? {...c, label: e.target.value} : c))} className="w-full bg-transparent border-none p-4 pl-10 font-black dark:text-white" /></td>
                               <td className="p-0 text-center">
                                  <select value={item.modelType} onChange={(e) => setCogsItems(cogsItems.map(c => c.id === item.id ? {...c, modelType: e.target.value as ModelingType} : c))} className="bg-transparent border-none text-[9px] font-black uppercase p-4 text-primary w-full text-center appearance-none cursor-pointer">
                                     <option value="Manual Input" className="bg-slate-900">Manual Input</option>
                                     <option value="% of Revenue" className="bg-slate-900">% of Revenue</option>
                                     <option value="From Upload" className="bg-slate-900">From Upload</option>
                                  </select>
                               </td>
                               <td className="p-0 text-center">
                                  <input disabled={item.modelType !== '% of Revenue'} value={item.modelType === '% of Revenue' ? item.percentageOfRevenue : '-'} onChange={(e) => setCogsItems(cogsItems.map(c => c.id === item.id ? {...c, percentageOfRevenue: parseFloat(e.target.value) || 0} : c))} className="w-full bg-transparent border-none p-4 text-center font-bold tabular-nums dark:text-slate-300" />
                               </td>
                               {MONTHS.map((_, i) => <td key={i} className="p-4 text-right tabular-nums text-slate-500 border-l border-slate-100 dark:border-slate-800">{formatNum(calculateExpenseValue(item, i))}</td>)}
                               <td className="p-4 text-right bg-primary/[0.03] font-black text-primary border-l border-primary/10">{formatNum(total)}</td>
                            </tr>
                         );
                      })}
                   </tbody>
                </table>
             </div>
          </div>
        );

      case BudgetTab.OpEx:
        return (
          <div className="space-y-8 animate-in fade-in duration-500 pb-20 overflow-visible">
             <div className="sticky top-0 z-50 bg-background-light dark:bg-[#0f172a]/95 backdrop-blur-md pb-4 pt-2 flex justify-between items-end border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Operating Expenditure (OpEx)</h2>
                <button onClick={() => setOpexCategories([...opexCategories, { id: Date.now().toString(), title: 'New Department', items: [] }])} className="px-5 py-2.5 bg-slate-900 text-white text-[10px] font-black uppercase rounded-xl shadow-lg border border-white/10">Add Department</button>
             </div>
             <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm overflow-x-auto">
                <table className="w-full text-[11px] font-medium border-collapse min-w-[1300px]">
                   <thead className="sticky top-0 z-40 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
                      <tr className="text-slate-400 uppercase tracking-widest text-[9px]">
                         <th className="p-4 pl-10 text-left w-72">Account Line Item</th>
                         <th className="p-4 text-center">Model Type</th>
                         <th className="p-4 text-center">Value / %</th>
                         {MONTHS.map(m => <th key={m} className="p-4 text-right border-l border-slate-100 dark:border-slate-800">{m}</th>)}
                         <th className="p-4 text-right bg-primary/5 text-primary border-l border-primary/10">FY Total</th>
                      </tr>
                   </thead>
                   <tbody>
                      {opexCategories.map(cat => (
                         <React.Fragment key={cat.id}>
                            <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700">
                               <td colSpan={15} className="p-3 pl-6 font-black text-[10px] text-primary uppercase tracking-[0.2em] group flex justify-between items-center">
                                  <span>{cat.title}</span>
                                  <button onClick={() => {
                                     const newItem: ExpenseItem = { id: Date.now().toString(), label: 'New Expense Line', modelType: 'Manual Input', monthlyValues: new Array(12).fill(0) };
                                     setOpexCategories(opexCategories.map(c => c.id === cat.id ? {...c, items: [...c.items, newItem]} : c));
                                  }} className="opacity-0 group-hover:opacity-100 text-[8px] font-black bg-white dark:bg-slate-900 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm transition-all uppercase">Add Line</button>
                               </td>
                            </tr>
                            {cat.items.map(item => {
                               const total = MONTHS.reduce((acc, _, i) => acc + calculateExpenseValue(item, i), 0);
                               return (
                                  <tr key={item.id} className="border-b border-slate-100 dark:border-slate-800/30 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                                     <td className="p-0 border-r border-slate-100 dark:border-slate-800 sticky left-0 z-10 bg-inherit"><input value={item.label} onChange={(e) => {
                                        const newVal = e.target.value;
                                        setOpexCategories(opexCategories.map(c => ({...c, items: c.items.map(i => i.id === item.id ? {...i, label: newVal} : i)})));
                                     }} className="w-full bg-transparent border-none p-4 pl-10 font-bold dark:text-white" /></td>
                                     <td className="p-0 text-center">
                                        <select value={item.modelType} onChange={(e) => {
                                           const newVal = e.target.value as ModelingType;
                                           setOpexCategories(opexCategories.map(c => ({...c, items: c.items.map(i => i.id === item.id ? {...i, modelType: newVal} : i)})));
                                        }} className="bg-transparent border-none text-[8px] font-black uppercase p-4 text-primary w-full text-center appearance-none cursor-pointer">
                                           <option value="Manual Input" className="bg-slate-900">Manual Input</option>
                                           <option value="% of Revenue" className="bg-slate-900">% of Revenue</option>
                                           <option value="From Upload" className="bg-slate-900">From Upload</option>
                                        </select>
                                     </td>
                                     <td className="p-0 text-center">
                                        <input value={item.modelType === '% of Revenue' ? item.percentageOfRevenue : (item.modelType === 'From Upload' ? '-' : item.monthlyValues[0])} onChange={(e) => {
                                           const val = parseFloat(e.target.value) || 0;
                                           setOpexCategories(opexCategories.map(c => ({...c, items: c.items.map(i => {
                                              if (i.id !== item.id) return i;
                                              return i.modelType === '% of Revenue' ? {...i, percentageOfRevenue: val} : {...i, monthlyValues: new Array(12).fill(val)};
                                           })})));
                                        }} className="w-full bg-transparent border-none p-4 text-center font-bold tabular-nums dark:text-slate-300" />
                                     </td>
                                     {MONTHS.map((_, i) => <td key={i} className="p-4 text-right tabular-nums border-l border-slate-100 dark:border-slate-800 text-slate-500">{formatNum(calculateExpenseValue(item, i))}</td>)}
                                     <td className="p-4 text-right bg-primary/[0.03] font-black text-primary border-l border-primary/10">{formatNum(total)}</td>
                                  </tr>
                               );
                            })}
                         </React.Fragment>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        );

      case BudgetTab.PL:
        return (
          <div className="space-y-6 animate-in fade-in duration-500 pb-20 overflow-visible">
             <div className="sticky top-0 z-50 bg-background-light dark:bg-[#0f172a]/95 backdrop-blur-md pb-4 pt-2 flex justify-between items-center border-b border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                   <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Income Statement Forecast</h2>
                   <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Fiscal Year {budgetYear} | Scenario: {selectedScenario}</p>
                </div>
                <button className="px-5 py-2 bg-primary text-white text-[10px] font-black uppercase rounded-xl shadow-lg flex items-center gap-2 transition-all hover:scale-105 active:scale-95">
                   <span className="material-symbols-outlined text-[16px]">download</span> Export P&L Package
                </button>
             </div>
             <div className="bg-white dark:bg-surface-dark rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl overflow-x-auto">
                <table className="w-full text-[11px] font-medium border-collapse min-w-[1500px]">
                   <thead className="sticky top-0 z-40 bg-slate-900 text-white shadow-xl">
                      <tr className="text-[10px] font-black uppercase tracking-widest">
                         <th className="p-4 pl-10 text-left bg-slate-900 border-r border-slate-800 w-80">Financial Metric</th>
                         {MONTHS.map(m => <th key={m} className="p-4 text-right border-l border-slate-800">{m}-{budgetYear % 100}</th>)}
                         <th className="p-4 text-right bg-primary border-l border-white/10">Full Year</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums font-mono text-[10px]">
                      <tr className="bg-primary/5 font-black uppercase tracking-[0.2em] text-primary"><td colSpan={14} className="p-2 pl-10">Revenue Streams</td></tr>
                      {streams.map(s => (
                        <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                           <td className="p-3 pl-10 text-slate-700 dark:text-slate-300">{s.name}</td>
                           {MONTHS.map((_, i) => <td key={i} className="p-3 text-right">{formatNum(s.noOfStyles * s.qtyPerStyle * s.asp * (s.distributions[i] || 0) * getDriverValue('st'))}</td>)}
                           <td className="p-3 text-right font-black">{formatNum(s.noOfStyles * s.qtyPerStyle * s.asp * getDriverValue('st'))}</td>
                        </tr>
                      ))}
                      <tr className="bg-slate-50/50 dark:bg-slate-900/40 font-black border-t-2 border-slate-200">
                         <td className="p-4 pl-10 uppercase tracking-widest text-slate-900 dark:text-white">Total Gross Sales</td>
                         {monthlyGrossSales.map((v, i) => <td key={i} className="p-4 text-right text-slate-900 dark:text-white">{formatNum(v)}</td>)}
                         <td className="p-4 text-right bg-primary/10 text-slate-900 dark:text-white">{formatNum(monthlyGrossSales.reduce((a,b)=>a+b,0))}</td>
                      </tr>
                      <tr>
                         <td className="p-3 pl-10 text-slate-400">Less: Discount</td>
                         {monthlyDiscounts.map((v, i) => <td key={i} className="p-3 text-right text-slate-400">({formatNum(v)})</td>)}
                         <td className="p-3 text-right text-slate-400">({formatNum(monthlyDiscounts.reduce((a,b)=>a+b,0))})</td>
                      </tr>
                      <tr>
                         <td className="p-3 pl-10 text-slate-400">Less: VAT/NHIL</td>
                         {monthlyVAT.map((v, i) => <td key={i} className="p-3 text-right text-slate-400">({formatNum(v)})</td>)}
                         <td className="p-3 text-right text-slate-400">({formatNum(monthlyVAT.reduce((a,b)=>a+b,0))})</td>
                      </tr>
                      <tr>
                         <td className="p-3 pl-10 text-slate-400">Other Income - Shipping Revenue</td>
                         {monthlyOtherIncome.map((v, i) => <td key={i} className="p-3 text-right text-slate-400">{formatNum(v)}</td>)}
                         <td className="p-3 text-right text-slate-400">{formatNum(monthlyOtherIncome.reduce((a,b)=>a+b,0))}</td>
                      </tr>
                      <tr className="bg-slate-900 text-white font-black border-y border-slate-700">
                         <td className="p-4 pl-10 uppercase tracking-widest">Total Net Sales</td>
                         {monthlyNetSales.map((v, i) => <td key={i} className="p-4 text-right">{formatNum(v)}</td>)}
                         <td className="p-4 text-right bg-primary">{formatNum(monthlyNetSales.reduce((a,b)=>a+b,0))}</td>
                      </tr>
                      <tr className="bg-blue-500/5 font-black uppercase tracking-[0.2em] text-blue-600"><td colSpan={14} className="p-2 pl-10">Cost of Production (COGS)</td></tr>
                      {cogsItems.map(item => (
                         <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20">
                            <td className="p-3 pl-10 text-slate-700 dark:text-slate-300">{item.label}</td>
                            {MONTHS.map((_, i) => <td key={i} className="p-3 text-right">{formatNum(calculateExpenseValue(item, i))}</td>)}
                            <td className="p-3 text-right font-black">{formatNum(MONTHS.reduce((acc,_,i)=>acc+calculateExpenseValue(item, i),0))}</td>
                         </tr>
                      ))}
                      <tr className="bg-slate-50/50 dark:bg-slate-900/40 font-black border-y border-slate-200">
                         <td className="p-4 pl-10 uppercase tracking-widest text-slate-900 dark:text-white">Total Cost of Production</td>
                         {monthlyTotalCOGS.map((v, i) => <td key={i} className="p-4 text-right text-slate-900 dark:text-white">{formatNum(v)}</td>)}
                         <td className="p-4 text-right font-black text-slate-900 dark:text-white">{formatNum(monthlyTotalCOGS.reduce((a,b)=>a+b,0))}</td>
                      </tr>
                      <tr className="bg-emerald-500 text-white font-black">
                         <td className="p-4 pl-10 uppercase tracking-[0.3em]">Gross Profit</td>
                         {monthlyNetSales.map((v, i) => <td key={i} className="p-4 text-right">{formatNum(v - monthlyTotalCOGS[i])}</td>)}
                         <td className="p-4 text-right">{formatNum(monthlyNetSales.reduce((a,b)=>a+b,0) - monthlyTotalCOGS.reduce((a,b)=>a+b,0))}</td>
                      </tr>
                      <tr className="bg-orange-500/5 font-black uppercase tracking-[0.2em] text-orange-600"><td colSpan={14} className="p-2 pl-10">Operating Expenses (OpEx)</td></tr>
                      {opexCategories.flatMap(c => c.items).map(item => (
                         <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20">
                            <td className="p-3 pl-10 text-slate-700 dark:text-slate-300">{item.label}</td>
                            {MONTHS.map((_, i) => <td key={i} className="p-3 text-right">{formatNum(calculateExpenseValue(item, i))}</td>)}
                            <td className="p-3 text-right font-black">{formatNum(MONTHS.reduce((acc,_,i)=>acc+calculateExpenseValue(item, i),0))}</td>
                         </tr>
                      ))}
                      <tr className="bg-slate-50/50 dark:bg-slate-900/40 font-black border-y border-slate-200">
                         <td className="p-4 pl-10 uppercase tracking-widest text-slate-900 dark:text-white">Total Operating Expenses</td>
                         {monthlyTotalOpEx.map((v, i) => <td key={i} className="p-4 text-right text-slate-900 dark:text-white">{formatNum(v)}</td>)}
                         <td className="p-4 text-right font-black text-slate-900 dark:text-white">{formatNum(monthlyTotalOpEx.reduce((a,b)=>a+b,0))}</td>
                      </tr>

                      {/* Bottom Line Metrics */}
                      <tr className="bg-slate-100 dark:bg-slate-900/80 font-black">
                         <td className="p-4 pl-10 uppercase text-slate-600">EBITDA</td>
                         {monthlyEBITDA.map((v, i) => <td key={i} className="p-4 text-right text-slate-600">{formatNum(v)}</td>)}
                         <td className="p-4 text-right text-slate-600">{formatNum(monthlyEBITDA.reduce((a,b)=>a+b,0))}</td>
                      </tr>
                      <tr className="bg-slate-100 dark:bg-slate-900/80 font-black">
                         <td className="p-4 pl-10 uppercase text-slate-600">EBIT (Operating Profit)</td>
                         {monthlyEBIT.map((v, i) => <td key={i} className="p-4 text-right text-slate-600">{formatNum(v)}</td>)}
                         <td className="p-4 text-right text-slate-600">{formatNum(monthlyEBIT.reduce((a,b)=>a+b,0))}</td>
                      </tr>
                      <tr className="bg-slate-100 dark:bg-slate-900/80 font-black">
                         <td className="p-4 pl-10 uppercase text-slate-600">PBT (Profit Before Tax)</td>
                         {monthlyPBT.map((v, i) => <td key={i} className="p-4 text-right text-slate-600">{formatNum(v)}</td>)}
                         <td className="p-4 text-right text-slate-600">{formatNum(monthlyPBT.reduce((a,b)=>a+b,0))}</td>
                      </tr>
                      <tr className="bg-red-500/5 font-black text-red-600">
                         <td className="p-4 pl-10 uppercase italic">Tax (25% of PBT if > 0)</td>
                         {monthlyTax.map((v, i) => <td key={i} className="p-4 text-right">({formatNum(v)})</td>)}
                         <td className="p-4 text-right">({formatNum(monthlyTax.reduce((a,b)=>a+b,0))})</td>
                      </tr>
                      <tr className="bg-primary text-white font-black text-lg shadow-2xl">
                         <td className="p-6 pl-10 uppercase tracking-[0.4em]">Net Income</td>
                         {monthlyNetIncome.map((v, i) => <td key={i} className="p-6 text-right">{formatNum(v)}</td>)}
                         <td className="p-6 text-right">{formatNum(monthlyNetIncome.reduce((a,b)=>a+b,0))}</td>
                      </tr>
                   </tbody>
                </table>
             </div>
          </div>
        );

      case BudgetTab.Cover:
        return (
          <div className="max-w-4xl mx-auto space-y-20 py-32 animate-in fade-in zoom-in-95 duration-1000 text-center relative overflow-hidden">
             <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/20 blur-[150px] rounded-full -z-10 animate-pulse"></div>
             <div className="space-y-6">
                <h1 className="text-[100px] font-black text-slate-900 dark:text-white tracking-tighter leading-none transition-all hover:scale-105 cursor-default">CB MASTER<br/><span className="text-primary italic">FP&A SUITE</span></h1>
                <div className="h-2 w-48 bg-primary mx-auto rounded-full"></div>
                <p className="text-xl text-slate-400 font-light uppercase tracking-[0.8em] max-w-2xl mx-auto">Fiscal Year {budgetYear} Architecture</p>
             </div>
             <div className="grid grid-cols-2 gap-12 text-left pt-20">
                <div className="bg-white dark:bg-surface-dark p-12 rounded-[3.5rem] shadow-2xl border border-slate-100 dark:border-slate-800 space-y-6">
                   <h3 className="text-xs font-black text-primary uppercase tracking-[0.4em]">System Map</h3>
                   <div className="space-y-5">
                      {tabs.slice(1).map((t, i) => (
                         <div key={t.id} onClick={() => setActiveTab(t.id)} className="flex items-center justify-between group cursor-pointer border-b border-slate-50 dark:border-slate-800 pb-2">
                            <div className="flex items-center gap-6"><span className="text-slate-300 dark:text-slate-700 font-black italic text-2xl">0{i+1}</span><span className="font-black uppercase tracking-widest text-slate-700 dark:text-white group-hover:translate-x-2 transition-transform">{t.label}</span></div>
                            <span className="material-symbols-outlined text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">north_east</span>
                         </div>
                      ))}
                   </div>
                </div>
                <div className="bg-slate-900 text-white p-12 rounded-[3.5rem] flex flex-col justify-center space-y-8 shadow-2xl">
                   <p className="text-2xl font-light italic leading-relaxed text-slate-300">"Built for high-fidelity strategic navigation. Real-time modeling for {budgetYear} execution."</p>
                   <div className="flex items-center gap-5"><div className="size-14 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30"><span className="material-symbols-outlined text-primary text-3xl">verified</span></div><div><p className="text-sm font-black uppercase tracking-widest">FP&A CERTIFIED</p><p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Office of the CFO</p></div></div>
                </div>
             </div>
          </div>
        );
      
      default: return null;
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-background-light dark:bg-[#0f172a] font-display transition-colors duration-500">
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-10 pt-4 shrink-0 overflow-x-auto z-40">
        <div className="flex items-center gap-1 min-w-max pb-3">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2.5 px-6 py-2.5 text-[9.5px] font-black uppercase tracking-[0.25em] transition-all rounded-2xl border border-transparent ${activeTab === tab.id ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200'}`}>
              <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>{tab.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-8 lg:p-12 transition-all">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default Budget;
