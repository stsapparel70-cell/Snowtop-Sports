import React, { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CustomizerPage from './pages/CustomizerPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import FaqsPage from './pages/FaqsPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import {
  Api,
  fetchStorefrontBootstrap,
  fetchStorefrontSection,
  fetchStorefrontSyncMeta,
  getAdminToken,
  subscribeStorefrontUpdates
} from './lib/api';

const STOREFRONT_SECTION_KEYS = {
  'hero-cards': 'heroCards',
  'runway-kits': 'runwayKits',
  'explore-categories': 'exploreCategories',
  testimonials: 'testimonials',
  faqs: 'faqs'
};

const PAGE_TO_PATH = {
  home: '/',
  catalog: '/catalog',
  customizer: '/customizer',
  about: '/about',
  contact: '/contact',
  faqs: '/faqs',
  'admin-login': '/admin/login',
  admin: '/admin'
};

function parseRouteFromLocation() {
  const pathname = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search || '');

  if (pathname === '/admin/login') {
    return { page: 'admin-login' };
  }
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return { page: getAdminToken() ? 'admin' : 'admin-login' };
  }
  if (pathname === '/catalog') {
    const rawCat = params.get('category') || 'All Sports';
    const rawSub = params.get('subcategory') || '';
    const lowerCat = rawCat.trim().toLowerCase();
    return {
      page: 'catalog',
      category: lowerCat === 'all' || lowerCat === 'all sports' || lowerCat === 'all categories' ? 'All Sports' : rawCat,
      subcategory: rawSub === 'All' ? '' : rawSub,
      search: params.get('q') || ''
    };
  }
  if (pathname.startsWith('/product/')) {
    const idSegment = decodeURIComponent(pathname.slice('/product/'.length));
    return { page: 'product-details', productId: idSegment };
  }
  if (pathname === '/customizer') return { page: 'customizer' };
  if (pathname === '/about') return { page: 'about' };
  if (pathname === '/contact') return { page: 'contact' };
  if (pathname === '/faqs') return { page: 'faqs' };

  return { page: 'home' };
}

function buildUrlForRoute(page, opts = {}) {
  if (page === 'product-details' && opts.productId) {
    return `/product/${encodeURIComponent(String(opts.productId))}`;
  }
  if (page === 'catalog') {
    const params = new URLSearchParams();
    if (opts.category && opts.category !== 'All' && opts.category !== 'All Sports') params.set('category', opts.category);
    if (opts.subcategory && opts.subcategory !== 'All') params.set('subcategory', opts.subcategory);
    if (opts.search && opts.search.trim()) params.set('q', opts.search.trim());
    const qs = params.toString();
    return qs ? `/catalog?${qs}` : '/catalog';
  }
  return PAGE_TO_PATH[page] || '/';
}

