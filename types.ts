
export enum Page {
  Dashboard = 'dashboard',
  Budget = 'budget',
  Planning = 'planning',
  Reports = 'reports',
  DataManagement = 'data-management'
}

export enum BudgetTab {
  Cover = 'cover',
  Executive = 'executive',
  Scenarios = 'scenarios',
  RevenuePlanner = 'revenue_planner',
  COGS = 'cogs',
  OpEx = 'opex',
  PL = 'pl',
  Detailed3S = 'detailed3s'
}

export type ScenarioType = 'Downside' | 'Base Case' | 'Upside';
export type ModelingType = 'Manual Input' | '% of Revenue' | 'From Upload';

export interface DriverRow {
  id: string;
  name: string;
  unit: string;
  downside: number | string;
  baseCase: number | string;
  upside: number | string;
  comments: string;
}

export interface DriverCategory {
  id: string;
  title: string;
  rows: DriverRow[];
}

export interface RevenueStream {
  id: string;
  name: string;
  asp: number;
  noOfStyles: number;
  qtyPerStyle: number;
  startMonth: number;
  sellThroughWeeks: number;
  distributions: number[];
}

export interface OtherRevenue {
  id: string;
  label: string;
  monthlyValues: number[];
}

export interface ExpenseItem {
  id: string;
  label: string;
  modelType: ModelingType;
  percentageOfRevenue?: number;
  monthlyValues: number[];
}

export interface OpExCategory {
  id: string;
  title: string;
  items: ExpenseItem[];
}

export interface FinancialMetric {
  label: string;
  value: number;
  change: number;
  trend: 'up' | 'down' | 'neutral';
  vsBudget?: string;
  target?: number;
}

export interface ChartDataPoint {
  month: string;
  revenue: number;
  ebitda: number;
  target?: number;
}

export interface PlanningRow {
  id: string;
  account: string;
  department: string;
  jul24: number;
  aug24: number;
  sep24: number;
  budget: number;
  isHeader?: boolean;
}

export interface Scenario {
  id: string;
  name: string;
  revenueGrowth: number;
  costMultiplier: number;
  hiringPlan: 'Aggressive' | 'Moderate' | 'Conservative';
}
