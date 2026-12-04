import React, { useState, useMemo } from 'react';
import { CATEGORY_TREE, CATALOG_PRODUCTS, FILTER_GROUPS } from '../data/mockData';

export default function CatalogPage({ 
  onNavigate, 
  selectedCategory, 
  setSelectedCategory,
  onSelectProduct,
  edition = 'standard'
}) {
  const [selectedSport, setSelectedSport] = useState(selectedCategory || '7v7 Football');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedFabric, setSelectedFabric] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync with prop if it changed
  React.useEffect(() => {
    if (selectedCategory) {
      setSelectedSport(selectedCategory);
    }
  }, [selectedCategory]);

  const currentCategoryData = selectedSport === 'All Sports'
    ? {
        name: 'All Sports',
        caption: 'Complete factory-direct collection across 7v7 football, basketball, soccer, baseball, and compression gear.',
        image: IMAGES.dealBanner
      }
    : (CATEGORY_TREE.find(c => 
        c.name.toLowerCase() === (selectedSport || '').toLowerCase()
      ) || CATEGORY_TREE[0]);

  const filteredProducts = useMemo(() => {
    let prods = CATALOG_PRODUCTS.filter(p => {
      // Category match
      if (selectedSport && selectedSport !== 'All Sports') {
        const prodCat = (p.category || p.mainCat || '').toLowerCase();
        const targetCat = selectedSport.toLowerCase();
        const matchesCat = prodCat.includes(targetCat) || targetCat.includes(prodCat);
        if (!matchesCat) return false;
      }
      // Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const pName = (p.name || '').toLowerCase();
        const pCat = (p.category || p.mainCat || '').toLowerCase();
        if (!pName.includes(q) && !pCat.includes(q)) {
          return false;
        }
      }
      return true;
    });

    // Sorting
    if (sortBy === 'price-low') {
      prods.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      prods.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name') {
      prods.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }

    return prods;
  }, [selectedSport, searchQuery, sortBy]);

  const handleResetFilters = () => {
    setSelectedSport('7v7 Football');
    setSelectedCategory('7v7 Football');
    setSearchQuery('');
    setSelectedType('all');
    setSelectedFabric('all');
    setSortBy('featured');
  };

  return (
    <div className="flex-1 bg-surface-container-low min-h-screen">
      {/* CATEGORY BANNER & BREADCRUMBS */}
      <section className="relative bg-surface-dark text-on-surface-dark border-b border-outline-dark overflow-hidden">
        <img 
          src={currentCategoryData.image} 
          alt={currentCategoryData.name} 
          className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none" 
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary-black via-surface-dark/95 to-primary-black/80"></div>

        <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-label uppercase tracking-widest text-on-surface-dark-variant mb-3">
            <button onClick={() => onNavigate('home')} className="hover:text-athletic-red transition-colors">
              Home
            </button>
            <span className="material-symbols-outlined text-xs">chevron_right</span>
            <button onClick={handleResetFilters} className="text-on-surface-dark hover:text-athletic-red transition-colors">Shop Catalogue</button>
            <span className="material-symbols-outlined text-xs">chevron_right</span>
            <span className="text-athletic-red">{currentCategoryData.name}</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="px-3 py-1 rounded-full bg-surface-dark-elevated border border-outline-dark text-xs font-label uppercase tracking-widest text-athletic-red">
                FACTORY DIRECT CATALOGUE
              </span>
              <h1 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-on-surface-dark mt-2">
                {currentCategoryData.name}
              </h1>
              <p className="font-body text-body-md text-on-surface-dark-variant max-w-xl mt-1">
                {currentCategoryData.caption || 'Fully sublimated athletic uniforms engineered for teams, clubs, and schools with 7–10 days factory turnaround.'}
              </p>
            </div>

            <div className="flex items-center gap-2 bg-surface-dark-elevated border border-outline-dark rounded-full px-4 py-2">
              <span className="material-symbols-outlined text-athletic-red text-sm">inventory_2</span>
              <span className="font-mono text-sm text-on-surface-dark font-bold tabular-nums">
                {filteredProducts.length} Products Found
              </span>
            </div>
          </div>

          {/* Subcategory Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-6">
            <button
              onClick={() => {
                setSelectedSport('All Sports');
                setSelectedCategory('All Sports');
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-label uppercase tracking-wider whitespace-nowrap transition-all ${
                selectedSport === 'All Sports' 
                  ? 'bg-athletic-red text-pure-white font-bold' 
                  : 'bg-surface-dark-elevated text-on-surface-dark border border-outline-dark hover:border-athletic-red'
              }`}
            >
              All Sports
            </button>
            {CATEGORY_TREE.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedSport(cat.name);
                  setSelectedCategory(cat.name);
                }}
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
        </div>
      </section>

      {/* MAIN CATALOG CONTENT */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* FILTER SIDEBAR (Desktop) */}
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

            {/* Sport Categories Filter */}
            <div className="mb-6">
              <h4 className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant mb-3">Sport Division</h4>
              <div className="space-y-2">
                {CATEGORY_TREE.map((c) => (
                  <label key={c.id} className="flex items-center gap-2.5 text-sm cursor-pointer hover:text-athletic-red">
                    <input
                      type="radio"
                      name="sportFilter"
                      checked={selectedSport.toLowerCase() === c.name.toLowerCase()}
                      onChange={() => {
                        setSelectedSport(c.name);
                        setSelectedCategory(c.name);
                      }}
                      className="text-athletic-red focus:ring-athletic-red rounded-full"
                    />
                    <span className="font-body text-on-surface">{c.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Uniform Type */}
            <div className="border-t border-outline pt-5 mb-6">
              <h4 className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant mb-3">Uniform Type</h4>
              <div className="space-y-2">
                {['All Types', 'Compression Jerseys', 'Padded Tops', 'Team Shorts', 'Arm & Leg Sleeves'].map((t, idx) => (
                  <label key={idx} className="flex items-center gap-2.5 text-sm cursor-pointer hover:text-athletic-red">
                    <input
                      type="checkbox"
                      defaultChecked={idx === 0}
                      className="text-athletic-red focus:ring-athletic-red rounded"
                    />
                    <span className="font-body text-on-surface">{t}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Turnaround Guarantee Banner */}
            <div className="border-t border-outline pt-5">
              <div className="p-4 rounded-2xl bg-surface-container-low border border-outline flex flex-col gap-2">
                <div className="flex items-center gap-2 text-athletic-red font-label text-xs uppercase font-bold">
                  <span className="material-symbols-outlined text-sm">schedule</span>
                  <span>7–10 Day Turnaround</span>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  All orders cut, sublimated, and sewn in our direct facility. Roster size breakdown confirmed with free 3D digital proof.
                </p>
              </div>
            </div>
          </aside>

          {/* PRODUCT GRID MAIN AREA */}
          <main className="lg:col-span-9 flex flex-col gap-6">
            {/* Control Bar: Search + Sort + Mobile Filter Button */}
            <div className="bg-surface border border-outline rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
              <div className="w-full sm:w-72 relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm pointer-events-none">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter designs by name..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface-container-low border border-outline text-sm text-on-surface focus:border-athletic-red focus:outline-none"
                />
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
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="name">Alphabetical</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Product Cards Grid */}
            {filteredProducts.length === 0 ? (
              <div className="bg-surface border border-outline rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-3">
                <span className="material-symbols-outlined text-5xl text-athletic-red">sports_score</span>
                <h3 className="font-headline text-headline-md uppercase text-on-surface">No Products Match Your Filter</h3>
                <p className="font-body text-body-md text-on-surface-variant max-w-md">
                  Try adjusting your search terms or select another category from the options above.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="mt-2 px-6 py-2.5 rounded-full bg-athletic-red text-pure-white font-label text-label-md uppercase hover:bg-dark-red transition-colors"
                >
                  Reset All Filters
                </button>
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
                      {/* Image Preview Box */}
                      <div className="relative bg-surface-container-low aspect-[4/3] overflow-hidden">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {p.badge && (
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm uppercase">
                            {p.badge}
                          </span>
                        )}
                        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-primary-black/80 backdrop-blur-sm text-pure-white font-mono text-xs font-bold">
                          ${p.price.toFixed(2)}
                        </div>
                      </div>

                      {/* Info Header */}
                      <header className="px-5 pt-4 pb-2">
                        <p className="font-label text-label-xs uppercase tracking-widest text-on-surface-variant">
                          {p.category || p.subCat}
                        </p>
                        <h3 className="font-title text-title-lg text-on-surface mt-1 group-hover:text-athletic-red transition-colors line-clamp-1">
                          {p.name}
                        </h3>
                        <p className="text-xs text-on-surface-variant mt-1">
                          {p.fit} • {p.fabric}
                        </p>
                      </header>
                    </div>

                    {/* Footer Actions */}
                    <footer className="px-5 pb-5 pt-3 grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          onSelectProduct(p);
                          onNavigate('product-details');
                        }}
                        className="py-2.5 px-3 rounded-full border border-outline text-on-surface text-center font-label text-label-sm uppercase hover:border-athletic-red hover:text-athletic-red transition-colors"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => onNavigate('customizer')}
                        className="py-2.5 px-3 rounded-full bg-primary text-on-primary text-center font-label text-label-sm uppercase hover:bg-dark-red transition-colors shadow-sm"
                      >
                        {p.action || '3D Customize'}
                      </button>
                    </footer>
                  </article>
                ))}
              </div>
            )}
          </main>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-primary-black/80 flex justify-end backdrop-blur-sm animate-fadeIn">
          <div className="w-80 max-w-full bg-surface border-l border-outline h-full p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-outline pb-4 mb-4">
                <h3 className="font-headline text-headline-sm uppercase text-on-surface">Filter Products</h3>
                <button onClick={() => setMobileFilterOpen(false)} className="material-symbols-outlined text-lg">close</button>
              </div>

              <div className="space-y-4">
                <p className="font-label text-xs uppercase tracking-wider text-on-surface-variant">Sport Categories</p>
                {CATEGORY_TREE.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedSport(c.name);
                      setSelectedCategory(c.name);
                      setMobileFilterOpen(false);
                    }}
                    className={`block w-full text-left py-2 px-3 rounded-xl text-sm font-label uppercase ${
                      selectedSport.toLowerCase() === c.name.toLowerCase() ? 'bg-athletic-red text-pure-white' : 'hover:bg-surface-container-low'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setMobileFilterOpen(false)}
              className="w-full py-3 rounded-full bg-primary text-on-primary font-label text-label-md uppercase text-center"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
