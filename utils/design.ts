// ─── Animation Variants ──────────────────────────────────────────────────────

export const fadeIn = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2, ease: 'easeOut' } },
};

export const slideUp = {
  hidden:  { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } },
};

export const slideDown = {
  hidden:  { opacity: 0, y: -8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } },
};

export const scaleIn = {
  hidden:  { opacity: 0, scale: 0.96 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } },
};

export const pageTransition = {
  hidden:  { opacity: 0, y: 8 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
  },
  exit: { opacity: 0, y: -4, transition: { duration: 0.15 } },
};

export const staggerContainer = (stagger = 0.06, delayChildren = 0.05) => ({
  hidden:  {},
  visible: { transition: { staggerChildren: stagger, delayChildren } },
});

export const staggerItem = {
  hidden:  { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] } },
};

// Card hover — apply as whileHover / whileTap on motion.div
export const cardHover = { scale: 1.015, transition: { duration: 0.15 } };
export const buttonTap  = { scale: 0.97 };

// ─── Number Formatting ───────────────────────────────────────────────────────

const currencyFmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const compactFmt  = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const percentFmt  = new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const numberFmt   = new Intl.NumberFormat('en-US');

export const formatCurrency = (n: number) => currencyFmt.format(n);
export const formatCompact  = (n: number) => compactFmt.format(n);
export const formatPercent  = (n: number) => percentFmt.format(n / 100);
export const formatNumber   = (n: number) => numberFmt.format(n);

export const formatDelta = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(1)}%`;

// ─── Colour Helpers ───────────────────────────────────────────────────────────

export const deltaColour = (n: number) =>
  n > 0 ? 'text-emerald-400' : n < 0 ? 'text-red-400' : 'text-slate-400';

export const deltaIcon = (n: number) =>
  n > 0 ? 'trending_up' : n < 0 ? 'trending_down' : 'trending_flat';

// ─── Class Name Utility ───────────────────────────────────────────────────────

type ClassValue = string | undefined | null | false;

export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(' ');
}

// ─── Chart Defaults ───────────────────────────────────────────────────────────

export const CHART_COLORS = ['#137fec', '#818cf8', '#34d399', '#fb923c', '#f472b6'];

export const chartAxisStyle = {
  tick: { fill: '#94a3b8', fontSize: 11, fontFamily: 'Manrope, sans-serif' },
};

export const chartGridProps = {
  stroke: '#334155',
  strokeDasharray: '3 3',
};

export const chartTooltipStyle = {
  contentStyle: {
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '8px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
    fontFamily: 'Manrope, sans-serif',
    fontSize: '12px',
    color: '#f1f5f9',
  },
  labelStyle: { color: '#94a3b8', fontWeight: 600, marginBottom: 4 },
  cursor: { fill: 'rgba(19,127,236,0.06)' },
};
