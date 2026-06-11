# RichieStudio — Design & Engineering Guide

## Project Overview
**FinSight FP&A Suite** — A financial planning & analysis tool built for CFOs and financial controllers. Provides executive dashboards, scenario-based budgeting, AI-powered forecasting, and CSV/Google Sheets data ingestion. Built with React 19, TypeScript, Vite 6, and Tailwind CSS (CDN). Uses Recharts for data visualisation and Google Generative AI (Gemini) for AI insights.

## Stack
| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite 6 |
| Styling | Tailwind CSS (CDN, no PostCSS) |
| Icons | Material Symbols Outlined (Google CDN) |
| Animations | Framer Motion 11 |
| Charts | Recharts 3 |
| AI | `@google/genai` → Gemini 2.5 Pro with extended thinking |
| Fonts | Manrope (display + body) via Google Fonts |

## Branch
Develop on `claude/claude-md-docs-fa46mu`.

---

## Development Workflow

### Setup & Running
```bash
npm install          # install dependencies
npm run dev          # dev server at http://localhost:3000
npm run build        # production build → dist/
npm run preview      # preview production build
```

### Environment Variables
Create a `.env.local` (or `.env`) in the project root:
```
GEMINI_API_KEY=your_google_ai_api_key
```
`vite.config.ts` injects `GEMINI_API_KEY` into the client bundle via `define`. The key is accessed in `services/geminiService.ts` as `process.env.GEMINI_API_KEY`.

### No Backend
This is a **fully client-side** application. All data lives in:
- In-memory React state (passed down from `App.tsx`)
- `localStorage` (planning rows persisted via `JSON.stringify`)
- External CSVs fetched at runtime (Google Sheets public export or uploaded files)

---

## File Structure
```
/
├── App.tsx                    # Root — page enum, global state, routing, layout
├── index.html                 # Tailwind CDN config, fonts, design tokens, import maps
├── index.tsx                  # React 19 root mount (createRoot)
├── types.ts                   # All shared TypeScript interfaces & enums
├── vite.config.ts             # Vite config (port 3000, @ alias, GEMINI_API_KEY define)
├── tsconfig.json              # TypeScript config (target ES2022, bundler resolution)
├── package.json               # Dependencies & npm scripts
├── metadata.json              # Project metadata
│
├── components/
│   ├── Header.tsx             # Top bar — dynamic page title, fiscal year selector, YTD toggle
│   ├── Sidebar.tsx            # Left nav — logo, nav items, user profile (hidden on mobile)
│   └── ui/                    # Reusable component library
│       ├── index.ts           # Barrel export for all UI components
│       ├── Card.tsx           # Motion card with optional glassmorphism
│       ├── Button.tsx         # Variant system: primary | secondary | ghost | danger | success
│       ├── Badge.tsx          # Status chip: 7 colour variants, optional dot + icon
│       ├── KpiCard.tsx        # Financial metric card with delta indicator
│       ├── Skeleton.tsx       # Shimmer loading placeholders (text/circle/rect/card variants)
│       └── PageWrapper.tsx    # Motion wrapper with optional stagger container
│
├── pages/
│   ├── Dashboard.tsx          # Executive overview — 4 KPI cards, area chart, donut chart
│   ├── Budget.tsx             # Master budget — 8 tabbed sections (see Budget Tabs below)
│   ├── Planning.tsx           # Q3 forecast spreadsheet with AI insights (Gemini)
│   ├── Reports.tsx            # Consolidated P&L statement with actual vs budget
│   └── DataManagement.tsx     # Google Sheets & CSV file data ingestion
│
├── services/
│   ├── geminiService.ts       # Google AI integration — analyzeFinancialData()
│   └── dataService.ts         # CSV fetch, parse, and map to PlanningRow[]
│
└── utils/
    └── design.ts              # Animation variants, number formatters, cn(), chart defaults
```

---

## Key Architecture Decisions

### Routing
There is no React Router. Navigation is a simple `activePage: Page` state in `App.tsx` (enum with 5 values). The `<Sidebar>` calls `setActivePage()`; the `App` renders the matching page component.

### State Management
No Redux or Zustand. All state lives in `App.tsx` and is passed via props:
- `chartData: ChartDataPoint[]` — 12-month revenue/EBITDA series (hardcoded mock)
- `planningData: PlanningRow[]` / `setPlanningData` — editable Q3 forecast rows (localStorage-persisted)

### Tailwind via CDN
Tailwind is loaded from `cdn.tailwindcss.com` — **there is no `tailwind.config.js`**. Design tokens are defined as CSS custom properties in `<style>` inside `index.html` and referenced as Tailwind theme extensions in the inline `tailwind.config` script block. Any new design token must be added to `index.html`, not a config file.

