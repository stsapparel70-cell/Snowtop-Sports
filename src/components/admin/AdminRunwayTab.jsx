import React, { useState } from 'react';
import { Api } from '../../lib/api';
import ImageField from './ImageField';

const EMPTY_ATHLETE = {
  series_label: '7V7 ARENA SERIES',
  pill_label: '',
  swatch_bg: '#E50914',
  title: '',
  description: '',
  fabric: '260 GSM 4-Way Compression',
  fit_profile: 'Pro Second-Skin 7v7 Fit',
  stitching: '4-Needle Reinforced Flatlock',
  color: '',
  target_category: '',
  image: '',
  alt_text: '',
  sort_order: 1,
  is_active: true
};

export default function AdminRunwayTab({ runwayKits = [], categories = [], onRefresh, showToast }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_ATHLETE);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const openAdd = () => {
    setEditing(null);
    setForm({
      ...EMPTY_ATHLETE,
      target_category: categories[0]?.name || '',
      sort_order: runwayKits.length + 1
    });
    setModalOpen(true);
  };

  const openEdit = (kit) => {
    setEditing(kit);
    setForm({
      series_label: kit.series_label || '7V7 ARENA SERIES',
      pill_label: kit.pill_label || '',
      swatch_bg: kit.swatch_bg || '#E50914',
      title: kit.title || '',
      description: kit.description || '',
      fabric: kit.fabric || '260 GSM 4-Way Compression',
      fit_profile: kit.fit_profile || 'Pro Second-Skin 7v7 Fit',
      stitching: kit.stitching || '4-Needle Reinforced Flatlock',
      color: kit.color || '',
      target_category: kit.target_category || '',
      image: kit.image || '',
      alt_text: kit.alt_text || '',
      sort_order: kit.sort_order ?? 1,
      is_active: kit.is_active !== false
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        sort_order: Number(form.sort_order) || 0,
        alt_text: form.alt_text.trim() || `${form.title} runway mannequin`
      };
      if (editing) {
        await Api.updateStorefrontItem('runway-kits', editing.id, payload);
        showToast(`Runway athlete "${form.title}" updated.`);
      } else {
        await Api.createStorefrontItem('runway-kits', payload);
        showToast(`Runway athlete "${form.title}" added to 3D stage.`);
      }
      setModalOpen(false);
      await onRefresh('runway-kits');
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (kit) => {
    setBusyId(kit.id);
    try {
      const nextActive = kit.is_active === false;
      await Api.updateStorefrontItem('runway-kits', kit.id, { is_active: nextActive });
      showToast(nextActive ? `"${kit.title}" is now visible on Runway.` : `"${kit.title}" hidden from Runway.`);
      await onRefresh('runway-kits');
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (index, delta) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= runwayKits.length) return;
    const current = runwayKits[index];
    const neighbor = runwayKits[targetIdx];
    setBusyId(current.id);
    try {
      const curOrder = Number(current.sort_order ?? index + 1);
      const nbOrder = Number(neighbor.sort_order ?? targetIdx + 1);
      const nextCurOrder = curOrder === nbOrder ? targetIdx + 1 : nbOrder;
      const nextNbOrder = curOrder === nbOrder ? index + 1 : curOrder;
      await Promise.all([
        Api.updateStorefrontItem('runway-kits', current.id, { sort_order: nextCurOrder }),
        Api.updateStorefrontItem('runway-kits', neighbor.id, { sort_order: nextNbOrder })
      ]);
      showToast(`Reordered "${current.title}".`);
      await onRefresh('runway-kits');
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (kit) => {
    if (!window.confirm(`Remove "${kit.title}" from the 3D Athlete Runway?`)) return;
    try {
      await Api.deleteStorefrontItem('runway-kits', kit.id);
      showToast(`Removed "${kit.title}" from Runway.`);
      await onRefresh('runway-kits');
    } catch (err) {
      showToast(err.message, true);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-label text-label-sm uppercase tracking-widest text-athletic-red">
            3D ATHLETE FASHION RUNWAY
          </p>
          <h1 className="font-display text-headline-lg uppercase text-on-surface-dark">
            RUNWAY ATHLETES ({runwayKits.length})
          </h1>
          <p className="text-xs text-on-surface-dark-variant mt-1">
            Add new athlete mannequins, edit colorways/specs, reorder rotation sequence, or toggle visibility live on the home page stage.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="px-5 py-2.5 rounded-full bg-primary hover:bg-dark-red text-on-primary font-label text-xs uppercase shadow-lg self-start sm:self-auto"
        >
          + Add Athlete to Runway
        </button>
      </div>

      {runwayKits.length === 0 ? (
        <div className="rounded-2xl bg-surface-dark-container border border-outline-dark p-10 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-athletic-red">accessibility_new</span>
          <p className="font-title text-base text-on-surface-dark">No Runway Athletes Configured</p>
          <p className="text-xs text-on-surface-dark-variant max-w-md">
            Add at least one transparent/studio athlete kit image to launch the 3D Athlete Runway stage on your home page.
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="mt-1 px-5 py-2 rounded-full bg-primary hover:bg-dark-red text-on-primary text-xs font-label uppercase"
          >
            + Add First Athlete
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {runwayKits.map((kit, idx) => {
            const isHidden = kit.is_active === false;
            return (
              <div
                key={kit.id}
                className={`rounded-2xl bg-surface-dark-container border ${
                  isHidden ? 'border-outline-dark/60 opacity-70' : 'border-outline-dark hover:border-athletic-red/70'
                } overflow-hidden flex flex-col justify-between transition-colors`}
              >
                {/* Stadium Stage Preview */}
                <div className="relative h-64 bg-primary-black flex items-end justify-center pt-4 px-4 overflow-hidden border-b border-outline-dark">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse 65% 70% at 50% 48%, rgba(229,9,20,0.22) 0%, rgba(17,17,17,0) 75%)'
                    }}
                  />
                  {kit.image && (
                    <img
                      src={kit.image}
                      alt={kit.alt_text || kit.title}
                      className="relative z-10 h-56 w-auto object-contain drop-shadow-2xl"
                    />
                  )}
                  <span className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full bg-surface-dark/90 border border-outline-dark font-mono text-[11px] text-on-surface-dark">
                    #{kit.sort_order ?? idx + 1}
                  </span>
                  <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-dark/90 border border-outline-dark text-[11px] font-label uppercase"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full ring-1 ring-white/40"
                        style={{ backgroundColor: kit.swatch_bg || '#E50914' }}
                      />
                      <span>{kit.pill_label}</span>
                    </span>
                    <button
                      type="button"
                      disabled={busyId === kit.id}
                      onClick={() => handleToggleActive(kit)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-label uppercase border ${
                        isHidden
                          ? 'bg-surface-dark border-outline-dark text-on-surface-dark-variant'
                          : 'bg-green-500/20 border-green-500/40 text-green-300'
                      }`}
                    >
                      {isHidden ? 'Hidden' : 'Live'}
                    </button>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                  <div>
                    <p className="font-label text-[10px] uppercase tracking-widest text-primary-container">
                      {kit.series_label || '7V7 ARENA SERIES'}
                    </p>
                    <h3 className="font-headline text-lg uppercase text-on-surface-dark leading-tight mt-0.5">
                      {kit.title}
                    </h3>
                    {kit.description && (
                      <p className="text-xs text-on-surface-dark-variant line-clamp-2 mt-1">{kit.description}</p>
                    )}
                    <div className="mt-3 pt-2.5 border-t border-outline-dark/70 grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-on-surface-dark-variant block">Fabric</span>
                        <span className="text-on-surface-dark font-medium truncate block">{kit.fabric || '—'}</span>
                      </div>
                      <div>
                        <span className="text-on-surface-dark-variant block">Colorway</span>
                        <span className="text-primary-container font-medium truncate block">{kit.color || kit.pill_label}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Row */}
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-outline-dark">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0 || busyId === kit.id}
                        onClick={() => handleMove(idx, -1)}
                        title="Move Left / Earlier"
                        className="w-8 h-8 rounded-lg bg-surface-dark border border-outline-dark hover:border-athletic-red disabled:opacity-35 inline-flex items-center justify-center"
                      >
                        <span className="material-symbols-outlined text-sm">arrow_back</span>
                      </button>
                      <button
                        type="button"
                        disabled={idx === runwayKits.length - 1 || busyId === kit.id}
                        onClick={() => handleMove(idx, 1)}
                        title="Move Right / Later"
                        className="w-8 h-8 rounded-lg bg-surface-dark border border-outline-dark hover:border-athletic-red disabled:opacity-35 inline-flex items-center justify-center"
                      >
                        <span className="material-symbols-outlined text-sm">arrow_forward</span>
                      </button>
                    </div>

                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(kit)}
                        className="px-3.5 py-1.5 rounded-full bg-surface-dark border border-outline-dark hover:border-athletic-red text-xs font-label uppercase"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(kit)}
                        className="w-8 h-8 rounded-full bg-surface-dark border border-outline-dark hover:border-athletic-red hover:text-athletic-red inline-flex items-center justify-center"
                        title="Delete athlete"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-primary-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-surface-dark-container border border-outline-dark p-6 flex flex-col gap-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-outline-dark pb-3">
              <h2 className="font-headline text-headline-sm uppercase">
                {editing ? `Edit Runway Athlete: ${editing.title}` : 'Add New Athlete to Runway'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-on-surface-dark-variant hover:text-pure-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">
                  Full Athlete / Kit Title *
                </span>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Apex Stealth 7v7 Uniform"
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">
                  Series Eyebrow
                </span>
                <input
                  type="text"
                  value={form.series_label}
                  onChange={(e) => setForm({ ...form, series_label: e.target.value })}
                  placeholder="7V7 ARENA SERIES"
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">
                  Colorway Pill Label *
                </span>
                <input
                  type="text"
                  required
                  value={form.pill_label}
                  onChange={(e) => setForm({ ...form, pill_label: e.target.value })}
                  placeholder="e.g. Crimson Red"
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">
                  Active Colorway Text
                </span>
                <input
                  type="text"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  placeholder="e.g. Crimson / Matte Obsidian"
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">
                  Swatch Color
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.swatch_bg || '#E50914'}
                    onChange={(e) => setForm({ ...form, swatch_bg: e.target.value })}
                    className="w-10 h-9 rounded-lg bg-surface-dark border border-outline-dark cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={form.swatch_bg}
                    onChange={(e) => setForm({ ...form, swatch_bg: e.target.value })}
                    className="flex-1 min-w-0 rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-xs font-mono focus:border-athletic-red focus:outline-none"
                  />
                </div>
              </label>
            </div>

            <ImageField
              label="Athlete Mannequin Image (PNG/Transparent Best)"
              value={form.image}
              onChange={(val) => setForm({ ...form, image: val })}
              placeholder="/images/athlete_crimson.png or upload"
              required
            />

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Description</span>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe cut, sublimation finish, and performance use..."
                className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Fabric &amp; Material</span>
                <input
                  type="text"
                  value={form.fabric}
                  onChange={(e) => setForm({ ...form, fabric: e.target.value })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Fit Profile</span>
                <input
                  type="text"
                  value={form.fit_profile}
                  onChange={(e) => setForm({ ...form, fit_profile: e.target.value })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Stitching Details</span>
                <input
                  type="text"
                  value={form.stitching}
                  onChange={(e) => setForm({ ...form, stitching: e.target.value })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">
                  View Collection Target
                </span>
                <select
                  value={form.target_category}
                  onChange={(e) => setForm({ ...form, target_category: e.target.value })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-sm focus:border-athletic-red focus:outline-none"
                >
                  <option value="">First Active Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Display Order</span>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) || 0 })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-sm font-mono focus:border-athletic-red focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Image Alt Text</span>
                <input
                  type="text"
                  value={form.alt_text}
                  onChange={(e) => setForm({ ...form, alt_text: e.target.value })}
                  placeholder="Optional accessibility label"
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>
            </div>

            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_active !== false}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                className="rounded border-outline-dark bg-surface-dark text-athletic-red focus:ring-athletic-red"
              />
              <span>Visible live on Home Page 3D Athlete Runway</span>
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-outline-dark">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-full border border-outline-dark text-xs font-label uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 rounded-full bg-primary hover:bg-dark-red text-on-primary text-xs font-label uppercase"
              >
                {saving ? 'Saving Athlete...' : editing ? 'Update Runway Athlete' : 'Add Athlete to Runway'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
