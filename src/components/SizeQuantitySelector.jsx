import React, { useState, useEffect } from 'react';
import {
  ORDER_DIVISIONS,
  cleanDivisionBreakdown,
  formatBreakdownSummary,
  getDivisionMeta,
  sumSizeBreakdown
} from '../lib/sizing';

/**
 * Interactive 3-step sizing workflow:
 * 1) Order category (Men / Women / Youth)
 * 2) Total quantity
 * 3) Per-size quantity allocation matching the selected category's chart
 */
export default function SizeQuantitySelector({
  orderCategory = 'Men',
  onCategoryChange,
  quantity = 20,
  onQuantityChange,
  sizeBreakdown = {},
  onSizeBreakdownChange,
  onViewSizeChart,
  quantitySubtitle = 'Minimum order: 10+ units',
  breakdownNote = ''
}) {
  const division = getDivisionMeta(orderCategory);
  const cleanedBreakdown = cleanDivisionBreakdown(division.id, sizeBreakdown);
  const allocatedTotal = sumSizeBreakdown(cleanedBreakdown);
  const diff = quantity - allocatedTotal;

  const [qtyDraft, setQtyDraft] = useState(String(quantity));

  useEffect(() => {
    setQtyDraft(String(quantity));
  }, [quantity]);

  const handleQtyInputChange = (e) => {
    const raw = e.target.value;
    setQtyDraft(raw);
    const parsed = Math.floor(Number(raw));
    if (raw !== '' && Number.isFinite(parsed) && parsed >= 1) {
      onQuantityChange(parsed);
    }
  };

  const handleQtyBlur = () => {
    const parsed = Math.floor(Number(qtyDraft));
    const safeQty = Number.isFinite(parsed) && parsed >= 1 ? parsed : Math.max(1, quantity || 1);
    setQtyDraft(String(safeQty));
    if (safeQty !== quantity) {
      onQuantityChange(safeQty);
    }
  };

  const updateSizeCount = (sz, nextVal) => {
    const num = Math.max(0, Math.floor(Number(nextVal) || 0));
    const next = { ...cleanedBreakdown };
    if (num > 0) {
      next[sz] = num;
    } else {
      delete next[sz];
    }
    onSizeBreakdownChange(next);
  };

  const handleClearSizes = () => {
    onSizeBreakdownChange({});
  };

  const summaryText = formatBreakdownSummary(division.id, cleanedBreakdown);

  let statusTone = 'bg-surface border-outline text-on-surface-variant';
  let statusText = `0 / ${quantity} assigned`;
  if (allocatedTotal > 0 && diff === 0) {
    statusTone = 'bg-green-500/10 border-green-500/40 text-green-700';
    statusText = `${allocatedTotal} / ${quantity} pcs assigned`;
  } else if (diff > 0 && allocatedTotal > 0) {
    statusTone = 'bg-amber-500/10 border-amber-500/40 text-amber-700';
    statusText = `${allocatedTotal} / ${quantity} assigned · ${diff} remaining`;
  } else if (diff < 0) {
    statusTone = 'bg-error/10 border-error/40 text-error';
    statusText = `${allocatedTotal} / ${quantity} pcs (+${Math.abs(diff)} over)`;
  }

  return (
    <div className="flex flex-col gap-4">
      {/* STEP 1: MEN / WOMEN / YOUTH */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="font-label text-label-xs uppercase tracking-wider text-on-surface-variant">
            Select Category (Men / Women / Youth) *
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
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onCategoryChange(opt.id)}
                className={`px-3 py-2.5 rounded-xl border text-center transition-all flex flex-col items-center gap-0.5 ${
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
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 2: ORDER QUANTITY */}
      <div className="bg-surface-container-low border border-outline rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <label htmlFor="sq-order-qty" className="block font-label text-label-sm uppercase text-on-surface">
            Total Order Quantity ({division.label}) *
          </label>
          <p className="text-xs text-on-surface-variant mt-0.5">{quantitySubtitle}</p>
        </div>

        <div className="inline-flex items-center rounded-full border border-outline bg-surface overflow-hidden self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
            aria-label="Decrease total quantity"
            className="w-10 h-10 inline-flex items-center justify-center text-on-surface hover:bg-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">remove</span>
          </button>
          <input
            id="sq-order-qty"
            type="number"
            min="1"
            value={qtyDraft}
            onChange={handleQtyInputChange}
            onBlur={handleQtyBlur}
            aria-label="Total order quantity"
            className="w-16 text-center border-0 bg-transparent font-mono text-base font-semibold tabular-nums text-on-surface focus:ring-0 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => onQuantityChange(quantity + 1)}
            aria-label="Increase total quantity"
            className="w-10 h-10 inline-flex items-center justify-center text-on-surface hover:bg-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">add</span>
          </button>
        </div>
      </div>

      {/* STEP 3: PER-SIZE QUANTITY DISTRIBUTION */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span className="font-label text-label-xs uppercase tracking-wider text-on-surface-variant">
            {division.label} Size Breakdown (Qty Per Size)
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-mono font-semibold tabular-nums ${statusTone}`}
          >
            {allocatedTotal > 0 && diff === 0 && (
              <span className="material-symbols-outlined text-xs" aria-hidden="true">check_circle</span>
            )}
            <span>{statusText}</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {division.sizes.map((sz) => {
            const count = cleanedBreakdown[sz] || 0;
            const active = count > 0;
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
                    onClick={() => updateSizeCount(sz, count - 1)}
                    aria-label={`Decrease quantity for size ${sz}`}
                    className="w-6 h-7 inline-flex items-center justify-center text-xs text-on-surface hover:bg-surface-container-low"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    aria-label={`Quantity for size ${sz}`}
                    value={active ? String(count) : ''}
                    onChange={(e) => updateSizeCount(sz, e.target.value)}
                    className="w-9 h-7 text-center border-0 bg-transparent font-mono text-xs font-semibold tabular-nums text-on-surface focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => updateSizeCount(sz, count + 1)}
                    aria-label={`Increase quantity for size ${sz}`}
                    className="w-6 h-7 inline-flex items-center justify-center text-xs text-on-surface hover:bg-surface-container-low"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {(allocatedTotal > 0 || breakdownNote) && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="font-mono text-on-surface-variant truncate max-w-full">
              {summaryText || breakdownNote}
            </p>
            {allocatedTotal > 0 && (
              <div className="inline-flex items-center gap-2 shrink-0">
                {diff !== 0 && (
                  <button
                    type="button"
                    onClick={() => onQuantityChange(allocatedTotal)}
                    className="px-2.5 py-1 rounded-full bg-primary text-on-primary font-label text-[10px] uppercase tracking-wider hover:bg-dark-red transition-colors"
                  >
                    Sync Total to {allocatedTotal}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClearSizes}
                  className="text-[11px] font-label uppercase text-athletic-red hover:underline"
                >
                  Clear
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
