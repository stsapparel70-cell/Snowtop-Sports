const VALID_DIVISIONS = ['Men', 'Women', 'Youth'];

const SINGLE_LOOKUP = {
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
 * Normalizes a category label or joined multi-division label (e.g. "Men + Women").
 */
export function normalizeOrderCategory(raw) {
  const str = String(raw || '').trim();
  if (!str) return 'Men';

  const parts = str
    .split(/[+,/]/)
    .map((part) => SINGLE_LOOKUP[part.trim().toLowerCase()])
    .filter(Boolean);

  const unique = VALID_DIVISIONS.filter((div) => parts.includes(div));
  return unique.length ? unique.join(' + ') : 'Men';
}

function sanitizeFlatMap(obj) {
  const out = {};
  let sum = 0;
  for (const [rawKey, rawVal] of Object.entries(obj || {})) {
    const key = String(rawKey || '').trim().slice(0, 24);
    const num = Math.floor(Number(rawVal));
    if (key && Number.isFinite(num) && num > 0) {
      out[key] = num;
      sum += num;
    }
  }
  return { out, sum };
}

/**
 * Sanitizes either a flat size breakdown ({ S: 10, L: 5 }) or a multi-division
 * grouped breakdown ({ Men: { S: 10 }, Women: { S: 5 } }) and sums total allocated units.
 */
export function parseSizeBreakdown(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { breakdown: {}, allocatedTotal: 0 };
  }

  const values = Object.values(raw);
  const hasNestedObjects = values.some((v) => v && typeof v === 'object' && !Array.isArray(v));

  if (!hasNestedObjects) {
    const { out, sum } = sanitizeFlatMap(raw);
    return { breakdown: out, allocatedTotal: sum };
  }

  const breakdown = {};
  let allocatedTotal = 0;

  for (const [divKey, divVal] of Object.entries(raw)) {
    if (!divVal || typeof divVal !== 'object' || Array.isArray(divVal)) continue;
    const normalizedDiv = SINGLE_LOOKUP[String(divKey || '').trim().toLowerCase()] || String(divKey || '').trim();
    const { out, sum } = sanitizeFlatMap(divVal);
    if (normalizedDiv && sum > 0) {
      breakdown[normalizedDiv] = out;
      allocatedTotal += sum;
    }
  }

  return { breakdown, allocatedTotal };
}

/**
 * Builds a readable summary string for flat or grouped breakdowns.
 */
export function formatBackendSizeSummary(orderCategory, breakdown) {
  const { breakdown: safe, allocatedTotal } = parseSizeBreakdown(breakdown);
  if (allocatedTotal === 0) return '';

  const isGrouped = Object.values(safe).some((v) => v && typeof v === 'object');
  if (isGrouped) {
    return Object.entries(safe)
      .map(([div, map]) => `${div}: ${Object.entries(map).map(([sz, count]) => `${sz} × ${count}`).join(', ')}`)
      .join(' | ');
  }

  return `${orderCategory}: ${Object.entries(safe).map(([sz, count]) => `${sz} × ${count}`).join(', ')}`;
}
