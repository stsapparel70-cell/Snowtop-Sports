import React, { useState, useEffect } from 'react';
import { blockNonIntegerKeys } from '../lib/validation';
import {
  ORDER_DIVISIONS,
  buildMultiDivisionPayload,
  cleanDivisionBreakdown,
  formatBreakdownSummary,
  getDivisionMeta,
  sumSizeBreakdown
} from '../lib/sizing';

/**
 * Interactive multi-division sizing workflow:
 * 1) Select active category tab (Men / Women / Youth) — each keeps its own separate quantity & sizes
 * 2) Enter quantity for that category
 * 3) Allocate quantities per size up to that category's selected quantity limit (+ disables once reached)
 */
export default function SizeQuantitySelector({
  activeCategory = 'Men',
  onCategoryChange,
  quantitiesByCategory = { Men: 0, Women: 0, Youth: 0 },
  onDivisionQuantityChange,
  breakdownsByCategory = { Men: {}, Women: {}, Youth: {} },
  onDivisionBreakdownChange,
  onViewSizeChart,
  quantitySubtitle = 'Minimum team order: 10+ total units recommended',
  breakdownNote = ''
}) {
  const division = getDivisionMeta(activeCategory);
  const divQty = Math.max(0, Math.floor(Number(quantitiesByCategory[division.id] || 0)));
  const cleanedBreakdown = cleanDivisionBreakdown(division.id, breakdownsByCategory[division.id]);
  const allocatedTotal = sumSizeBreakdown(cleanedBreakdown);
  const remaining = divQty - allocatedTotal;
  const maxReached = divQty <= 0 || allocatedTotal >= divQty;

  const [qtyDraft, setQtyDraft] = useState(String(divQty));

  useEffect(() => {
    setQtyDraft(String(divQty));
  }, [division.id, divQty]);

  const setDivQty = (nextQty) => {
    const safe = Math.max(0, Math.floor(Number(nextQty) || 0));
    onDivisionQuantityChange(division.id, safe);
  };

  const handleQtyInputChange = (e) => {
    const raw = e.target.value;
    setQtyDraft(raw);
    if (raw === '') {
      setDivQty(0);
      return;
    }
    const parsed = Math.floor(Number(raw));
    if (Number.isFinite(parsed) && parsed >= 0) {
      setDivQty(parsed);
    }
  };

  const handleQtyBlur = () => {
    const parsed = Math.floor(Number(qtyDraft));
    const safeQty = Number.isFinite(parsed) && parsed >= 0 ? parsed : divQty;
    setQtyDraft(String(safeQty));
    if (safeQty !== divQty) {
      setDivQty(safeQty);
    }
  };

  const updateSizeCount = (sz, rawNextVal) => {
    const currentCount = cleanedBreakdown[sz] || 0;
    const otherAllocated = Math.max(0, allocatedTotal - currentCount);
    const maxForThisSize = Math.max(0, divQty - otherAllocated);

    const parsed = Math.max(0, Math.floor(Number(rawNextVal) || 0));
    const clamped = Math.min(parsed, maxForThisSize);

    const next = { ...cleanedBreakdown };
    if (clamped > 0) {
      next[sz] = clamped;
    } else {
      delete next[sz];
    }
    onDivisionBreakdownChange(division.id, next);
  };

  const handleIncrementSize = (sz) => {
    if (allocatedTotal >= divQty) return;
    const currentCount = cleanedBreakdown[sz] || 0;
    updateSizeCount(sz, currentCount + 1);
  };

  const handleResetDivision = () => {
    onDivisionQuantityChange(division.id, 0);
    onDivisionBreakdownChange(division.id, {});
  };

  const combined = buildMultiDivisionPayload(quantitiesByCategory, breakdownsByCategory);
  const summaryText = formatBreakdownSummary(division.id, cleanedBreakdown);

  let statusTone = 'bg-surface border-outline text-on-surface-variant';
  let statusText = divQty === 0
    ? `Enter ${division.label} quantity above first`
    : `0 / ${divQty} assigned`;

  if (divQty > 0 && remaining === 0) {
    statusTone = 'bg-green-500/10 border-green-500/40 text-green-700';
    statusText = `${allocatedTotal} / ${divQty} pcs assigned (Max reached)`;
  } else if (remaining > 0 && allocatedTotal > 0) {
    statusTone = 'bg-amber-500/10 border-amber-500/40 text-amber-700';
    statusText = `${allocatedTotal} / ${divQty} assigned · ${remaining} remaining`;
  } else if (remaining < 0) {
    statusTone = 'bg-error/10 border-error/40 text-error';
    statusText = `${allocatedTotal} / ${divQty} pcs (+${Math.abs(remaining)} over)`;
  }

  return (
    <div className="flex flex-col gap-4">
      {/* STEP 1: MEN / WOMEN / YOUTH (Each shows its own separate quantity) */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="font-label text-label-xs uppercase tracking-wider text-on-surface-variant">
            1. Select Category (Men / Women / Youth) *
          </span>
          {onViewSizeChart && (
            <button
              type="button"
              onClick={() => onViewSizeChart(division.chartId)}
              className="inline-flex items-center gap-1 text-xs font-label uppercase text-athletic-red hover:underline"
            >
              <span className="material-symbols-outlined text-sm">straighten</span>
              <span>View {division.label} Size Chart</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Order category">
          {ORDER_DIVISIONS.map((opt) => {
            const active = division.id === opt.id;
            const optQty = Math.max(0, Math.floor(Number(quantitiesByCategory[opt.id] || 0)));
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onCategoryChange(opt.id)}
                className={`px-3 py-2.5 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                  active
                    ? 'border-2 border-athletic-red bg-primary text-on-primary shadow-sm'
                    : 'border-outline bg-surface-container-low text-on-surface hover:border-athletic-red'
                }`}
              >
                <span className="font-headline text-base uppercase tracking-wide flex items-center gap-1">
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    {opt.icon}
                  </span>
                  <span>{opt.label}</span>
                </span>
                <span
                  className={`text-[10px] font-mono ${
                    active ? 'text-on-primary/90' : 'text-on-surface-variant'
                  }`}
                >
                  {opt.shortDesc}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    active
                      ? 'bg-pure-white/20 text-on-primary'
                      : optQty > 0
                        ? 'bg-primary/15 text-primary'
                        : 'bg-surface border border-outline text-on-surface-variant'
                  }`}
                >
                  Qty: {optQty}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 2: SEPARATE QUANTITY FOR SELECTED CATEGORY */}
      <div className="bg-surface-container-low border border-outline rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <label htmlFor="sq-order-qty" className="block font-label text-label-sm uppercase text-on-surface">
            2. {division.label} Quantity *
          </label>
          <p className="text-xs text-on-surface-variant mt-0.5">{quantitySubtitle}</p>
        </div>

        <div className="inline-flex items-center rounded-full border border-outline bg-surface overflow-hidden self-start sm:self-auto">
          <button
            type="button"
            disabled={divQty <= 0}
            onClick={() => setDivQty(divQty - 1)}
            aria-label={`Decrease ${division.label} quantity`}
            className="w-10 h-10 inline-flex items-center justify-center text-on-surface hover:bg-surface-container-low disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">remove</span>
          </button>
          <input
            id="sq-order-qty"
            type="number"
            inputMode="numeric"
            min="0"
            value={qtyDraft}
            onKeyDown={blockNonIntegerKeys}
            onChange={handleQtyInputChange}
            onBlur={handleQtyBlur}
            aria-label={`${division.label} quantity`}
            className="w-16 text-center border-0 bg-transparent font-mono text-base font-semibold tabular-nums text-on-surface focus:ring-0 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setDivQty(divQty + 1)}
            aria-label={`Increase ${division.label} quantity`}
            className="w-10 h-10 inline-flex items-center justify-center text-on-surface hover:bg-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">add</span>
          </button>
        </div>
      </div>

      {/* STEP 3: PER-SIZE QUANTITY BREAKDOWN (Capped at division quantity) */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span className="font-label text-label-xs uppercase tracking-wider text-on-surface-variant">
            3. {division.label} Size Breakdown (Max {divQty} pcs)
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-mono font-semibold tabular-nums ${statusTone}`}
          >
            {divQty > 0 && remaining === 0 && (
              <span className="material-symbols-outlined text-xs" aria-hidden="true">check_circle</span>
            )}
            <span>{statusText}</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {division.sizes.map((sz) => {
            const count = cleanedBreakdown[sz] || 0;
            const active = count > 0;
            const otherAllocated = Math.max(0, allocatedTotal - count);
            const maxForThisSize = Math.max(0, divQty - otherAllocated);

            return (
              <div
                key={sz}
                className={`rounded-xl border px-2.5 py-2 flex items-center justify-between gap-1.5 transition-colors ${
                  active
                    ? 'border-athletic-red bg-primary/5'
                    : 'border-outline bg-surface-container-low hover:border-athletic-red/60'
                }`}
              >
                <span
                  className={`font-mono text-xs font-bold ${
                    active ? 'text-athletic-red' : 'text-on-surface'
                  }`}
                >
                  {sz}
                </span>

                <div className="inline-flex items-center rounded-lg border border-outline bg-surface overflow-hidden">
                  <button
                    type="button"
                    disabled={count <= 0}
                    onClick={() => updateSizeCount(sz, count - 1)}
                    aria-label={`Decrease quantity for size ${sz}`}
                    className="w-6 h-7 inline-flex items-center justify-center text-xs text-on-surface hover:bg-surface-container-low disabled:opacity-35 disabled:cursor-not-allowed"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    max={maxForThisSize}
                    placeholder="0"
                    disabled={divQty <= 0 && count === 0}
                    aria-label={`Quantity for size ${sz}`}
                    value={active ? String(count) : ''}
                    onKeyDown={blockNonIntegerKeys}
                    onChange={(e) => updateSizeCount(sz, e.target.value)}
                    className="w-9 h-7 text-center border-0 bg-transparent font-mono text-xs font-semibold tabular-nums text-on-surface focus:outline-none disabled:opacity-40"
                  />
                  <button
                    type="button"
                    disabled={maxReached}
                    onClick={() => handleIncrementSize(sz)}
                    aria-label={`Increase quantity for size ${sz}`}
                    className="w-6 h-7 inline-flex items-center justify-center text-xs text-on-surface hover:bg-surface-container-low disabled:opacity-35 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {(divQty > 0 || allocatedTotal > 0 || breakdownNote) && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="font-mono text-on-surface-variant truncate max-w-full">
              {summaryText || breakdownNote || `${division.label} quantity: ${divQty} pcs`}
            </p>
            {(divQty > 0 || allocatedTotal > 0) && (
              <div className="inline-flex items-center gap-2 shrink-0">
                {allocatedTotal > divQty && (
                  <button
                    type="button"
                    onClick={() => setDivQty(allocatedTotal)}
                    className="px-2.5 py-1 rounded-full bg-primary text-on-primary font-label text-[10px] uppercase tracking-wider hover:bg-dark-red transition-colors"
                  >
                    Sync {division.label} Qty to {allocatedTotal}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetDivision}
                  className="text-[11px] font-label uppercase text-athletic-red hover:underline"
                >
                  Reset {division.label}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Combined Summary across Men / Women / Youth whenever any division has items */}
        {combined.totalQty > 0 && (
          <div className="mt-3 rounded-xl border border-outline bg-surface-container-low px-3.5 py-2.5 flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-label uppercase tracking-wider text-on-surface">
                Order Total ({combined.orderCategory})
              </span>
              <span className="font-mono font-bold text-athletic-red">{combined.totalQty} pcs</span>
            </div>
            {combined.sizeSummary && (
              <p className="text-[11px] font-mono text-on-surface-variant break-words">
                {combined.sizeSummary}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