### Import Maps (index.html)
ESM imports for React, ReactDOM, Recharts, Framer Motion, and Lucide are resolved via an `importmap` script in `index.html` pointing to `esm.sh` CDN URLs. When adding a new npm package, you must add it to both `package.json` (for TypeScript types) and the import map (for runtime resolution).

---

## Types Reference (`types.ts`)

### Enums
```ts
enum Page { Dashboard, Budget, Planning, Reports, DataManagement }
enum BudgetTab { Cover, Executive, Scenarios, RevenuePlanner, COGS, OpEx, PnL, Detailed3S }
enum ScenarioType { Downside = 'downside', Base = 'base', Upside = 'upside' }
enum ModelingType { PercentOfRevenue = '%_of_revenue', ManualInput = 'manual_input' }
```

### Core Data Interfaces
```ts
interface ChartDataPoint { month: string; revenue: number; ebitda: number; }
interface PlanningRow {
  id: string; account: string; department: string;
  jul24: number; aug24: number; sep24: number; budget: number; isHeader?: boolean;
}
interface FinancialMetric { label: string; value: number; delta?: number; format: 'currency'|'percent'|'compact'; }
interface RevenueStream { id: string; name: string; asp: number; styles: number; distribution: number[]; }
interface ExpenseItem { id: string; label: string; amount: number; modelingType: ModelingType; percentOfRevenue?: number; }
interface Scenario { type: ScenarioType; revenueGrowth: number; costMultiplier: number; hiringPlan: number; }
```

---

## UI Component Library (`components/ui/`)

Import from the barrel: `import { Button, Card, Badge, KpiCard, Skeleton, PageWrapper } from '@/components/ui';`

### Button
```tsx
<Button variant="primary" size="md" icon="add" loading={false} onClick={...}>
  Label
</Button>
// variants: primary | secondary | ghost | danger | success
// sizes: xs | sm | md | lg
```

### Card
```tsx
<Card hover glass className="...">
  {children}
</Card>
// hover: enables whileHover scale + border glow
// glass: applies bg-white/5 backdrop-blur-sm border-white/10
```

### Badge
```tsx
<Badge variant="success" dot icon="check_circle">Active</Badge>
// variants: default | primary | success | warning | danger | info | purple
```

### KpiCard
```tsx
<KpiCard
  label="Total Revenue"
  value={1240000}
  delta={12.4}
  format="currency"      // currency | compact | percent
  icon="payments"
/>
```

### Skeleton
```tsx
<Skeleton variant="card" />
// variants: text | title | circle | rect | card
// width/height props for rect variant
```

### PageWrapper
```tsx
<PageWrapper stagger>    // stagger wraps children in stagger container
  {children}
</PageWrapper>
```

---

## Services

### `services/geminiService.ts`
```ts
analyzeFinancialData(data: PlanningRow[]): Promise<string>
```
- Sends planning rows as JSON to **Gemini 2.5 Pro** (`gemini-2.5-pro-preview-06-05`)
- Uses extended thinking with `thinkingBudget: 4000`
- Returns a markdown-formatted FP&A analysis with risks, trends, and 3 strategic recommendations
- Called from `Planning.tsx` when user clicks "AI Insights"

### `services/dataService.ts`
```ts
getGoogleSheetCsvUrl(sheetId: string): string   // converts Sheet ID to public CSV export URL
fetchCsvData(url: string): Promise<PlanningRow[]>
parseCsvText(text: string): Record<string, string>[]
mapToPlanningRows(rows: Record<string, string>[]): PlanningRow[]
```
- Required CSV columns (case-insensitive): `Account`, `Department`, `Jul24`, `Aug24`, `Sep24`, `Budget`, `IsHeader`
- Called from `DataManagement.tsx`

---

## Utils (`utils/design.ts`)

### Animation Variants (import and spread into Framer Motion)
```ts
import { fadeIn, slideUp, slideDown, scaleIn, pageTransition,
         staggerContainer, staggerItem, cardHover, buttonTap } from '@/utils/design';

<motion.div variants={pageTransition} initial="hidden" animate="visible">
<motion.ul variants={staggerContainer} initial="hidden" animate="visible">
  <motion.li variants={staggerItem}>...</motion.li>
```

### Number Formatters
```ts
import { formatCurrency, formatCompact, formatPercent, formatNumber, formatDelta } from '@/utils/design';

formatCurrency(1240000)   // "$1,240,000"
formatCompact(1240000)    // "$1.24M"
formatPercent(0.124)      // "12.4%"
formatNumber(1240000)     // "1,240,000"
formatDelta(12.4)         // "+12.4%"
```
Always use these — **never raw `.toFixed()`** or bare number literals in UI.