export default function App() {
  const initialRoute = parseRouteFromLocation();

  const [activePage, setActivePage] = useState(initialRoute.page);
  const [selectedCategory, setSelectedCategory] = useState(initialRoute.category || 'All Sports');
  const [selectedSubcategory, setSelectedSubcategory] = useState(initialRoute.subcategory || '');
  const [searchQuery, setSearchQuery] = useState(initialRoute.search || '');
  const [routeProductId, setRouteProductId] = useState(initialRoute.productId || null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [edition, setEdition] = useState('standard');
  const [toastMessage, setToastMessage] = useState('');

  const [storeData, setStoreData] = useState({
    categories: [],
    products: [],
    heroCards: [],
    runwayKits: [],
    exploreCategories: [],
    testimonials: [],
    faqs: [],
    settings: {}
  });
  const [loadingStore, setLoadingStore] = useState(true);
  const [storeError, setStoreError] = useState('');

  const showToast = useCallback((message) => {
    setToastMessage(message);
    window.clearTimeout(window.__snowtopToastTimer);
    window.__snowtopToastTimer = window.setTimeout(() => {
      setToastMessage('');
    }, 3200);
  }, []);

  const syncMetaRef = useRef({ hero_cards: '', runway_kits: '' });
  const syncInFlightRef = useRef(new Set());
  const metaCheckInFlightRef = useRef(false);

  const loadStorefront = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoadingStore(true);
      setStoreError('');
    }
    try {
      const data = await fetchStorefrontBootstrap();
      if (data?.versions) {
        syncMetaRef.current = { ...syncMetaRef.current, ...data.versions };
      }
      setStoreData({
        categories: data.categories || [],
        products: data.products || [],
        heroCards: data.heroCards || [],
        runwayKits: data.runwayKits || [],
        exploreCategories: data.exploreCategories || [],
        testimonials: data.testimonials || [],
        faqs: data.faqs || [],
        settings: data.settings || {}
      });
      setStoreError('');
      return data;
    } catch (err) {
      setStoreError(err.message || 'Unable to load storefront right now. Please try again.');
      return null;
    } finally {
      if (!silent) {
        setLoadingStore(false);
      }
    }
  }, []);

  const refreshSection = useCallback(async (resource, knownSignature) => {
    const storeKey = STOREFRONT_SECTION_KEYS[resource];
    if (!storeKey) return null;
    if (syncInFlightRef.current.has(resource)) return null;

    syncInFlightRef.current.add(resource);
    try {
      const [nextItems, latestMeta] = await Promise.all([
        fetchStorefrontSection(resource),
        !knownSignature && (resource === 'hero-cards' || resource === 'runway-kits')
          ? fetchStorefrontSyncMeta().catch(() => null)
          : Promise.resolve(null)
      ]);
      const itemsArray = Array.isArray(nextItems) ? nextItems : [];

      if (knownSignature) {
        const metaField = resource === 'hero-cards' ? 'hero_cards' : resource === 'runway-kits' ? 'runway_kits' : null;
        if (metaField) syncMetaRef.current[metaField] = knownSignature;
      } else if (latestMeta) {
        syncMetaRef.current = { ...syncMetaRef.current, ...latestMeta };
      }

      setStoreData((prev) => {
        if (JSON.stringify(prev[storeKey]) === JSON.stringify(itemsArray)) {
          return prev;
        }
        return { ...prev, [storeKey]: itemsArray };
      });
      return itemsArray;
    } catch {
      return null;
    } finally {
      syncInFlightRef.current.delete(resource);
    }
  }, []);

  const refreshStorefrontScope = useCallback(
    async (scope) => {
      if (scope && STOREFRONT_SECTION_KEYS[scope]) {
        return refreshSection(scope);
      }
      return loadStorefront({ silent: true });
    },
    [loadStorefront, refreshSection]
  );

  const checkForSectionUpdates = useCallback(async () => {
    if (loadingStore || activePage !== 'home') return;
    if (typeof document !== 'undefined' && document.hidden) return;
    if (metaCheckInFlightRef.current) return;

    metaCheckInFlightRef.current = true;
    try {
      const meta = await fetchStorefrontSyncMeta();
      if (!meta) return;

      const jobs = [];
      if (meta.hero_cards) {
        if (!syncMetaRef.current.hero_cards) {
          syncMetaRef.current.hero_cards = meta.hero_cards;
        } else if (meta.hero_cards !== syncMetaRef.current.hero_cards) {
          jobs.push(refreshSection('hero-cards', meta.hero_cards));
        }
      }

      if (meta.runway_kits) {
        if (!syncMetaRef.current.runway_kits) {
          syncMetaRef.current.runway_kits = meta.runway_kits;
        } else if (meta.runway_kits !== syncMetaRef.current.runway_kits) {
          jobs.push(refreshSection('runway-kits', meta.runway_kits));
        }
      }

      if (jobs.length) {
        await Promise.all(jobs);
      }
    } catch {
      // Ignore transient polling errors so live storefront UI stays undisturbed
    } finally {
      metaCheckInFlightRef.current = false;
    }
  }, [activePage, loadingStore, refreshSection]);

  useEffect(() => {
    loadStorefront();
  }, [loadStorefront]);

  // Same-browser cross-tab instant auto-reload for modified storefront sections, products, categories, or settings
  useEffect(() => {
    return subscribeStorefrontUpdates((section) => {
      if (!section) return;
      refreshStorefrontScope(section);
    });
  }, [refreshStorefrontScope]);

  // Live background sync while viewing home: reloads ONLY heroCards or ONLY runwayKits when changed
  useEffect(() => {
    if (activePage !== 'home' || loadingStore || typeof window === 'undefined') return undefined;

    checkForSectionUpdates();
    const pollTimer = window.setInterval(checkForSectionUpdates, 6000);
    const handleVisibility = () => {
      if (typeof document === 'undefined' || !document.hidden) {
        checkForSectionUpdates();
      }
    };

    window.addEventListener('focus', handleVisibility);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibility);
    }

    return () => {
      window.clearInterval(pollTimer);
      window.removeEventListener('focus', handleVisibility);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibility);
      }
    };
  }, [activePage, loadingStore, checkForSectionUpdates]);

  // Resolve deep-linked product (/product/:id) once products finish loading or routeProductId changes
  useEffect(() => {
    if (activePage !== 'product-details' || !routeProductId) return;

    const numericId = Number(routeProductId);
    const localMatch = storeData.products.find(
      (p) => String(p.id) === String(routeProductId) || p.slug === routeProductId || (!Number.isNaN(numericId) && p.id === numericId)
    );

    if (localMatch) {
      setSelectedProduct(localMatch);
      return;
    }

    let cancelled = false;
    Api.getProductById(routeProductId)
      .then((fetched) => {
        if (!cancelled && fetched) {
          setSelectedProduct(fetched);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSelectedProduct(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activePage, routeProductId, storeData.products]);

  const navigate = useCallback(
    (page, optionsOrCategory = {}) => {
      const opts =
        typeof optionsOrCategory === 'string'
          ? { category: optionsOrCategory, subcategory: '', search: '' }
          : optionsOrCategory || {};

      let targetPage = page;
      if (targetPage === 'admin' && !getAdminToken()) {
        targetPage = 'admin-login';
      }

      let nextCategory = selectedCategory;
      let nextSubcategory = selectedSubcategory;
      let nextSearch = searchQuery;
      let nextProductId = opts.productId ?? (opts.product ? opts.product.id : routeProductId);

      if (targetPage === 'catalog') {
        const rawCatLower = String(opts.category || '').trim().toLowerCase();
        nextCategory =
          opts.category !== undefined
            ? !opts.category || rawCatLower === 'all' || rawCatLower === 'all sports' || rawCatLower === 'all categories'
              ? 'All Sports'
              : opts.category
            : 'All Sports';
        nextSubcategory =
          opts.subcategory !== undefined
            ? !opts.subcategory || opts.subcategory === 'All'
              ? ''
              : opts.subcategory
            : '';
        nextSearch = opts.search !== undefined ? String(opts.search || '') : '';
        setSelectedCategory(nextCategory);
        setSelectedSubcategory(nextSubcategory);
        setSearchQuery(nextSearch);
      }

      if (targetPage === 'product-details') {
        if (opts.product) {
          setSelectedProduct(opts.product);
          nextProductId = opts.product.id;
        }
        setRouteProductId(nextProductId || null);
      }

      setActivePage(targetPage);

      const targetUrl = buildUrlForRoute(targetPage, {
        category: nextCategory,
        subcategory: nextSubcategory,
        search: nextSearch,
        productId: nextProductId
      });
      if (window.location.pathname + window.location.search !== targetUrl) {
        if (opts.replace) {
          window.history.replaceState({ page: targetPage }, '', targetUrl);
        } else {
          window.history.pushState({ page: targetPage }, '', targetUrl);
        }
      }

      if (!opts.skipScroll) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [routeProductId, searchQuery, selectedCategory, selectedSubcategory]
  );

  // Support browser back/forward buttons cleanly
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRouteFromLocation();
      setActivePage(parsed.page);
      setSelectedCategory(parsed.category || 'All Sports');
      setSelectedSubcategory(parsed.subcategory || '');
      setSearchQuery(parsed.search || '');
      setRouteProductId(parsed.productId || null);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectProduct = useCallback(
    (product) => {
      if (!product) return;
      navigate('product-details', { product, productId: product.id });
    },
    [navigate]
  );

  const handleAddToCart = useCallback(
    (item, openDrawer = true) => {
      if (!item) return;
      setCartItems((prev) => [...prev, item]);
      if (openDrawer) {
        setIsCartOpen(true);
      }
      showToast(`Added ${item.title || 'kit'} (${item.qty || 1} pcs) to team order summary.`);
    },
    [showToast]
  );

  const handleRemoveCartItem = useCallback((idx) => {
    setCartItems((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  // Admin Login & Admin Portal render standalone without storefront Header/Footer chrome
  if (activePage === 'admin-login') {
    return (
      <AdminLoginPage
        onLoginSuccess={() => navigate('admin')}
        onBackToStorefront={() => navigate('home')}
      />
    );
  }

  if (activePage === 'admin') {
    return (
      <AdminDashboardPage
        onSessionExpired={() => navigate('admin-login')}
        onOpenStorefront={() => navigate('home')}
        onStorefrontRefresh={refreshStorefrontScope}
      />
    );
  }

  const renderPublicContent = () => {
    if (loadingStore) {
      return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center bg-surface-dark px-4 py-20 text-center text-on-surface-dark">
          <div className="w-12 h-12 rounded-full border-2 border-outline-dark border-t-athletic-red animate-spin mb-5" />
          <p className="font-display font-bold uppercase tracking-widest text-sm text-on-surface-dark">
            Snowtop Sports
          </p>
          <p className="text-xs text-on-surface-dark-variant mt-2">
            Loading custom teamwear collection...
          </p>
        </div>
      );
    }

    if (storeError) {
      return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center bg-surface-dark px-4 py-20 text-center text-on-surface-dark">
          <div className="max-w-md w-full bg-surface-dark-container border border-athletic-red/40 rounded-2xl p-8 shadow-2xl">
            <span className="material-symbols-outlined text-4xl text-athletic-red mb-3">cloud_off</span>
            <h1 className="font-display font-bold uppercase tracking-tight text-2xl text-on-surface-dark mb-2">
              Unable to Load Storefront
            </h1>
            <p className="text-sm text-on-surface-dark-variant mb-6 leading-relaxed">{storeError}</p>
            <button
              type="button"
              onClick={() => loadStorefront()}
              className="px-6 py-3 rounded-full bg-primary hover:bg-dark-red text-white font-display font-bold uppercase tracking-wider text-xs transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    switch (activePage) {
      case 'catalog':
        return (
          <CatalogPage
            onNavigate={navigate}
            categories={storeData.categories}
            products={storeData.products}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedSubcategory={selectedSubcategory}
            setSelectedSubcategory={setSelectedSubcategory}
            initialSearch={searchQuery}
            onSearchSync={setSearchQuery}
            onSelectProduct={handleSelectProduct}
            edition={edition}
          />
        );

      case 'product-details':
        return (
          <ProductDetailsPage
            onNavigate={navigate}
            product={selectedProduct}
            onAddToCart={handleAddToCart}
            edition={edition}
          />
        );

      case 'customizer':
        return (
          <CustomizerPage
            products={storeData.products}
            settings={storeData.settings}
            edition={edition}
          />
        );

      case 'about':
        return (
          <AboutPage
            onNavigate={navigate}
            heroCards={storeData.heroCards}
            settings={storeData.settings}
            edition={edition}
          />
        );

      case 'contact':
        return (
          <ContactPage
            categories={storeData.categories}
            settings={storeData.settings}
            edition={edition}
          />
        );

      case 'faqs':
        return (
          <FaqsPage
            onNavigate={navigate}
            faqs={storeData.faqs}
            settings={storeData.settings}
            edition={edition}
          />
        );

      case 'home':
      default:
        return (
          <HomePage
            onNavigate={navigate}
            onSelectProduct={handleSelectProduct}
            categories={storeData.categories}
            products={storeData.products}
            heroCards={storeData.heroCards}
            runwayKits={storeData.runwayKits}
            exploreCategories={storeData.exploreCategories}
            testimonials={storeData.testimonials}
            settings={storeData.settings}
            edition={edition}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body selection:bg-primary selection:text-white">
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 bg-surface-container-highest border border-primary/50 text-on-surface px-5 py-3 rounded-sm shadow-stadium flex items-center gap-3 text-xs font-medium"
        >
          <span className="material-symbols-outlined text-primary text-lg">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}

      <Header
        activePage={activePage}
        setActivePage={navigate}
        categories={storeData.categories}
        cartCount={cartItems.length}
        setIsCartOpen={setIsCartOpen}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        selectedSubcategory={selectedSubcategory}
        setSelectedSubcategory={setSelectedSubcategory}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        edition={edition}
        setEdition={setEdition}
      />

      <main className="flex-1 flex flex-col">{renderPublicContent()}</main>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onNavigateToCheckout={() => navigate('contact')}
        cartItems={cartItems}
        onRemoveItem={handleRemoveCartItem}
        settings={storeData.settings}
      />

      <Footer
        onNavigate={navigate}
        categories={storeData.categories}
        settings={storeData.settings}
      />
    </div>
  );
}
