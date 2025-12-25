
import React, { useState, useEffect } from 'react';
import { Page, PlanningRow, ChartDataPoint } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Budget from './pages/Budget';
import Planning from './pages/Planning';
import Reports from './pages/Reports';
import DataManagement from './pages/DataManagement';

const DEFAULT_CHART_DATA: ChartDataPoint[] = [
  { month: 'Oct', revenue: 420, ebitda: 150 },
  { month: 'Nov', revenue: 450, ebitda: 160 },
  { month: 'Dec', revenue: 580, ebitda: 210 },
  { month: 'Jan', revenue: 520, ebitda: 180 },
  { month: 'Feb', revenue: 610, ebitda: 240 },
  { month: 'Mar', revenue: 750, ebitda: 310 },
  { month: 'Apr', revenue: 820, ebitda: 340 },
  { month: 'May', revenue: 880, ebitda: 360 },
  { month: 'Jun', revenue: 950, ebitda: 390 },
  { month: 'Jul', revenue: 1050, ebitda: 440 },
  { month: 'Aug', revenue: 1120, ebitda: 480 },
  { month: 'Sep', revenue: 1240, ebitda: 520 },
];

const DEFAULT_PLANNING_DATA: PlanningRow[] = [
  { id: '1', account: '4000 - Revenue', department: 'Sales', jul24: 1400000, aug24: 1425000, sep24: 1425000, budget: 3800000, isHeader: true },
  { id: '2', account: '4100 - Subscriptions', department: 'Sales', jul24: 950000, aug24: 980000, sep24: 990000, budget: 2800000 },
  { id: '3', account: '4200 - Pro Services', department: 'Services', jul24: 450000, aug24: 445000, sep24: 435000, budget: 1000000 },
  { id: '4', account: '5000 - COGS', department: 'Operations', jul24: 300000, aug24: 310000, sep24: 320000, budget: 900000, isHeader: true },
  { id: '5', account: '5100 - Cloud Hosting', department: 'IT', jul24: 120000, aug24: 125000, sep24: 130000, budget: 350000 },
  { id: '6', account: '5200 - Customer Support', department: 'Success', jul24: 180000, aug24: 185000, sep24: 190000, budget: 550000 },
];

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>(Page.Budget);
  const [planningData, setPlanningData] = useState<PlanningRow[]>(DEFAULT_PLANNING_DATA);
  const [chartData, setChartData] = useState<ChartDataPoint[]>(DEFAULT_CHART_DATA);

  useEffect(() => {
    const saved = localStorage.getItem('finsight_planning_data');
    if (saved) setPlanningData(JSON.parse(saved));
  }, []);

  const handlePlanningUpdate = (newData: PlanningRow[]) => {
    setPlanningData(newData);
    localStorage.setItem('finsight_planning_data', JSON.stringify(newData));
  };

  const renderContent = () => {
    switch (activePage) {
      case Page.Dashboard:
        return <Dashboard chartData={chartData} planningData={planningData} />;
      case Page.Budget:
        return <Budget />;
      case Page.Planning:
        return <Planning data={planningData} onUpdate={handlePlanningUpdate} />;
      case Page.Reports:
        return <Reports planningData={planningData} />;
      case Page.DataManagement:
        return <DataManagement onDataImport={(rows) => handlePlanningUpdate(rows)} />;
      default:
        return <Dashboard chartData={chartData} planningData={planningData} />;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light dark:bg-background-dark transition-colors duration-300">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header activePage={activePage} />
        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
