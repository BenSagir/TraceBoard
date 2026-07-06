export interface ColumnTheme {
  bg: string;
  border: string;
  header: string;
  dot: string;
  ring: string;
}

const COLUMN_THEMES: ColumnTheme[] = [
  { bg: 'bg-blue-50', border: 'border-blue-200', header: 'text-blue-800', dot: 'bg-blue-500', ring: 'ring-blue-400' },
  {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    header: 'text-amber-800',
    dot: 'bg-amber-500',
    ring: 'ring-amber-400',
  },
  {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    header: 'text-emerald-800',
    dot: 'bg-emerald-500',
    ring: 'ring-emerald-400',
  },
  {
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    header: 'text-purple-800',
    dot: 'bg-purple-500',
    ring: 'ring-purple-400',
  },
  { bg: 'bg-rose-50', border: 'border-rose-200', header: 'text-rose-800', dot: 'bg-rose-500', ring: 'ring-rose-400' },
];

export function themeForColumn(index: number): ColumnTheme {
  return COLUMN_THEMES[index % COLUMN_THEMES.length];
}