### Utilities
```ts
deltaColour(delta: number): string   // "text-emerald-400" | "text-red-400" | "text-slate-400"
deltaIcon(delta: number): string     // "trending_up" | "trending_down" | "trending_flat"
cn(...classes: string[]): string     // class merger (like clsx)
```

### Chart Defaults
```ts
import { CHART_COLORS, chartAxisStyle, chartGridProps, chartTooltipStyle } from '@/utils/design';
// CHART_COLORS: ['#137fec', '#818cf8', '#34d399', '#fb923c', '#f472b6']
```

---

## Page Reference

### Dashboard (`pages/Dashboard.tsx`)
- 4 `KpiCard` components: Total Revenue, OpEx/COGS, EBITDA, Cash on Hand
- Area chart (Recharts): Revenue & EBITDA L12M with dual Y-axis
- Donut/Pie chart: OpEx composition breakdown
- Data comes from `chartData` prop (mock, defined in `App.tsx`)

### Budget (`pages/Budget.tsx`) — Most Complex Page
8-tab layout driven by `BudgetTab` enum:
1. **Cover** — Title page, system map, FY selector, certification badge
2. **Executive** — KPI grid, area chart, strategic recap sidebar
3. **Scenarios** — Driver table (DSO, DPO, Sell-Through, Discount Rate) × 3 scenarios
4. **Revenue Planner** — Editable table: collections by brand (ASP × styles × distribution × 12 months)
5. **COGS** — Cost modeling table per item, `ModelingType` toggle (% of revenue vs manual)
6. **OpEx** — Nested department expense categories with inline editing
7. **P&L** — Full income statement: Revenue → Gross Profit → EBITDA → EBIT → PBT → Tax → Net Income (12-month columns + FY total)
8. **Detailed 3S** — Stub (empty)

Scenario selector (`ScenarioType`) at top applies multipliers to all calculations.

### Planning (`pages/Planning.tsx`)
- Editable spreadsheet: rows from `planningData` prop (localStorage-persisted)
- Columns: Account, Department, Jul24, Aug24, Sep24, Q3 Total (computed), Budget, Var% (computed)
- "AI Insights" button calls `geminiService.analyzeFinancialData()` and shows markdown result
- Add/delete row support; live sync status indicator

### Reports (`pages/Reports.tsx`)
- Consolidated P&L: Revenue section (grouped by account) + Expenses section
- Actual vs Budget columns, variance amount and %
- Net Operating Income summary row
- "Export PDF" button (UI only — no implementation)

### DataManagement (`pages/DataManagement.tsx`)
- **Google Sheets**: paste Sheet ID → calls `dataService.getGoogleSheetCsvUrl()` → `fetchCsvData()` → sets `planningData`
- **CSV Upload**: drag-and-drop or file input → `parseCsvText()` → `mapToPlanningRows()` → sets `planningData`
- Schema helper showing required column names

---

## World-Class Design Principles

### 1. Visual Hierarchy
- Every screen has **one** primary focal point. Everything else defers.
- Use **size contrast** (not just colour) to establish rank.
- Group related elements with proximity; separate unrelated with space.
- Headlines: `font-black tracking-tight`, body: `font-medium`, captions: `font-normal text-xs`.

### 2. Colour System (Dark-First)
| Token | Value | Usage |
|---|---|---|
| `primary` | `#137fec` | CTAs, active states, links |
| `background-dark` | `#0f172a` | App background |
| `surface-dark` | `#1e293b` | Cards, panels |
| `surface-dark-highlight` | `#334155` | Hover states, dividers |
| `border-dark` | `#334155` | Borders |

**Rules:**
- Never use more than **3 accent colours** per screen.
- Status colours: green `#22c55e`, amber `#f59e0b`, red `#ef4444`.
- Avoid pure white text on dark; prefer `slate-100` (`#f1f5f9`).
- Use opacity (`/80`, `/60`) for secondary and tertiary text.

### 3. Typography
- **Display**: Manrope — use for all headings, KPI numbers, and labels.
- Scale: `text-xs` (10–11px labels) → `text-sm` (body) → `text-base` → `text-lg` → `text-xl` → `text-2xl` → `text-4xl` (hero KPIs).
- Numbers in tables: always `tabular-nums font-mono`.
- Letter-spacing: `tracking-tight` for headings, `tracking-wide` for all-caps labels.

