export const ORDER_DIVISIONS = [
  {
    id: 'Men',
    label: 'Men',
    shortDesc: 'XS – 5XL',
    chartId: 'adult',
    icon: 'man',
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL']
  },
  {
    id: 'Women',
    label: 'Women',
    shortDesc: 'XS – 3XL',
    chartId: 'womens',
    icon: 'woman',
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL']
  },
  {
    id: 'Youth',
    label: 'Youth',
    shortDesc: 'YXXS – YXL',
    chartId: 'youth',
    icon: 'boy',
    sizes: ['YXXS', 'YXS', 'YS', 'YM', 'YL', 'YXL']
  }
];

const ALL_SIZE_ORDER = [
  'YXXS', 'YXS', 'YS', 'YM', 'YL', 'YXL',
  'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'
];

export function getDivisionMeta(category) {
  return ORDER_DIVISIONS.find((d) => d.id.toLowerCase() === String(category || '').toLowerCase()) || ORDER_DIVISIONS[0];
}

export function cleanDivisionBreakdown(category, rawBreakdown) {
  const division = getDivisionMeta(category);
  const src = rawBreakdown && typeof rawBreakdown === 'object' ? rawBreakdown : {};
  const cleaned = {};

  for (const sz of division.sizes) {
    const val = Math.floor(Number(src[sz]));
    if (Number.isFinite(val) && val > 0) {
      cleaned[sz] = val;
    }
  }
  return cleaned;
}

export function sumSizeBreakdown(breakdown) {
  if (!breakdown || typeof breakdown !== 'object') return 0;
  return Object.values(breakdown).reduce((acc, v) => {
    const num = Math.floor(Number(v));
    return Number.isFinite(num) && num > 0 ? acc + num : acc;
  }, 0);
}

export function formatBreakdownEntries(breakdown) {
  if (!breakdown || typeof breakdown !== 'object') return [];
  return Object.entries(breakdown)
    .map(([sz, count]) => [sz, Math.floor(Number(count))])
    .filter(([, count]) => Number.isFinite(count) && count > 0)
    .sort(([a], [b]) => {
      const ia = ALL_SIZE_ORDER.indexOf(a);
      const ib = ALL_SIZE_ORDER.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
}

export function formatBreakdownSummary(category, breakdown) {
  const cleaned = cleanDivisionBreakdown(category, breakdown);
  const entries = Object.entries(cleaned);
  if (!entries.length) return '';
  return `${getDivisionMeta(category).label}: ${entries.map(([sz, count]) => `${sz} × ${count}`).join(', ')}`;
}
