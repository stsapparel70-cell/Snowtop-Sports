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

/**
 * Normalizes flat or multi-division size_breakdown into ordered division groups:
 * [{ category: 'Men', total: 20, entries: [['S', 10], ['L', 10]] }, ...]
 */
export function getGroupedSizeBreakdown(orderCategory, sizeBreakdown) {
  if (!sizeBreakdown || typeof sizeBreakdown !== 'object' || Array.isArray(sizeBreakdown)) {
    return [];
  }

  const hasNestedObjects = Object.values(sizeBreakdown).some(
    (v) => v && typeof v === 'object' && !Array.isArray(v)
  );

  if (!hasNestedObjects) {
    const entries = formatBreakdownEntries(sizeBreakdown);
    if (!entries.length) return [];
    const total = entries.reduce((sum, [, c]) => sum + c, 0);
    return [{ category: orderCategory || '', total, entries }];
  }

  const groups = [];
  for (const div of ORDER_DIVISIONS) {
    const rawMap = sizeBreakdown[div.id];
    if (!rawMap || typeof rawMap !== 'object') continue;
    const entries = formatBreakdownEntries(rawMap);
    if (entries.length > 0) {
      groups.push({
        category: div.id,
        total: entries.reduce((sum, [, c]) => sum + c, 0),
        entries
      });
    }
  }
  return groups;
}

/**
 * Aggregates independent quantities and per-size breakdowns across Men, Women, and Youth
 * into canonical submission payloads.
 */
export function buildMultiDivisionPayload(quantitiesByCategory = {}, breakdownsByCategory = {}) {
  const activeDivisions = [];
  const qtyByDiv = {};
  const cleanedByDiv = {};
  const unallocatedDivisions = [];
  const mismatchedDivisions = [];
  let totalQty = 0;

  for (const div of ORDER_DIVISIONS) {
    const qty = Math.max(0, Math.floor(Number(quantitiesByCategory[div.id] || 0)));
    const cleaned = cleanDivisionBreakdown(div.id, breakdownsByCategory[div.id]);
    const allocated = sumSizeBreakdown(cleaned);

    if (qty > 0 || allocated > 0) {
      activeDivisions.push(div.id);
      qtyByDiv[div.id] = qty;
      cleanedByDiv[div.id] = cleaned;
      totalQty += qty;

      if (qty > 0 && allocated === 0) {
        unallocatedDivisions.push({ category: div.id, qty, allocated });
      } else if (allocated !== qty) {
        mismatchedDivisions.push({ category: div.id, qty, allocated });
      }
    }
  }

  const orderCategory = activeDivisions.join(' + ');

  let sizeBreakdown = {};
  if (activeDivisions.length === 1) {
    const onlyDiv = activeDivisions[0];
    sizeBreakdown = cleanedByDiv[onlyDiv] || {};
  } else if (activeDivisions.length > 1) {
    for (const divId of activeDivisions) {
      if (Object.keys(cleanedByDiv[divId] || {}).length > 0) {
        sizeBreakdown[divId] = cleanedByDiv[divId];
      }
    }
  }

  const summaryParts = activeDivisions
    .map((divId) => {
      const part = formatBreakdownSummary(divId, cleanedByDiv[divId]);
      if (part) return part;
      return qtyByDiv[divId] > 0 ? `${divId}: ${qtyByDiv[divId]} pcs` : '';
    })
    .filter(Boolean);

  return {
    activeDivisions,
    orderCategory,
    totalQty,
    qtyByDiv,
    cleanedByDiv,
    sizeBreakdown,
    sizeSummary: summaryParts.join(' | '),
    unallocatedDivisions,
    mismatchedDivisions
  };
}