### 4. Spacing & Layout
- Base unit: **4px** (Tailwind's default). Never use arbitrary pixel values — snap to Tailwind scale.
- Card padding: `p-4` (compact) or `p-6` (default).
- Section gaps: `gap-4` (tight) or `gap-6` (breathing room).
- Max content width: `max-w-7xl mx-auto` for full-page layouts.
- Always use CSS Grid or Flexbox — never absolute positioning for layout.

### 5. Component Patterns

#### Cards
```tsx
<div className="rounded-xl border border-border-dark bg-surface-dark p-6 hover:border-primary/50 transition-colors duration-200">
```

#### Primary Button
```tsx
<button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 active:scale-[0.98] transition-all duration-150 shadow-lg shadow-primary/25">
```

#### Ghost Button
```tsx
<button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-slate-400 text-sm font-medium hover:text-white hover:bg-surface-dark-highlight transition-all duration-150">
```

#### Badge / Chip
```tsx
<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-primary/15 text-primary">
```

#### KPI Card (raw pattern — prefer `<KpiCard>` component)
```tsx
<div className="rounded-xl bg-surface-dark border border-border-dark p-6">
  <p className="text-xs font-semibold tracking-widest uppercase text-slate-500">Revenue</p>
  <p className="mt-2 text-3xl font-black tabular-nums text-white">$1.24M</p>
  <p className="mt-1 flex items-center gap-1 text-xs text-emerald-400 font-semibold">
    <span className="material-symbols-outlined text-[14px]">trending_up</span>+12.4% vs last month
  </p>
</div>
```

### 6. Motion & Animation (Framer Motion)
- **Micro-interactions**: `whileHover={{ scale: 1.02 }}` on cards, `whileTap={{ scale: 0.97 }}` on buttons.
- **Page transitions**: fade + 4px upward translate, 200ms ease-out.
- **List stagger**: delay each item by `i * 0.05s` (max 8 items, then cap).
- **Numbers**: animate with `useMotionValue` for live KPI counters.
- **Loading states**: skeleton shimmer using `animate={{ opacity: [0.4, 1, 0.4] }}`.
- Duration rules: hover `150ms`, transitions `200ms`, page enters `300ms`. Never exceed `500ms` for UI motion.

Standard page-enter variant (or use `<PageWrapper>`):
```tsx
const pageVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } }
};
```

Standard stagger container:
```tsx
const stagger = { visible: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } };
```

### 7. Data Visualisation (Recharts)
- **Always dark-theme charts**: background transparent, grid `stroke="#334155"`, axis tick `fill="#94a3b8"`.
- **Colour palette** for series: `#137fec`, `#818cf8`, `#34d399`, `#fb923c`, `#f472b6`.
- Custom tooltip: `bg-[#1e293b] border border-[#334155] rounded-lg p-3 shadow-xl`.
- Rounded bars: use `radius={[4, 4, 0, 0]}` on `<Bar>`.
- Area fills: `fillOpacity={0.15}`.
- Always wrap in `<ResponsiveContainer width="100%" height={...}>`.

### 8. Accessibility
- Every interactive element has a visible focus ring: `focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none`.
- Colour is never the only differentiator — always pair with an icon or label.
- Minimum touch target: 44×44px (`min-h-11 min-w-11`).
- All icons used decoratively get `aria-hidden="true"`.

### 9. Responsive Design
- Mobile-first: base styles → `sm:` → `md:` → `lg:` → `xl:`.
- Sidebar collapses to bottom nav on mobile.
- Charts minimum `h-48`; use `ResponsiveContainer` always.
- Tables on mobile: horizontal scroll with `-mx-4 px-4 overflow-x-auto`.

### 10. World-Class Micro-Details
- Scrollbars: thin, rounded, dark (already configured in `index.html`).
- Selection colour: `::selection { background: #137fec33; }` (set in `index.html`).
- Number formatting: always use `Intl.NumberFormat` via `utils/design.ts` helpers — never raw `.toFixed()`.
- Empty states: always show an icon + headline + CTA, never blank space.
- Loading: skeleton screens (not spinners) for content areas; spinners only for actions.
- Transitions on `bg`, `border`, `text`, `shadow`: always `transition-all duration-200`.
- Glassmorphism accents (use sparingly): `bg-white/5 backdrop-blur-sm border border-white/10`.

---

## Code Style
- Functional components only — no class components.
- Props interfaces above the component, named `<Component>Props`.
- Tailwind only — no inline styles, no CSS modules.
- Extract repeated class strings into `const cls = "..."` variables at module top.
- Use `cn()` from `utils/design.ts` for conditional class merging.
- Icons: `<span className="material-symbols-outlined text-[20px]" aria-hidden="true">icon_name</span>`.
- Prefer the `components/ui` library over raw HTML patterns — it handles motion and accessibility.
- All number rendering in UI must go through `utils/design.ts` formatters.
- No `console.log` left in committed code.

## Commit Convention
`feat:`, `fix:`, `design:`, `refactor:`, `chore:` prefixes.

Examples:
```
feat: add cash flow waterfall chart to Dashboard
design: tighten KpiCard spacing and add pulse animation
fix: correct variance % calculation in Planning rows
refactor: extract tab navigation into reusable TabBar component
chore: update Recharts to v3.6
```
