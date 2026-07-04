# RichieStudio — Design & Engineering Guide

## Project Overview
**RichieStudio** — A Replit-style browser IDE built with React 19, TypeScript, Vite, and Tailwind CSS 4. Create projects from templates, edit HTML/CSS/JS with syntax highlighting, run them in a sandboxed live preview with console capture, and pair-program with Google Generative AI.

## Stack
- **Framework**: React 19 + TypeScript
- **Build**: Vite 6
- **Styling**: Tailwind CSS 4 (bundled via `@tailwindcss/vite`; design tokens in `index.css` `@theme`)
- **Icons**: Material Symbols Outlined (Google)
- **Animations**: Framer Motion
- **AI**: @google/genai (optional; needs `GEMINI_API_KEY` in `.env.local`)
- **Fonts**: Manrope (display + body), JetBrains Mono (code)

## Branch
Develop on `claude/replit-clone-builder-8nk7ea`.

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

#### KPI Card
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

Standard page-enter variant:
```tsx
const pageVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } }
};
// Usage: <motion.div variants={pageVariants} initial="hidden" animate="visible">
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
- Scrollbars: thin, rounded, dark (already configured).
- Selection colour: override with `::selection { background: #137fec33; }`.
- Number formatting: always use `Intl.NumberFormat` — never raw `.toFixed()`.
- Empty states: always show an icon + headline + CTA, never blank space.
- Loading: skeleton screens (not spinners) for content areas; spinners only for actions.
- Transitions on `bg`, `border`, `text`, `shadow`: always `transition-all duration-200`.
- Glassmorphism accents (use sparingly): `bg-white/5 backdrop-blur-sm border border-white/10`.

---

## File Structure
```
/
├── App.tsx                  # Root — switches between Home and Workspace
├── index.html               # Fonts, favicon, root mount
├── index.css                # Tailwind 4 entry — @theme design tokens, base styles
├── index.tsx                # React root mount
├── types.ts                 # Shared TypeScript types
├── components/
│   ├── Editor.tsx           # Custom code editor (highlight overlay + textarea)
│   ├── EditorTabs.tsx       # Open-file tabs
│   ├── FileExplorer.tsx     # File tree — create/rename/delete
│   ├── PreviewPane.tsx      # Sandboxed iframe live preview
│   ├── ConsolePanel.tsx     # Captured console output
│   └── AiAssistant.tsx      # Gemini chat panel with applyable file edits
├── pages/
│   ├── Home.tsx             # Project dashboard + template gallery
│   └── Workspace.tsx        # IDE shell — layout, file ops, run loop
├── services/
│   ├── storageService.ts    # localStorage project CRUD
│   ├── templates.ts         # Starter templates
│   └── geminiService.ts     # AI assistant API + file-edit parsing
└── utils/
    ├── ide.ts               # Path/tree/language helpers
    ├── highlight.ts         # Regex syntax highlighter
    ├── preview.ts           # Virtual-FS → single-doc bundler + console bridge
    └── design.ts            # Framer Motion variants
```

## Code Style
- Functional components only — no class components.
- Props interfaces above the component, named `<Component>Props`.
- Tailwind only — no inline styles, no CSS modules.
- Extract repeated class strings into `const cls = "..."` variables.
- Use `cn()` utility if `clsx` is available; otherwise template literals.
- Icons: `<span className="material-symbols-outlined text-[20px]">icon_name</span>`.

## Commit Convention
`feat:`, `fix:`, `design:`, `refactor:`, `chore:` prefixes.
