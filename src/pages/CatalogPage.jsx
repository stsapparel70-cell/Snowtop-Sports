import React, { useState, useMemo, useEffect } from 'react';

export default function CatalogPage({
  onNavigate,
  categories = [],
  products = [],
  selectedCategory,
  setSelectedCategory,
  selectedSubcategory,
  setSelectedSubcategory,
  initialSearch = '',
  onSearchSync,
  onSelectProduct,
  edition = 'standard'
}) {
  const [selectedSport, setSelectedSport] = useState(selectedCategory || 'All Sports');
  const [selectedSub, setSelectedSub] = useState(selectedSubcategory || '');
  const [searchQuery, setSearchQuery] = useState(initialSearch || '');
  const [selectedFabric, setSelectedFabric] = useState('all');
  const [selectedFit, setSelectedFit] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    setSelectedSport(selectedCategory || 'All Sports');
    setSelectedFabric('all');
    setSelectedFit('all');
  }, [selectedCategory]);

  useEffect(() => {
    setSelectedSub(selectedSubcategory || '');
  }, [selectedSubcategory]);

  useEffect(() => {
    if (initialSearch !== undefined) setSearchQuery(initialSearch);
  }, [initialSearch]);

  const currentCategoryData = useMemo(() => {
    if (!selectedSport || selectedSport === 'All Sports') {
      return {
        name: 'All Categories',
        caption: 'Complete factory-direct sublimated teamwear & custom athletic collection.',
        image: categories[0]?.image || products[0]?.image || '',
        subcategories: []
      };
    }
    const found = categories.find((c) => c.name.trim().toLowerCase() === selectedSport.trim().toLowerCase());
    return found || {
      name: selectedSport,
      caption: '',
      image: categories[0]?.image || '',
      subcategories: []
    };
  }, [selectedSport, categories, products]);

  const fabricOptions = useMemo(
    () => Array.from(new Set(products.map((p) => p.fabric).filter(Boolean))),
    [products]
  );

  const fitOptions = useMemo(
    () => Array.from(new Set(products.map((p) => p.fit).filter(Boolean))),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const prods = products.filter((p) => {
      if (selectedSport && selectedSport !== 'All Sports') {
        const pCat = (p.category || '').trim().toLowerCase();
        const target = selectedSport.trim().toLowerCase();
        if (pCat !== target) return false;
      }
      if (selectedSub) {
        const pSub = (p.subcategory || '').trim().toLowerCase();
        if (pSub !== selectedSub.trim().toLowerCase()) return false;
      }
      if (selectedFabric !== 'all' && (p.fabric || '').toLowerCase() !== selectedFabric.toLowerCase()) {
        return false;
      }
      if (selectedFit !== 'all' && (p.fit || '').toLowerCase() !== selectedFit.toLowerCase()) {
        return false;
      }
      if (searchQuery.trim()) {
        const tokens = searchQuery.trim().toLowerCase().split(/\s+/);
        const haystack = `${p.name || ''} ${p.category || ''} ${p.subcategory || ''} ${p.sku || ''} ${p.badge || ''} ${p.fabric || ''} ${p.fit || ''} ${p.color || ''} ${p.sleeve || ''} ${p.description || ''}`.toLowerCase();
        if (!tokens.every((token) => haystack.includes(token))) return false;
      }
      return true;
    });

    if (sortBy === 'name') return [...prods].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    return prods;
  }, [products, selectedSport, selectedSub, selectedFabric, selectedFit, searchQuery, sortBy]);

  const handleSelectSport = (sportName) => {
    const nextSport = sportName || 'All Sports';
    setSelectedSport(nextSport);
    setSelectedCategory(nextSport);
    setSelectedSub('');
    if (setSelectedSubcategory) setSelectedSubcategory('');
    setSearchQuery('');
    if (onSearchSync) onSearchSync('');
    onNavigate('catalog', { category: nextSport, subcategory: '', search: '' });
  };

  const handleSelectSub = (subName) => {
    const nextSub = subName || '';
    setSelectedSub(nextSub);
    if (setSelectedSubcategory) setSelectedSubcategory(nextSub);
    onNavigate('catalog', { category: selectedSport, subcategory: nextSub, search: searchQuery });
  };

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    if (onSearchSync) onSearchSync(val);
    onNavigate('catalog', {
      category: selectedSport,
      subcategory: selectedSub,
      search: val,
      replace: true,
      skipScroll: true
    });
  };

  const handleSearchAllSports = () => {
    const q = searchQuery.trim();
    setSelectedSport('All Sports');
    setSelectedCategory('All Sports');
    setSelectedSub('');
    if (setSelectedSubcategory) setSelectedSubcategory('');
    onNavigate('catalog', { category: 'All Sports', subcategory: '', search: q });
  };

  const handleResetFilters = () => {
    setSelectedFabric('all');
    setSelectedFit('all');
    setSortBy('featured');
    handleSelectSport('All Sports');
  };

  return (
    <div className="flex-1 bg-surface-container-low min-h-screen">
      <section className="relative bg-surface-dark text-on-surface-dark border-b border-outline-dark overflow-hidden">
        {currentCategoryData.image && (
          <img
            src={currentCategoryData.image}
            alt={currentCategoryData.name}
            className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-primary-black via-surface-dark/95 to-primary-black/80"></div>

        <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-label uppercase tracking-widest text-on-surface-dark-variant mb-3">
            <button onClick={() => onNavigate('home')} className="hover:text-athletic-red transition-colors">
              Home
            </button>
            <span className="material-symbols-outlined text-xs">chevron_right</span>
            <button onClick={handleResetFilters} className="text-on-surface-dark hover:text-athletic-red transition-colors">
              Shop Catalogue
            </button>
            <span className="material-symbols-outlined text-xs">chevron_right</span>
            <span className="text-athletic-red">{currentCategoryData.name}</span>
            {selectedSub && (
              <>
                <span className="material-symbols-outlined text-xs">chevron_right</span>
                <span className="text-primary-container">{selectedSub}</span>
              </>
            )}
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="px-3 py-1 rounded-full bg-surface-dark-elevated border border-outline-dark text-xs font-label uppercase tracking-widest text-athletic-red">
                FACTORY DIRECT CATALOGUE
              </span>
              <h1 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-on-surface-dark mt-2">
                {selectedSub || currentCategoryData.name}
              </h1>
              <p className="font-body text-body-md text-on-surface-dark-variant max-w-xl mt-1">
                {currentCategoryData.caption || currentCategoryData.description || 'Custom sublimated athletic gear.'}
              </p>
            </div>

            <div className="flex items-center gap-2 bg-surface-dark-elevated border border-outline-dark rounded-full px-4 py-2 self-start md:self-auto">
              <span className="material-symbols-outlined text-athletic-red text-sm">inventory_2</span>
              <span className="font-mono text-sm text-on-surface-dark font-bold tabular-nums">
                {filteredProducts.length} Products Found
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-6">
            <button
              onClick={() => handleSelectSport('All Sports')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-label uppercase tracking-wider whitespace-nowrap transition-all ${
                selectedSport === 'All Sports'
                  ? 'bg-athletic-red text-pure-white font-bold'
                  : 'bg-surface-dark-elevated text-on-surface-dark border border-outline-dark hover:border-athletic-red'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleSelectSport(cat.name)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-label uppercase tracking-wider whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  selectedSport.toLowerCase() === cat.name.toLowerCase()
                    ? 'bg-athletic-red text-pure-white font-bold shadow-md'
                    : 'bg-surface-dark-elevated text-on-surface-dark border border-outline-dark hover:border-athletic-red'
                }`}
              >
                <span>{cat.name}</span>
              </button>
            ))}
          </div>

          {currentCategoryData.subcategories?.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-3">
              <button
                onClick={() => handleSelectSub('')}
                className={`px-3 py-1 rounded-full text-[11px] font-label uppercase tracking-wider whitespace-nowrap transition-all ${
                  !selectedSub
                    ? 'bg-pure-white text-primary-black font-bold'
                    : 'bg-primary-black/50 text-on-surface-dark-variant border border-outline-dark hover:border-athletic-red'
                }`}
              >
                All {currentCategoryData.name}
              </button>
              {currentCategoryData.subcategories.map((sub) => {
                const subName = typeof sub === 'string' ? sub : sub.name;
                return (
                  <button
                    key={sub.id || subName}
                    onClick={() => handleSelectSub(subName)}
                    className={`px-3 py-1 rounded-full text-[11px] font-label uppercase tracking-wider whitespace-nowrap transition-all ${
                      selectedSub.toLowerCase() === subName.toLowerCase()
                        ? 'bg-pure-white text-primary-black font-bold'
                        : 'bg-primary-black/50 text-on-surface-dark-variant border border-outline-dark hover:border-athletic-red'
                    }`}
                  >
                    {subName}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="hidden lg:block lg:col-span-3 bg-surface border border-outline rounded-3xl p-6 sticky top-28 shadow-sm">
            <div className="flex items-center justify-between border-b border-outline pb-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-athletic-red">filter_list</span>
                <h3 className="font-headline text-headline-sm uppercase text-on-surface">Filters</h3>
              </div>
              <button
                onClick={handleResetFilters}
                className="text-xs font-label uppercase text-athletic-red hover:underline"
              >
                Reset All
              </button>
            </div>

            <div className="mb-6">
              <h4 className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant mb-3">Sport Division</h4>
              <div className="space-y-2">
                <label className="flex items-center gap-2.5 text-sm cursor-pointer hover:text-athletic-red">
                  <input
                    type="radio"
                    name="sportFilter"
                    checked={selectedSport === 'All Sports'}
                    onChange={() => handleSelectSport('All Sports')}
                    className="text-athletic-red focus:ring-athletic-red rounded-full"
                  />
                  <span className="font-body text-on-surface">All Categories</span>
                </label>
                {categories.map((c) => (
                  <label key={c.id} className="flex items-center gap-2.5 text-sm cursor-pointer hover:text-athletic-red">
                    <input
                      type="radio"
                      name="sportFilter"
                      checked={selectedSport.toLowerCase() === c.name.toLowerCase()}
                      onChange={() => handleSelectSport(c.name)}
                      className="text-athletic-red focus:ring-athletic-red rounded-full"
                    />
                    <span className="font-body text-on-surface">{c.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {fitOptions.length > 0 && (
              <div className="border-t border-outline pt-5 mb-6">
                <h4 className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant mb-3">Fit Profile</h4>
                <select
                  value={selectedFit}
                  onChange={(e) => setSelectedFit(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-outline bg-surface-container-low text-sm text-on-surface"
                >
                  <option value="all">All Fit Profiles</option>
                  {fitOptions.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            )}

            {fabricOptions.length > 0 && (
              <div className="border-t border-outline pt-5 mb-6">
                <h4 className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant mb-3">Fabric Type</h4>
                <select
                  value={selectedFabric}
                  onChange={(e) => setSelectedFabric(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-outline bg-surface-container-low text-sm text-on-surface"
                >
                  <option value="all">All Fabrics</option>
                  {fabricOptions.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="border-t border-outline pt-5">
              <div className="p-4 rounded-2xl bg-surface-container-low border border-outline flex flex-col gap-2">
                <div className="flex items-center gap-2 text-athletic-red font-label text-xs uppercase font-bold">
                  <span className="material-symbols-outlined text-sm">schedule</span>
                  <span>7–10 Day Turnaround</span>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  All orders cut, sublimated, and sewn in our direct facility with free 3D proofs.
                </p>
              </div>
            </div>
          </aside>

          <main className="lg:col-span-9 flex flex-col gap-6">
            <div className="bg-surface border border-outline rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
              <div className="w-full sm:flex-1 sm:max-w-md flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm pointer-events-none">
                    search
                  </span>
                  <input
                    type="text"
                    name="catalog-filter-search"
                    autoComplete="off"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder={
                      selectedSport === 'All Sports'
                        ? 'Search all categories, products, SKU...'
                        : `Search in ${selectedSport}...`
                    }
                    className="w-full pl-9 pr-8 py-2 rounded-xl bg-surface-container-low border border-outline text-sm text-on-surface focus:border-athletic-red focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => handleSearchChange('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-athletic-red"
                    >
                      <span className="material-symbols-outlined text-sm">close</span>
                    </button>
                  )}
                </div>

                {selectedSport !== 'All Sports' && searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={handleSearchAllSports}
                    className="px-3 py-2 rounded-xl bg-surface-dark text-on-surface-dark text-xs font-label uppercase hover:bg-athletic-red transition-colors whitespace-nowrap"
                  >
                    Search All Categories
                  </button>
                )}
              </div>

              <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-3">
                <button
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-outline text-sm font-label uppercase"
                >
                  <span className="material-symbols-outlined text-sm">tune</span>
                  <span>Filters</span>
                </button>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-label uppercase text-on-surface-variant hidden sm:inline">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-surface-container-low border border-outline text-xs font-label uppercase text-on-surface focus:border-athletic-red focus:outline-none cursor-pointer"
                  >
                    <option value="featured">Featured First</option>
                    <option value="name">Alphabetical</option>
                  </select>
                </div>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-surface border border-outline rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-3">
                <span className="material-symbols-outlined text-5xl text-athletic-red">sports_score</span>
                <h3 className="font-headline text-headline-md uppercase text-on-surface">No Products Match Your Filter</h3>
                <p className="font-body text-body-md text-on-surface-variant max-w-md">
                  Try adjusting your search terms or select another category from the options above.
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                  {selectedSport !== 'All Sports' && searchQuery.trim() && (
                    <button
                      type="button"
                      onClick={handleSearchAllSports}
                      className="px-6 py-2.5 rounded-full bg-surface-dark text-pure-white font-label text-label-md uppercase hover:bg-athletic-red transition-colors"
                    >
                      Search All Categories for &quot;{searchQuery.trim()}&quot;
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-6 py-2.5 rounded-full bg-athletic-red text-pure-white font-label text-label-md uppercase hover:bg-dark-red transition-colors"
                  >
                    Reset All Filters
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((p) => (
                  <article
                    key={p.id}
                    className={`bg-surface text-on-surface border border-outline ${
                      edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
                    } overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-athletic-red hover:shadow-xl group`}
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(p)}
                        aria-label={`View ${p.name} details and size charts`}
                        className="relative w-full block bg-primary-black aspect-[4/5] overflow-hidden text-left"
                      >
                        {p.image && (
                          <img
                            src={p.image}
                            alt={p.name}
                            className="absolute inset-0 w-full h-full p-2.5 object-contain object-center group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                        {p.badge && (
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm uppercase">
                            {p.badge}
                          </span>
                        )}
                      </button>

                      <header className="px-5 pt-4 pb-2">
                        <p className="font-label text-label-xs uppercase tracking-widest text-on-surface-variant truncate">
                          {p.subcategory ? `${p.category} · ${p.subcategory}` : p.category}
                        </p>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(p)}
                          className="text-left w-full"
                        >
                          <h3 className="font-title text-title-lg text-on-surface mt-1 group-hover:text-athletic-red transition-colors line-clamp-1">
                            {p.name}
                          </h3>
                        </button>
                        <p className="text-xs text-on-surface-variant mt-1">
                          {[p.fit, p.fabric].filter(Boolean).join(' • ')}
                        </p>
                        {p.show_sizes !== false && Array.isArray(p.sizes_available) && p.sizes_available.length > 0 && (
                          <p className="text-[11px] font-mono text-on-surface-variant mt-1.5 truncate">
                            Sizes: {p.sizes_available.join(', ')}
                          </p>
                        )}
                      </header>
                    </div>

                    <footer className="px-5 pb-5 pt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(p)}
                        className="py-2.5 px-3 rounded-full border border-outline text-on-surface text-center font-label text-label-sm uppercase hover:border-athletic-red hover:text-athletic-red transition-colors"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => onNavigate('customizer')}
                        className="py-2.5 px-3 rounded-full bg-primary text-on-primary text-center font-label text-label-sm uppercase hover:bg-dark-red transition-colors shadow-sm"
                      >
                        Customize 3D
                      </button>
                    </footer>
                  </article>
                ))}
              </div>
            )}
          </main>
        </div>
      </section>

      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-primary-black/80 flex justify-end backdrop-blur-sm animate-fadeIn">
          <div className="w-80 max-w-full bg-surface border-l border-outline h-full p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between border-b border-outline pb-4 mb-4">
                <h3 className="font-headline text-headline-sm uppercase text-on-surface">Filter Products</h3>
                <button onClick={() => setMobileFilterOpen(false)} className="material-symbols-outlined text-lg">close</button>
              </div>

              <div className="space-y-2">
                <p className="font-label text-xs uppercase tracking-wider text-on-surface-variant mb-2">Sport Categories</p>
                <button
                  onClick={() => {
                    handleSelectSport('All Sports');
                    setMobileFilterOpen(false);
                  }}
                  className={`block w-full text-left py-2 px-3 rounded-xl text-sm font-label uppercase ${
                    selectedSport === 'All Sports' ? 'bg-athletic-red text-pure-white' : 'hover:bg-surface-container-low'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      handleSelectSport(c.name);
                      setMobileFilterOpen(false);
                    }}
                    className={`block w-full text-left py-2 px-3 rounded-xl text-sm font-label uppercase ${
                      selectedSport.toLowerCase() === c.name.toLowerCase()
                        ? 'bg-athletic-red text-pure-white'
                        : 'hover:bg-surface-container-low'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setMobileFilterOpen(false)}
              className="mt-6 w-full py-3 rounded-full bg-primary text-on-primary font-label text-label-md uppercase text-center"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
