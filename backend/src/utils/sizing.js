const CATEGORY_LOOKUP = {
  men: 'Men',
  male: 'Men',
  adult: 'Men',
  women: 'Women',
  womens: 'Women',
  female: 'Women',
  youth: 'Youth',
  kids: 'Youth'
};

/**
 * Normalizes order division/fit category to one of 'Men', 'Women', or 'Youth'.
 */
export function normalizeOrderCategory(raw) {
  const key = String(raw || '').trim().toLowerCase();
  return CATEGORY_LOOKUP[key] || 'Men';
}

/**
 * Sanitizes a per-size quantity breakdown map and computes its total allocated units.
 */
export function parseSizeBreakdown(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { breakdown: {}, allocatedTotal: 0 };
  }

  const breakdown = {};
  let allocatedTotal = 0;

  for (const [rawKey, rawVal] of Object.entries(raw)) {
    const key = String(rawKey || '').trim().slice(0, 24);
    const num = Math.floor(Number(rawVal));
    if (key && Number.isFinite(num) && num > 0) {
      breakdown[key] = num;
      allocatedTotal += num;
    }
  }

  return { breakdown, allocatedTotal };
}

/**
 * Builds a readable summary string like "Men: S x 10, L x 5" when custom summary is omitted.
 */
export function formatBackendSizeSummary(orderCategory, breakdown) {
  const entries = Object.entries(breakdown || {});
  if (!entries.length) return '';
  return `${orderCategory}: ${entries.map(([sz, count]) => `${sz} × ${count}`).join(', ')}`;
}
