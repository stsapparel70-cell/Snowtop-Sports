import React, { useState } from 'react';
import { Api } from '../../lib/api';
import { getGroupedSizeBreakdown } from '../../lib/sizing';

const ORDER_STATUSES = [
  'Order Received',
  'Artwork Approved',
  'In Sublimation',
  'QC Passed',
  'In Transit',
  'Delivered'
];

export default function AdminOrdersTab({ orders = [], onRefresh, showToast }) {
  const [editingOrder, setEditingOrder] = useState(null);
  const [form, setForm] = useState({ status: '', tracking_carrier: '', tracking_number: '', tracking_status_text: '' });
  const [saving, setSaving] = useState(false);

  const openEdit = (o) => {
    setEditingOrder(o);
    setForm({
      status: o.status || 'Order Received',
      tracking_carrier: o.tracking_carrier || 'FedEx Priority Freight',
      tracking_number: o.tracking_number || '',
      tracking_status_text: o.tracking_status_text || ''
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editingOrder) return;
    setSaving(true);
    try {
      await Api.updateOrderStatus(editingOrder.id, form);
      showToast(`Order ${editingOrder.order_number} updated.`);
      setEditingOrder(null);
      await onRefresh();
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (o) => {
    if (!window.confirm(`Delete order ${o.order_number}?`)) return;
    try {
      await Api.deleteOrder(o.id);
      showToast(`Order ${o.order_number} deleted.`);
      await onRefresh();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-label text-label-sm uppercase tracking-widest text-athletic-red">PRODUCTION PIPELINE</p>
        <h1 className="font-display text-headline-lg uppercase text-on-surface-dark">ORDERS &amp; SHIPMENTS ({orders.length})</h1>
      </div>

      <div className="rounded-2xl bg-surface-dark-container border border-outline-dark overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-outline-dark bg-surface-dark text-[11px] font-label uppercase tracking-wider text-on-surface-dark-variant">
            <tr>
              <th className="p-4">Order Ref</th>
              <th className="p-4">Customer / Contact</th>
              <th className="p-4">Uniform / Specs</th>
              <th className="p-4">Qty</th>
              <th className="p-4">Tracking</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-dark">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-on-surface-dark-variant">
                  No orders in database yet.
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id} className="hover:bg-surface-dark-elevated/40">
                  <td className="p-4 font-mono text-xs text-athletic-red font-bold whitespace-nowrap">{o.order_number}</td>
                  <td className="p-4">
                    <p className="font-title font-semibold text-on-surface-dark">{o.customer_name}</p>
                    <p className="text-xs text-on-surface-dark-variant">{o.email} {o.phone ? `· ${o.phone}` : ''}</p>
                    {o.delivery_address && <p className="text-[11px] text-on-surface-dark-variant truncate max-w-[220px]">{o.delivery_address}</p>}
                  </td>
                  <td className="p-4 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-on-surface-dark font-medium">{o.product_title || o.sport}</p>
                      {o.order_category && (
                        <span className="px-2 py-0.5 rounded-full bg-primary/15 border border-athletic-red/30 text-[10px] font-label uppercase text-primary-container">
                          {o.order_category}
                        </span>
                      )}
                    </div>
                    {(() => {
                      const groups = getGroupedSizeBreakdown(o.order_category, o.size_breakdown);
                      if (!groups.length) {
                        return (
                          <p className="text-on-surface-dark-variant mt-0.5">
                            {[o.size_summary, o.fabric].filter(Boolean).join(' · ')}
                          </p>
                        );
                      }
                      return (
                        <div className="flex flex-col gap-1 mt-1.5">
                          {groups.map((grp, gIdx) => (
                            <div key={`${grp.category}-${gIdx}`} className="flex flex-wrap items-center gap-1">
                              {groups.length > 1 && grp.category && (
                                <span className="text-[10px] font-label uppercase text-primary-container mr-1">
                                  {grp.category}:
                                </span>
                              )}
                              {grp.entries.map(([sz, count]) => (
                                <span
                                  key={sz}
                                  className="px-2 py-0.5 rounded bg-surface-dark border border-outline-dark font-mono text-[11px] text-on-surface-dark"
                                >
                                  {sz} × {count}
                                </span>
                              ))}
                            </div>
                          ))}
                          {o.fabric && <span className="text-on-surface-dark-variant">{o.fabric}</span>}
                        </div>
                      );
                    })()}
                  </td>
                  <td className="p-4 font-mono text-xs whitespace-nowrap">
                    <span className="block">{o.items_count} units</span>
                  </td>
                  <td className="p-4 text-xs text-on-surface-dark-variant">
                    <span className="block">{o.tracking_carrier}</span>
                    {o.tracking_number && <span className="font-mono text-on-surface-dark">{o.tracking_number}</span>}
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full bg-surface-dark border border-outline-dark text-xs font-label uppercase whitespace-nowrap">
                      {o.status}
                    </span>
                  </td>
                  <td className="p-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(o)}
                        className="px-3 py-1.5 rounded-lg bg-surface-dark border border-outline-dark hover:border-athletic-red text-xs font-label uppercase"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(o)}
                        className="w-8 h-8 rounded-lg bg-surface-dark border border-outline-dark hover:border-athletic-red hover:text-athletic-red inline-flex items-center justify-center"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editingOrder && (
        <div className="fixed inset-0 z-50 bg-primary-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-3xl bg-surface-dark-container border border-outline-dark p-6 flex flex-col gap-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-outline-dark pb-3">
              <h2 className="font-headline text-headline-sm uppercase">Update {editingOrder.order_number}</h2>
              <button type="button" onClick={() => setEditingOrder(null)} className="text-on-surface-dark-variant hover:text-pure-white">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Production / Shipping Status</span>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2.5 text-sm focus:border-athletic-red focus:outline-none"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Carrier</span>
                <input
                  type="text"
                  value={form.tracking_carrier}
                  onChange={(e) => setForm({ ...form, tracking_carrier: e.target.value })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Tracking Number</span>
                <input
                  type="text"
                  value={form.tracking_number}
                  onChange={(e) => setForm({ ...form, tracking_number: e.target.value })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm font-mono focus:border-athletic-red focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Tracking Status Note</span>
              <textarea
                rows={3}
                value={form.tracking_status_text}
                onChange={(e) => setForm({ ...form, tracking_status_text: e.target.value })}
                className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-outline-dark">
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="px-4 py-2 rounded-full border border-outline-dark text-xs font-label uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 rounded-full bg-primary hover:bg-dark-red text-on-primary text-xs font-label uppercase"
              >
                {saving ? 'Updating...' : 'Save Order Update'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
