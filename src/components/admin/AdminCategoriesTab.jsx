import React, { useState } from 'react';
import { Api } from '../../lib/api';
import ImageField from './ImageField';

export default function AdminCategoriesTab({ categories = [], onRefresh, showToast }) {
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState({ name: '', caption: '', description: '', image: '', sort_order: 0 });
  const [newSubInputs, setNewSubInputs] = useState({});
  const [editingSubId, setEditingSubId] = useState(null);
  const [editingSubName, setEditingSubName] = useState('');
  const [saving, setSaving] = useState(false);

  const openAddCategory = () => {
    setEditingCat(null);
    setCatForm({ name: '', caption: '', description: '', image: '/images/jersey_7v7_front.jpg', sort_order: categories.length + 1 });
    setCatModalOpen(true);
  };

  const openEditCategory = (cat) => {
    setEditingCat(cat);
    setCatForm({
      name: cat.name || '',
      caption: cat.caption || '',
      description: cat.description || '',
      image: cat.image || '',
      sort_order: cat.sort_order ?? 0
    });
    setCatModalOpen(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingCat) {
        await Api.updateCategory(editingCat.id, catForm);
        showToast(`Category "${catForm.name}" updated.`);
      } else {
        await Api.createCategory(catForm);
        showToast(`Category "${catForm.name}" created.`);
      }
      setCatModalOpen(false);
      await onRefresh();
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}" and its ${cat.subcategories?.length || 0} subcategories + ${cat.product_count || 0} products?`)) {
      return;
    }
    try {
      await Api.deleteCategory(cat.id);
      showToast(`Deleted "${cat.name}".`);
      await onRefresh();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleAddSubcategory = async (catId) => {
    const name = String(newSubInputs[catId] || '').trim();
    if (!name) return;
    try {
      await Api.createSubcategory(catId, { name });
      setNewSubInputs((prev) => ({ ...prev, [catId]: '' }));
      showToast(`Added subcategory "${name}".`);
      await onRefresh();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleRenameSubcategory = async (subId) => {
    const name = editingSubName.trim();
    if (!name) return;
    try {
      await Api.updateSubcategory(subId, { name });
      setEditingSubId(null);
      setEditingSubName('');
      showToast(`Updated subcategory to "${name}".`);
      await onRefresh();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleDeleteSubcategory = async (sub) => {
    if (!window.confirm(`Delete subcategory "${sub.name}"?`)) return;
    try {
      await Api.deleteSubcategory(sub.id);
      showToast(`Deleted subcategory "${sub.name}".`);
      await onRefresh();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-label text-label-sm uppercase tracking-widest text-athletic-red">CATALOGUE TAXONOMY</p>
          <h1 className="font-display text-headline-lg uppercase text-on-surface-dark">CATEGORIES &amp; SUBCATEGORIES</h1>
        </div>
        <button
          type="button"
          onClick={openAddCategory}
          className="px-5 py-2.5 rounded-full bg-primary hover:bg-dark-red text-on-primary font-label text-xs uppercase shadow-lg self-start sm:self-auto"
        >
          + Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {categories.map((cat) => (
          <div key={cat.id} className="rounded-2xl bg-surface-dark-container border border-outline-dark p-5 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                {cat.image && (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-16 h-16 rounded-2xl object-cover bg-primary-black border border-outline-dark shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-headline text-headline-sm uppercase text-on-surface-dark truncate">{cat.name}</h3>
                    <span className="px-2 py-0.5 rounded-full bg-surface-dark-elevated border border-outline-dark font-mono text-[10px]">
                      {cat.product_count ?? 0} prods
                    </span>
                  </div>
                  <p className="text-xs text-primary-container truncate">{cat.caption || cat.slug}</p>
                  {cat.description && <p className="text-xs text-on-surface-dark-variant line-clamp-2 mt-0.5">{cat.description}</p>}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditCategory(cat)}
                  className="w-8 h-8 rounded-lg bg-surface-dark-elevated border border-outline-dark hover:border-athletic-red flex items-center justify-center"
                  title="Edit category"
                >
                  <span className="material-symbols-outlined text-sm">edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat)}
                  className="w-8 h-8 rounded-lg bg-surface-dark-elevated border border-outline-dark hover:border-athletic-red hover:text-athletic-red flex items-center justify-center"
                  title="Delete category"
                >
                  <span className="material-symbols-outlined text-sm">delete</span>
                </button>
              </div>
            </div>

            {/* Subcategories Manager */}
            <div className="border-t border-outline-dark pt-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-label text-[11px] uppercase tracking-widest text-on-surface-dark-variant">
                  Subcategories ({cat.subcategories?.length || 0})
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {(cat.subcategories || []).map((sub) => (
                  <div
                    key={sub.id}
                    className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-surface-dark border border-outline-dark text-xs"
                  >
                    {editingSubId === sub.id ? (
                      <>
                        <input
                          type="text"
                          value={editingSubName}
                          onChange={(e) => setEditingSubName(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleRenameSubcategory(sub.id)}
                          className="w-32 bg-transparent border-b border-athletic-red text-xs text-on-surface-dark focus:outline-none"
                          autoFocus
                        />
                        <button type="button" onClick={() => handleRenameSubcategory(sub.id)} className="text-green-400">
                          <span className="material-symbols-outlined text-sm">check</span>
                        </button>
                        <button type="button" onClick={() => setEditingSubId(null)} className="text-on-surface-dark-variant">
                          <span className="material-symbols-outlined text-sm">close</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <span>{sub.name}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSubId(sub.id);
                            setEditingSubName(sub.name);
                          }}
                          className="text-on-surface-dark-variant hover:text-pure-white"
                          title="Rename subcategory"
                        >
                          <span className="material-symbols-outlined text-xs">edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSubcategory(sub)}
                          className="text-on-surface-dark-variant hover:text-athletic-red"
                          title="Delete subcategory"
                        >
                          <span className="material-symbols-outlined text-xs">close</span>
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newSubInputs[cat.id] || ''}
                  onChange={(e) => setNewSubInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSubcategory(cat.id);
                    }
                  }}
                  placeholder={`New subcategory under ${cat.name}...`}
                  className="flex-1 rounded-xl bg-surface-dark border border-outline-dark px-3 py-2 text-xs text-on-surface-dark placeholder:text-on-surface-dark-variant/50 focus:border-athletic-red focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleAddSubcategory(cat.id)}
                  className="px-3.5 py-2 rounded-xl bg-surface-dark-elevated border border-outline-dark hover:border-athletic-red text-xs font-label uppercase"
                >
                  Add Sub
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {catModalOpen && (
        <div className="fixed inset-0 z-50 bg-primary-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCategory}
            className="w-full max-w-lg rounded-3xl bg-surface-dark-container border border-outline-dark p-6 flex flex-col gap-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-outline-dark pb-3">
              <h2 className="font-headline text-headline-sm uppercase">
                {editingCat ? `Edit ${editingCat.name}` : 'Create Sport Category'}
              </h2>
              <button type="button" onClick={() => setCatModalOpen(false)} className="text-on-surface-dark-variant hover:text-pure-white">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Category Name *</span>
              <input
                type="text"
                required
                value={catForm.name}
                onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                placeholder="e.g. 7v7 Football"
                className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2.5 text-sm focus:border-athletic-red focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Caption</span>
                <input
                  type="text"
                  value={catForm.caption}
                  onChange={(e) => setCatForm({ ...catForm, caption: e.target.value })}
                  placeholder="7v7 Compression & Team Kits"
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2.5 text-sm focus:border-athletic-red focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Sort Order</span>
                <input
                  type="number"
                  value={catForm.sort_order}
                  onChange={(e) => setCatForm({ ...catForm, sort_order: Number(e.target.value) || 0 })}
                  className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2.5 text-sm font-mono focus:border-athletic-red focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Description</span>
              <textarea
                rows={2}
                value={catForm.description}
                onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2.5 text-sm focus:border-athletic-red focus:outline-none"
              />
            </label>

            <ImageField
              label="Category Image"
              value={catForm.image}
              onChange={(val) => setCatForm({ ...catForm, image: val })}
              required
            />

            <div className="flex justify-end gap-2 pt-2 border-t border-outline-dark">
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="px-4 py-2 rounded-full border border-outline-dark text-xs font-label uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 rounded-full bg-primary hover:bg-dark-red text-on-primary text-xs font-label uppercase"
              >
                {saving ? 'Saving...' : 'Save Category'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
