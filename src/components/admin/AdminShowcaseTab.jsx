import React, { useState } from 'react';
import { Api } from '../../lib/api';
import ImageField from './ImageField';

const COLLECTIONS = [
  {
    id: 'hero-cards',
    label: 'Hero 3D Cards',
    dataKey: 'hero_cards',
    titleField: 'name',
    subField: 'tag',
    imageField: 'front_img',
    fields: [
      { key: 'name', label: 'Card Title', type: 'text', required: true },
      { key: 'tag', label: 'Badge Tag', type: 'text', required: true },
      { key: 'sort_order', label: 'Order', type: 'number', def: 1 },
      { key: 'front_img', label: 'Front Image', type: 'image', required: true },
      { key: 'back_img', label: 'Back Image', type: 'image' }
    ]
  },
  {
    id: 'runway-kits',
    label: 'Athlete Runway Kits',
    dataKey: 'runway_kits',
    titleField: 'title',
    subField: 'pill_label',
    imageField: 'image',
    fields: [
      { key: 'series_label', label: 'Series Eyebrow', type: 'text', def: '7V7 ARENA SERIES' },
      { key: 'pill_label', label: 'Colorway Pill Label', type: 'text', required: true },
      { key: 'swatch_bg', label: 'Swatch Color (Hex)', type: 'color', def: '#E50914' },
      { key: 'title', label: 'Full Kit Heading', type: 'text', required: true },
      { key: 'fabric', label: 'Fabric Spec', type: 'text', def: '260 GSM 4-Way Compression' },
      { key: 'fit_profile', label: 'Fit Profile', type: 'text', def: 'Pro Second-Skin 7v7 Fit' },
      { key: 'stitching', label: 'Stitching Details', type: 'text', def: '4-Needle Reinforced Flatlock' },
      { key: 'color', label: 'Active Colorway Label', type: 'text' },
      { key: 'target_category', label: 'Collection Target Sport', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'sort_order', label: 'Order', type: 'number', def: 1 },
      { key: 'is_active', label: 'Visible on Live Runway', type: 'checkbox', def: true },
      { key: 'image', label: 'Mannequin Image', type: 'image', required: true }
    ]
  },
  {
    id: 'explore-categories',
    label: 'Explore Categories',
    dataKey: 'explore_categories',
    titleField: 'name',
    subField: 'division',
    imageField: 'image',
    fields: [
      { key: 'code', label: 'Code (e.g. 01)', type: 'text', def: '01' },
      { key: 'division', label: 'Division Eyebrow', type: 'text', required: true },
      { key: 'name', label: 'Category Title', type: 'text', required: true },
      { key: 'description', label: 'Short Summary', type: 'text' },
      { key: 'catalog_cat', label: 'Target Catalog Sport', type: 'text' },
      { key: 'sort_order', label: 'Order', type: 'number', def: 1 },
      { key: 'cutout', label: 'Transparent Mannequin Cutout', type: 'checkbox', def: false },
      { key: 'cover', label: 'Full-Bleed Cover Crop', type: 'checkbox', def: false },
      { key: 'image', label: 'Card Image', type: 'image', required: true }
    ]
  },
  {
    id: 'testimonials',
    label: 'Testimonials',
    dataKey: 'testimonials',
    titleField: 'author',
    subField: 'role',
    imageField: 'avatar',
    fields: [
      { key: 'author', label: 'Coach / Customer Name', type: 'text', required: true },
      { key: 'role', label: 'Role / Organization', type: 'text' },
      { key: 'sport', label: 'Sport', type: 'text' },
      { key: 'rating', label: 'Rating (1-5)', type: 'number', def: 5 },
      { key: 'sort_order', label: 'Order', type: 'number', def: 1 },
      { key: 'quote', label: 'Quote', type: 'textarea', required: true },
      { key: 'avatar', label: 'Avatar Image', type: 'image' }
    ]
  },
  {
    id: 'faqs',
    label: 'FAQs',
    dataKey: 'faqs',
    titleField: 'question',
    subField: 'category',
    imageField: null,
    fields: [
      {
        key: 'category',
        label: 'Category',
        type: 'select',
        options: [
          { value: 'ordering', label: 'Ordering & MOQ' },
          { value: 'artwork', label: '3D Proofs & Artwork' },
          { value: 'shipping', label: 'Production & Shipping' }
        ],
        def: 'ordering'
      },
      { key: 'sort_order', label: 'Order', type: 'number', def: 1 },
      { key: 'question', label: 'Question', type: 'text', required: true },
      { key: 'answer', label: 'Answer', type: 'textarea', required: true }
    ]
  }
];

