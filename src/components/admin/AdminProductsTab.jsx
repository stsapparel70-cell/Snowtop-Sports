import React, { useState, useMemo } from 'react';
import { Api } from '../../lib/api';
import ImageField from './ImageField';

const YOUTH_SIZES = ['YS', 'YM', 'YL', 'YXL'];
const ADULT_SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];
const ALL_PRESET_SIZES = [...YOUTH_SIZES, ...ADULT_SIZES];

const EMPTY_PRODUCT = {
  name: '',
  sku: '',
  category: '',
  subcategory: '',
  badge: '',
  price: 0,
  image: '',
  back_image: '',
  sleeve: 'Short Sleeve',
  fit: 'Pro Fit',
  fabric: '4-Way Stretch',
  color: '',
  description: '',
  sizes_available: ADULT_SIZES,
  show_sizes: true,
  show_in_carousel: true,
  sort_order: 0,
  is_active: true
};

export default function AdminProductsTab({ products = [], categories = [], onRefresh, showToast }) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [customSizeInput, setCustomSizeInput] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (catFilter !== 'All' && (p.category || '').toLowerCase() !== catFilter.toLowerCase()) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit = `${p.name || ''} ${p.sku || ''} ${p.category || ''} ${p.subcategory || ''}`.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [products, search, catFilter]);

  const activeCatObj = categories.find((c) => c.name.toLowerCase() === (form.category || '').toLowerCase());
  const availableSubcategories = activeCatObj?.subcategories || [];

  const openAdd = () => {
    const firstCat = categories[0]?.name || '';
    const firstSub = categories[0]?.subcategories?.[0]?.name || '';
    setEditing(null);
    setCustomSizeInput('');
    setForm({ ...EMPTY_PRODUCT, category: firstCat, subcategory: firstSub });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setCustomSizeInput('');
    setForm({
      name: p.name || '',
      sku: p.sku || '',
      category: p.category || '',
      subcategory: p.subcategory || '',
      badge: p.badge || '',
      price: Number.isFinite(Number(p.price)) ? Number(p.price) : 0,
      image: p.image || '',
      back_image: p.back_image || '',
      sleeve: p.sleeve || 'Short Sleeve',
      fit: p.fit || 'Pro Fit',
      fabric: p.fabric || '4-Way Stretch',
      color: p.color || '',
      description: p.description || '',
      sizes_available: Array.isArray(p.sizes_available) ? p.sizes_available : ADULT_SIZES,
      show_sizes: p.show_sizes !== false,
      show_in_carousel: p.show_in_carousel !== false,
      sort_order: Number.isFinite(Number(p.sort_order)) ? Number(p.sort_order) : 0,
      is_active: p.is_active !== false
    });
    setModalOpen(true);
  };

  const toggleSize = (sizeLabel) => {
    setForm((prev) => {
      const current = Array.isArray(prev.sizes_available) ? prev.sizes_available : [];
      const exists = current.includes(sizeLabel);
      return {
        ...prev,
        sizes_available: exists ? current.filter((s) => s !== sizeLabel) : [...current, sizeLabel]
      };
    });
  };

  const addCustomSize = () => {
    const cleaned = customSizeInput.trim();
    if (!cleaned) return;
    const parts = cleaned.split(',').map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    setForm((prev) => ({
      ...prev,
      sizes_available: [...new Set([...(prev.sizes_available || []), ...parts])]
    }));
    setCustomSizeInput('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await Api.updateProduct(editing.id, form);
        showToast(`Product "${form.name}" updated.`);
      } else {
        await Api.createProduct(form);
        showToast(`Product "${form.name}" created.`);
      }
      setModalOpen(false);
      await onRefresh('products');
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}" from store catalog?`)) return;
    try {
      await Api.deleteProduct(p.id);
      showToast(`Deleted "${p.name}".`);
      await onRefresh('products');
    } catch (err) {
      showToast(err.message, true);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-label text-label-sm uppercase tracking-widest text-athletic-red">CATALOGUE &amp; CAROUSEL</p>
          <h1 className="font-display text-headline-lg uppercase text-on-surface-dark">PRODUCTS ({filtered.length})</h1>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="px-5 py-2.5 rounded-full bg-primary hover:bg-dark-red text-on-primary font-label text-xs uppercase shadow-lg self-start sm:self-auto"
        >
          + Add Product
        </button>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl bg-surface-dark-container border border-outline-dark p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search product name, SKU, subcategory..."
          className="sm:w-80 rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm text-on-surface-dark focus:border-athletic-red focus:outline-none"
        />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm text-on-surface-dark focus:border-athletic-red focus:outline-none"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Product Table */}
      <div className="rounded-2xl bg-surface-dark-container border border-outline-dark overflow-x-auto">
        <table className="w-full text-left text-sm table-auto">
          <thead className="border-b border-outline-dark bg-surface-dark text-[11px] font-label uppercase tracking-wider text-on-surface-dark-variant">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Category / Sub</th>
              <th className="p-3">Specs</th>
              <th className="p-3">Sizes</th>
              <th className="p-3 whitespace-nowrap">Status</th>
              <th className="p-3 text-right whitespace-nowrap w-[96px]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-dark">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-on-surface-dark-variant">
                  No products listed yet. Click &quot;+ Add Product&quot; to add items to your store.
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
              <tr key={p.id} className={`hover:bg-surface-dark-elevated/40 ${p.is_active === false ? 'opacity-60' : ''}`}>
                <td className="p-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {p.image && (
                      <img src={p.image} alt={p.name} className="w-11 h-11 rounded-xl object-cover bg-primary-black border border-outline-dark shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="font-title font-semibold text-on-surface-dark truncate max-w-[190px]">{p.name}</p>
                      <p className="font-mono text-[11px] text-on-surface-dark-variant">
                        {p.sku}{Number(p.price) > 0 ? ` · $${Number(p.price).toFixed(2)}` : ''}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-3">
                  <span className="font-label text-xs uppercase text-on-surface-dark block">{p.category}</span>
                  {p.subcategory && (
                    <span className="block text-xs text-primary-container mt-0.5 truncate max-w-[160px]">{p.subcategory}</span>
                  )}
                </td>
                <td className="p-3 text-xs text-on-surface-dark-variant max-w-[180px]">
                  <span className="line-clamp-2">{[p.fit, p.fabric, p.sleeve, p.color].filter(Boolean).join(' · ')}</span>
                </td>
                <td className="p-3 text-xs max-w-[140px]">
                  {p.show_sizes === false ? (
                    <span className="px-2 py-0.5 rounded-full bg-surface-dark border border-outline-dark text-[10px] font-label uppercase text-on-surface-dark-variant">
                      Hidden
                    </span>
                  ) : (
                    <span className="font-mono text-[11px] text-on-surface-dark line-clamp-2">
                      {(Array.isArray(p.sizes_available) ? p.sizes_available : ADULT_SIZES).join(', ') || 'None'}
                    </span>
                  )}
                </td>
                <td className="p-3 whitespace-nowrap">
                  <div className="flex flex-col items-start gap-1">
                    {p.is_active === false && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-label uppercase bg-athletic-red/15 text-athletic-red border border-athletic-red/40">
                        Inactive
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-label uppercase ${
                        p.show_in_carousel !== false
                          ? 'bg-green-500/15 text-green-400 border border-green-500/30'
                          : 'bg-surface-dark border border-outline-dark text-on-surface-dark-variant'
                      }`}
                    >
                      {p.show_in_carousel !== false ? 'Carousel' : 'Catalog'}
                    </span>
                  </div>
                </td>
                <td className="p-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      title="Edit product"
                      className="w-8 h-8 rounded-lg bg-surface-dark border border-outline-dark hover:border-athletic-red flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-sm">edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      title="Delete product"
                      className="w-8 h-8 rounded-lg bg-surface-dark border border-outline-dark hover:border-athletic-red hover:text-athletic-red flex items-center justify-center"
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-primary-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-surface-dark-container border border-outline-dark p-6 flex flex-col gap-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-outline-dark pb-3">
              <h2 className="font-headline text-headline-sm uppercase">
                {editing ? `Edit ${editing.name}` : 'Add New Product'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-on-surface-dark-variant hover:text-pure-white">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Product Name *</span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">SKU</span>
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="Auto if empty"
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm font-mono focus:border-athletic-red focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Category *</span>
                <select
                  required
                  value={form.category}
                  onChange={(e) => {
                    const nextCat = categories.find((c) => c.name === e.target.value);
                    setForm({
                      ...form,
                      category: e.target.value,
                      subcategory: nextCat?.subcategories?.[0]?.name || ''
                    });
                  }}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Subcategory</span>
                <select
                  value={form.subcategory}
                  onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
                >
                  <option value="">None / General</option>
                  {availableSubcategories.map((sub) => (
                    <option key={sub.id} value={sub.name}>{sub.name}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Badge</span>
                <input
                  type="text"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="Best Seller"
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Sleeve</span>
                <input
                  type="text"
                  value={form.sleeve}
                  onChange={(e) => setForm({ ...form, sleeve: e.target.value })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Fit Profile</span>
                <input
                  type="text"
                  value={form.fit}
                  onChange={(e) => setForm({ ...form, fit: e.target.value })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Fabric</span>
                <input
                  type="text"
                  value={form.fabric}
                  onChange={(e) => setForm({ ...form, fabric: e.target.value })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Price (USD)</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value === '' ? '' : Number(e.target.value) })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-sm font-mono focus:border-athletic-red focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Colorway</span>
                <input
                  type="text"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  placeholder="e.g. Black / Red"
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Sort Order</span>
                <input
                  type="number"
                  min="0"
                  value={form.sort_order}
                  onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) || 0 })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-sm font-mono focus:border-athletic-red focus:outline-none"
                />
              </label>
            </div>

            <ImageField
              label="Front Product Image"
              value={form.image}
              onChange={(val) => setForm({ ...form, image: val })}
              required
            />

            <ImageField
              label="Back Product Image (Optional)"
              value={form.back_image}
              onChange={(val) => setForm({ ...form, back_image: val })}
              placeholder="/images/jersey_7v7_back.jpg"
            />

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Description</span>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
              />
            </label>

            {/* Available Sizes Configuration */}
            <div className="rounded-2xl bg-surface-dark border border-outline-dark p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-label uppercase tracking-wider text-on-surface-dark cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.show_sizes !== false}
                    onChange={(e) => setForm({ ...form, show_sizes: e.target.checked })}
                    className="rounded border-outline-dark bg-surface-dark text-athletic-red focus:ring-athletic-red"
                  />
                  <span>Show Available Sizes on Product Page &amp; Catalog</span>
                </label>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, sizes_available: ADULT_SIZES })}
                    className="px-2.5 py-1 rounded-full bg-surface-dark-elevated border border-outline-dark hover:border-athletic-red text-[10px] font-label uppercase"
                  >
                    Adult (XS–4XL)
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, sizes_available: ALL_PRESET_SIZES })}
                    className="px-2.5 py-1 rounded-full bg-surface-dark-elevated border border-outline-dark hover:border-athletic-red text-[10px] font-label uppercase"
                  >
                    Youth + Adult
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, sizes_available: [] })}
                    className="px-2.5 py-1 rounded-full bg-surface-dark-elevated border border-outline-dark hover:border-athletic-red text-[10px] font-label uppercase text-on-surface-dark-variant"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[...new Set([...ALL_PRESET_SIZES, ...(form.sizes_available || [])])].map((sz) => {
                  const selected = (form.sizes_available || []).includes(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => toggleSize(sz)}
                      className={`px-2.5 py-1 rounded-lg font-mono text-xs border transition-colors ${
                        selected
                          ? 'bg-primary border-athletic-red text-on-primary font-bold'
                          : 'bg-surface-dark-elevated border-outline-dark text-on-surface-dark-variant hover:border-athletic-red'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customSizeInput}
                  onChange={(e) => setCustomSizeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomSize();
                    }
                  }}
                  placeholder="Add custom size (e.g. 5XL, OSFA, Tall-L)..."
                  className="flex-1 rounded-xl bg-surface-dark-elevated border border-outline-dark px-3 py-1.5 text-xs font-mono focus:border-athletic-red focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addCustomSize}
                  className="px-3 py-1.5 rounded-xl bg-surface-dark-elevated border border-outline-dark hover:border-athletic-red text-xs font-label uppercase"
                >
                  + Add
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-5">
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.show_in_carousel}
                  onChange={(e) => setForm({ ...form, show_in_carousel: e.target.checked })}
                  className="rounded border-outline-dark bg-surface-dark text-athletic-red focus:ring-athletic-red"
                />
                <span>Display in Home Page &quot;OUR PRODUCTS&quot; Carousel</span>
              </label>

              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active !== false}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="rounded border-outline-dark bg-surface-dark text-athletic-red focus:ring-athletic-red"
                />
                <span>Active on Storefront</span>
              </label>
            </div>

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
                {saving ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
