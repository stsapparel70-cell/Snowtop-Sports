import React, { useState, useRef, useEffect } from 'react';

export default function Header({ 
  activePage, 
  setActivePage,
  categories = [],
  cartCount = 0, 
  setIsCartOpen,
  selectedCategory,
  setSelectedCategory,
  selectedSubcategory,
  setSelectedSubcategory,
  searchQuery = '',
  setSearchQuery,
  edition = 'standard',
  setEdition
}) {
  const [isMegaOpen, setIsMegaOpen] = useState(false);
  const [activeCategoryIdx, setActiveCategoryIdx] = useState(0);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [expandedMobileCat, setExpandedMobileCat] = useState(null);
  const [localSearch, setLocalSearch] = useState(searchQuery || '');
  const megaRef = useRef(null);

  const activeCategory = categories[activeCategoryIdx] || categories[0] || null;

  useEffect(() => {
    setLocalSearch(searchQuery || '');
  }, [searchQuery]);

  // Close mega menu on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (megaRef.current && !megaRef.current.contains(event.target)) {
        setIsMegaOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleMega = () => {
    if (!isMegaOpen && selectedCategory && selectedCategory !== 'All Sports') {
      const idx = categories.findIndex((c) => c.name.toLowerCase() === selectedCategory.toLowerCase());
      if (idx >= 0) setActiveCategoryIdx(idx);
    }
    setIsMegaOpen(!isMegaOpen);
  };

  const handleNavClick = (page, category = 'All Sports', subcategory = '') => {
    if (page === 'catalog') {
      setLocalSearch('');
      if (setSearchQuery) setSearchQuery('');
      setActivePage('catalog', {
        category: category || 'All Sports',
        subcategory: subcategory || '',
        search: ''
      });
    } else {
      setActivePage(page);
    }
    setIsMegaOpen(false);
    setIsMobileDrawerOpen(false);
  };

  const handleSearchInputChange = (val) => {
    setLocalSearch(val);
    if (activePage === 'catalog') {
      if (setSearchQuery) setSearchQuery(val);
      setActivePage('catalog', {
        category: val.trim() ? 'All Sports' : selectedCategory || 'All Sports',
        subcategory: val.trim() ? '' : selectedSubcategory || '',
        search: val,
        replace: true,
        skipScroll: true
      });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = localSearch.trim();
    if (setSearchQuery) setSearchQuery(q);
    setActivePage('catalog', { category: 'All Sports', subcategory: '', search: q });
    setIsMegaOpen(false);
    setIsMobileDrawerOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-primary-black text-on-surface-dark border-b border-outline-dark">
      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between gap-3 relative">
        {/* Left: Logo + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button 
            type="button" 
            aria-label="Open navigation menu" 
            onClick={() => setIsMobileDrawerOpen(true)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-2xl border border-outline-dark text-on-surface-dark hover:border-athletic-red hover:text-athletic-red transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">menu</span>
          </button>
          
          <button 
            onClick={() => handleNavClick('home')}
            className="max-md:absolute max-md:left-1/2 max-md:-translate-x-1/2 flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-athletic-red rounded-xl text-center md:text-left"
          >
            <img
              src="/images/snowtop-logo-white.png"
              alt="Snowtop Sports"
              className="hidden md:block h-10 md:h-12 w-auto object-contain shrink-0 transition-transform duration-state-change group-hover:scale-105"
            />
            <span className="md:hidden font-display text-headline-sm uppercase tracking-wider text-on-surface-dark whitespace-nowrap">
              SNOWTOP <span className="text-athletic-red">SPORTS</span>
            </span>
            <div className="hidden md:flex flex-col leading-none">
              <span className="font-display text-headline-sm uppercase tracking-wider text-on-surface-dark">SNOWTOP</span>
              <span className="font-label text-label-sm uppercase tracking-widest text-athletic-red">SPORTS</span>
            </div>
          </button>
        </div>

        {/* Center: Primary Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-5 xl:gap-7 shrink-0" ref={megaRef}>
          <button 
            onClick={() => handleNavClick('home')}
            className={`font-label text-sm uppercase tracking-wider whitespace-nowrap transition-colors duration-state-change ${
              activePage === 'home' ? 'text-athletic-red font-bold' : 'text-on-surface-dark hover:text-athletic-red'
            }`}
          >
            Home
          </button>

          {/* Shop Mega Menu Trigger */}
          <div className="relative">
            <button 
              type="button" 
              aria-expanded={isMegaOpen}
              onClick={handleToggleMega}
              className={`inline-flex items-center gap-1 font-label text-sm uppercase tracking-wider whitespace-nowrap transition-colors duration-state-change py-2 ${
                activePage === 'catalog' || isMegaOpen ? 'text-athletic-red font-bold' : 'text-on-surface-dark hover:text-athletic-red'
              }`}
            >
              <span>Shop</span>
              <span className={`material-symbols-outlined text-base transition-transform duration-state-change ${isMegaOpen ? 'rotate-180' : ''}`} aria-hidden="true">
                expand_more
              </span>
            </button>

            {/* Desktop Mega Menu Panel */}
            {isMegaOpen && activeCategory && (
              <div 
                className="fixed left-0 right-0 top-[81px] bg-surface-dark-container border-b border-outline-dark shadow-2xl z-40 animate-fadeIn"
                style={{ backdropFilter: 'blur(16px)' }}
              >
                <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-12 gap-8">
                  {/* Main Categories Column */}
                  <div className="col-span-4 border-r border-outline-dark pr-6">
                    <button
                      type="button"
                      onClick={() => handleNavClick('catalog', 'All Sports', '')}
                      className={`w-full text-left px-3 py-2 mb-3 rounded-xl font-label text-label-md uppercase transition-colors flex items-center justify-between border ${
                        activePage === 'catalog' && selectedCategory === 'All Sports'
                          ? 'bg-athletic-red border-athletic-red text-pure-white font-bold'
                          : 'bg-surface-dark border-outline-dark text-on-surface-dark hover:border-athletic-red hover:text-athletic-red'
                      }`}
                    >
                      <span>View All Categories (Full Catalogue)</span>
                      <span className="material-symbols-outlined text-sm">apps</span>
                    </button>

                    <p className="font-label text-label-sm uppercase tracking-widest text-on-surface-dark-variant mb-3">Main Categories</p>
                    <ul className="flex flex-col gap-1">
                      {categories.map((category, idx) => (
                        <li key={category.id}>
                          <button
                            type="button"
                            onMouseEnter={() => setActiveCategoryIdx(idx)}
                            onClick={() => handleNavClick('catalog', category.name, '')}
                            className={`w-full text-left px-3 py-2 rounded-xl font-label text-label-md uppercase transition-colors flex items-center justify-between ${
                              activeCategoryIdx === idx 
                                ? 'bg-athletic-red text-pure-white font-bold' 
                                : 'text-on-surface-dark hover:bg-surface-dark-elevated hover:text-athletic-red'
                            }`}
                          >
                            <span>{category.name}</span>
                            <span className="material-symbols-outlined text-sm">chevron_right</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Subcategories & Featured Thumbnail Column */}
                  <div className="col-span-8 flex flex-col justify-between gap-6">
                    <div className="flex items-start justify-between gap-6">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-headline text-headline-sm uppercase text-on-surface-dark">
                            {activeCategory.name}
                          </h3>
                          <button 
                            onClick={() => handleNavClick('catalog', activeCategory.name, '')}
                            className="inline-flex items-center gap-1 font-label text-label-md uppercase text-athletic-red hover:underline"
                          >
                            <span>View All {activeCategory.name}</span>
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
                          </button>
                        </div>
                        <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                          {(activeCategory.subcategories || []).map((sub, sIdx) => {
                            const subName = typeof sub === 'string' ? sub : sub.name;
                            return (
                              <li key={sub.id || sIdx}>
                                <button
                                  onClick={() => handleNavClick('catalog', activeCategory.name, subName)}
                                  className="w-full text-left font-body text-body-md text-on-surface-dark-variant hover:text-athletic-red hover:translate-x-1 transition-all py-1"
                                >
                                  {subName}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                      
                      {/* Image Preview Box */}
                      <div className="w-64 shrink-0 rounded-3xl overflow-hidden border border-outline-dark bg-surface-dark-elevated shadow-lg">
                        <img 
                          src={activeCategory.image} 
                          alt={activeCategory.name} 
                          className="w-full h-40 object-cover"
                        />
                        <div className="p-3 bg-surface-dark-elevated">
                          <p className="font-label text-label-sm uppercase text-on-surface-dark">{activeCategory.caption || 'Pro Sublimated Kits'}</p>
                          <p className="font-body text-body-xs text-on-surface-dark-variant mt-0.5">Factory direct • 100% Custom</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button 
            onClick={() => handleNavClick('customizer')}
            className={`font-label text-sm uppercase tracking-wider whitespace-nowrap transition-colors duration-state-change ${
              activePage === 'customizer' ? 'text-athletic-red font-bold' : 'text-on-surface-dark hover:text-athletic-red'
            }`}
          >
            Customizer
          </button>

          <button 
            onClick={() => handleNavClick('about')}
            className={`font-label text-sm uppercase tracking-wider whitespace-nowrap transition-colors duration-state-change ${
              activePage === 'about' ? 'text-athletic-red font-bold' : 'text-on-surface-dark hover:text-athletic-red'
            }`}
          >
            About Us
          </button>

          <button 
            onClick={() => handleNavClick('contact')}
            className={`font-label text-sm uppercase tracking-wider whitespace-nowrap transition-colors duration-state-change ${
              activePage === 'contact' ? 'text-athletic-red font-bold' : 'text-on-surface-dark hover:text-athletic-red'
            }`}
          >
            Contact
          </button>

          <button 
            onClick={() => handleNavClick('faqs')}
            className={`font-label text-sm uppercase tracking-wider whitespace-nowrap transition-colors duration-state-change ${
              activePage === 'faqs' ? 'text-athletic-red font-bold' : 'text-on-surface-dark hover:text-athletic-red'
            }`}
          >
            FAQs
          </button>
        </nav>

        {/* Right: Search */}
        <div className="flex items-center gap-2 shrink-0">
          <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative">
            <span className="material-symbols-outlined absolute left-3 text-on-surface-dark-variant text-base pointer-events-none" aria-hidden="true">search</span>
            <input 
              type="search" 
              name="header-desktop-search"
              autoComplete="off"
              value={localSearch}
              onChange={(e) => handleSearchInputChange(e.target.value)}
              placeholder="Search jerseys, 7v7..." 
              aria-label="Search products" 
              className="w-44 xl:w-56 pl-9 pr-3 py-1.5 rounded-full bg-surface-dark-elevated border border-outline-dark text-xs text-on-surface-dark placeholder:text-on-surface-dark-variant focus:border-athletic-red focus:outline-none transition-all"
            />
          </form>
        </div>
      </div>

      {/* Mobile Navigation Drawer with Search & Accordion Categories */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-primary-black/85 lg:hidden backdrop-blur-sm animate-fadeIn">
          <div className="w-80 max-w-full min-h-screen bg-surface-dark border-r border-outline-dark p-5 flex flex-col gap-5 overflow-y-auto">
            <div className="flex items-center justify-between border-b border-outline-dark pb-4">
              <span className="font-display text-headline-sm uppercase text-on-surface-dark">
                SNOWTOP <span className="text-athletic-red">SPORTS</span>
              </span>
              <button 
                type="button" 
                aria-label="Close navigation menu" 
                onClick={() => setIsMobileDrawerOpen(false)}
                className="w-9 h-9 inline-flex items-center justify-center rounded-full border border-outline-dark text-on-surface-dark hover:text-athletic-red"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">close</span>
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-on-surface-dark-variant text-base pointer-events-none" aria-hidden="true">search</span>
              <input
                type="search"
                name="header-mobile-search"
                autoComplete="off"
                value={localSearch}
                onChange={(e) => handleSearchInputChange(e.target.value)}
                placeholder="Search all products..."
                aria-label="Search products"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface-dark-elevated border border-outline-dark text-xs text-on-surface-dark placeholder:text-on-surface-dark-variant focus:border-athletic-red focus:outline-none"
              />
            </form>

            <div className="flex flex-col gap-2">
              <button 
                onClick={() => handleNavClick('home')}
                className="text-left py-2 font-label text-label-lg uppercase text-on-surface-dark hover:text-athletic-red"
              >
                Home
              </button>

              <div className="border-y border-outline-dark/50 py-2">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-label text-label-xs uppercase tracking-widest text-on-surface-dark-variant">Shop Categories</p>
                  <button
                    type="button"
                    onClick={() => handleNavClick('catalog', 'All Sports', '')}
                    className="font-label text-[11px] uppercase text-athletic-red hover:underline"
                  >
                    View All Categories
                  </button>
                </div>
                {categories.map((category) => (
                  <div key={category.id} className="py-1">
                    <button
                      type="button"
                      onClick={() => setExpandedMobileCat(expandedMobileCat === category.id ? null : category.id)}
                      className="w-full flex items-center justify-between py-1.5 text-on-surface-dark hover:text-athletic-red font-label text-label-md uppercase"
                    >
                      <span>{category.name}</span>
                      <span className={`material-symbols-outlined text-sm transition-transform ${expandedMobileCat === category.id ? 'rotate-180' : ''}`}>
                        expand_more
                      </span>
                    </button>
                    {expandedMobileCat === category.id && (
                      <ul className="pl-4 py-1 flex flex-col gap-1 border-l border-outline-dark">
                        <li>
                          <button
                            onClick={() => handleNavClick('catalog', category.name, '')}
                            className="text-left py-1 text-body-sm font-bold text-athletic-red hover:underline"
                          >
                            All {category.name}
                          </button>
                        </li>
                        {(category.subcategories || []).map((sub, sIdx) => {
                          const subName = typeof sub === 'string' ? sub : sub.name;
                          return (
                            <li key={sub.id || sIdx}>
                              <button
                                onClick={() => handleNavClick('catalog', category.name, subName)}
                                className="text-left py-1 text-body-sm text-on-surface-dark-variant hover:text-athletic-red"
                              >
                                {subName}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                ))}
              </div>

              <button 
                onClick={() => handleNavClick('customizer')}
                className="text-left py-2 font-label text-label-lg uppercase text-on-surface-dark hover:text-athletic-red flex items-center justify-between"
              >
                <span>3D Customizer</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-athletic-red text-pure-white font-mono">NEW</span>
              </button>
              
              <button 
                onClick={() => handleNavClick('about')}
                className="text-left py-2 font-label text-label-lg uppercase text-on-surface-dark hover:text-athletic-red"
              >
                About Us
              </button>

              <button 
                onClick={() => handleNavClick('contact')}
                className="text-left py-2 font-label text-label-lg uppercase text-on-surface-dark hover:text-athletic-red"
              >
                Contact
              </button>

              <button 
                onClick={() => handleNavClick('faqs')}
                className="text-left py-2 font-label text-label-lg uppercase text-on-surface-dark hover:text-athletic-red"
              >
                FAQs
              </button>
            </div>

            <div className="mt-auto pt-4 border-t border-outline-dark flex flex-col gap-3">
              <button 
                onClick={() => handleNavClick('catalog')}
                className="w-full py-3 rounded-full border border-outline-dark text-on-surface-dark text-center font-label text-label-lg uppercase hover:border-athletic-red hover:text-athletic-red"
              >
                Explore Catalogue
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