export default function AdminShowcaseTab({ storefront = {}, onRefresh, showToast }) {
  const [subTab, setSubTab] = useState('hero-cards');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const cfg = COLLECTIONS.find((c) => c.id === subTab) || COLLECTIONS[0];
  const items = storefront[cfg.dataKey] || [];

  const openAdd = () => {
    const initial = {};
    cfg.fields.forEach((f) => {
      initial[f.key] = f.key === 'sort_order' ? items.length + 1 : (f.def ?? '');
    });
    setEditing(null);
    setForm(initial);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    const initial = {};
    cfg.fields.forEach((f) => {
      initial[f.key] = item[f.key] ?? f.def ?? '';
    });
    setEditing(item);
    setForm(initial);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await Api.updateStorefrontItem(cfg.id, editing.id, form);
        showToast(`${cfg.label} item updated.`);
      } else {
        await Api.createStorefrontItem(cfg.id, form);
        showToast(`${cfg.label} item created.`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item[cfg.titleField]}" from Neon DB?`)) return;
    try {
      await Api.deleteStorefrontItem(cfg.id, item.id);
      showToast('Item deleted.');
      await onRefresh();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-label text-label-sm uppercase tracking-widest text-athletic-red">STOREFRONT CMS</p>
          <h1 className="font-display text-headline-lg uppercase text-on-surface-dark">HOME SHOWCASE &amp; CONTENT</h1>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="px-5 py-2.5 rounded-full bg-primary hover:bg-dark-red text-on-primary font-label text-xs uppercase shadow-lg self-start sm:self-auto"
        >
          + Add {cfg.label.replace(/s$/, '')}
        </button>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {COLLECTIONS.map((col) => (
          <button
            key={col.id}
            type="button"
            onClick={() => setSubTab(col.id)}
            className={`px-4 py-2 rounded-full font-label text-xs uppercase tracking-wider transition-all ${
              subTab === col.id
                ? 'bg-primary text-on-primary shadow'
                : 'bg-surface-dark-container border border-outline-dark text-on-surface-dark-variant hover:border-athletic-red hover:text-on-surface-dark'
            }`}
          >
            {col.label} ({(storefront[col.dataKey] || []).length})
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-surface-dark-container border border-outline-dark p-4 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              {cfg.imageField && item[cfg.imageField] && (
                <img
                  src={item[cfg.imageField]}
                  alt={item[cfg.titleField]}
                  className="w-16 h-16 rounded-xl object-cover bg-primary-black border border-outline-dark shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-label text-[11px] uppercase tracking-wider text-primary-container truncate">
                  #{item.sort_order} · {item[cfg.subField]}
                </p>
                <h3 className="font-title text-sm font-bold text-on-surface-dark mt-0.5 line-clamp-2">
                  {item[cfg.titleField]}
                </h3>
                {item.description && (
                  <p className="text-xs text-on-surface-dark-variant mt-1 line-clamp-2">{item.description}</p>
                )}
                {item.answer && (
                  <p className="text-xs text-on-surface-dark-variant mt-1 line-clamp-2">{item.answer}</p>
                )}
                {item.quote && (
                  <p className="text-xs text-on-surface-dark-variant mt-1 line-clamp-2 italic">&quot;{item.quote}&quot;</p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-outline-dark pt-3">
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="px-3.5 py-1.5 rounded-full bg-surface-dark border border-outline-dark hover:border-athletic-red text-xs font-label uppercase"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="px-3.5 py-1.5 rounded-full bg-surface-dark border border-outline-dark hover:border-athletic-red hover:text-athletic-red text-xs font-label uppercase"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-primary-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-surface-dark-container border border-outline-dark p-6 flex flex-col gap-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-outline-dark pb-3">
              <h2 className="font-headline text-headline-sm uppercase">
                {editing ? `Edit ${cfg.label}` : `Add ${cfg.label}`}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-on-surface-dark-variant hover:text-pure-white">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {cfg.fields.map((field) => {
              if (field.type === 'image') {
                return (
                  <ImageField
                    key={field.key}
                    label={field.label}
                    required={field.required}
                    value={form[field.key] || ''}
                    onChange={(val) => setForm({ ...form, [field.key]: val })}
                  />
                );
              }
              if (field.type === 'textarea') {
                return (
                  <label key={field.key} className="flex flex-col gap-1">
                    <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">
                      {field.label} {field.required && '*'}
                    </span>
                    <textarea
                      rows={3}
                      required={field.required}
                      value={form[field.key] || ''}
                      onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                      className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
                    />
                  </label>
                );
              }
              if (field.type === 'checkbox') {
                return (
                  <label key={field.key} className="inline-flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form[field.key])}
                      onChange={(e) => setForm({ ...form, [field.key]: e.target.checked })}
                      className="rounded border-outline-dark bg-surface-dark text-athletic-red focus:ring-athletic-red"
                    />
                    <span>{field.label}</span>
                  </label>
                );
              }
              if (field.type === 'select') {
                return (
                  <label key={field.key} className="flex flex-col gap-1">
                    <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">{field.label}</span>
                    <select
                      value={form[field.key] || field.def}
                      onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                      className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
                    >
                      {field.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </label>
                );
              }
              if (field.type === 'color') {
                return (
                  <label key={field.key} className="flex flex-col gap-1">
                    <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">{field.label}</span>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={form[field.key] || '#E50914'}
                        onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                        className="w-10 h-10 rounded-lg bg-surface-dark border border-outline-dark cursor-pointer"
                      />
                      <input
                        type="text"
                        value={form[field.key] || ''}
                        onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                        className="flex-1 rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-sm font-mono focus:border-athletic-red focus:outline-none"
                      />
                    </div>
                  </label>
                );
              }
              return (
                <label key={field.key} className="flex flex-col gap-1">
                  <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">
                    {field.label} {field.required && '*'}
                  </span>
                  <input
                    type={field.type === 'number' ? 'number' : 'text'}
                    required={field.required}
                    value={form[field.key] ?? ''}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
                  />
                </label>
              );
            })}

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
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
