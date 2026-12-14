import React, { useState, useEffect, useCallback } from 'react';
import { Api, clearAdminSession, getStoredAdminUser, notifyStorefrontSectionUpdated } from '../../lib/api';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminOverviewTab from '../../components/admin/AdminOverviewTab';
import AdminCategoriesTab from '../../components/admin/AdminCategoriesTab';
import AdminProductsTab from '../../components/admin/AdminProductsTab';
import AdminRunwayTab from '../../components/admin/AdminRunwayTab';
import AdminShowcaseTab from '../../components/admin/AdminShowcaseTab';
import AdminOrdersTab from '../../components/admin/AdminOrdersTab';
import AdminInquiriesTab from '../../components/admin/AdminInquiriesTab';
import AdminSettingsTab from '../../components/admin/AdminSettingsTab';

const STOREFRONT_RESOURCE_KEYS = {
  'hero-cards': 'hero_cards',
  'runway-kits': 'runway_kits',
  'explore-categories': 'explore_categories',
  testimonials: 'testimonials',
  faqs: 'faqs'
};

export default function AdminDashboardPage({ onSessionExpired, onOpenStorefront, onStorefrontRefresh }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [adminUser, setAdminUser] = useState(() => getStoredAdminUser());
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [health, setHealth] = useState(null);
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [storefront, setStorefront] = useState({});
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [artworkRequests, setArtworkRequests] = useState([]);

  const showToast = useCallback((msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadAllAdminData = useCallback(async () => {
    try {
      const verify = await Api.verifySession();
      if (!verify?.valid) {
        clearAdminSession();
        onSessionExpired();
        return;
      }
      setAdminUser(verify.admin);

      const [healthRes, statsRes, catsRes, prodsRes, sfRes, ordersRes, inqRes, artRes] = await Promise.all([
        Api.getHealth().catch(() => null),
        Api.getStats(),
        Api.getAdminCategories(),
        Api.getAdminProducts(),
        Api.getAdminStorefront(),
        Api.getOrders(),
        Api.getInquiries(),
        Api.getArtworkRequests()
      ]);

      setHealth(healthRes);
      setStats(statsRes);
      setCategories(Array.isArray(catsRes) ? catsRes : []);
      setProducts(Array.isArray(prodsRes) ? prodsRes : []);
      setStorefront(sfRes && typeof sfRes === 'object' ? sfRes : {});
      setOrders(Array.isArray(ordersRes) ? ordersRes : []);
      setInquiries(Array.isArray(inqRes) ? inqRes : []);
      setArtworkRequests(Array.isArray(artRes) ? artRes : []);
    } catch (err) {
      if (err.status === 401) {
        clearAdminSession();
        onSessionExpired();
        return;
      }
      showToast(err.message || 'Failed to load admin database data.', true);
    } finally {
      setLoading(false);
    }
  }, [onSessionExpired, showToast]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const handleRefreshAndSync = async (scope) => {
    const storefrontKey = scope ? STOREFRONT_RESOURCE_KEYS[scope] : null;
    if (storefrontKey) {
      try {
        const updatedItems = await Api.getAdminStorefrontResource(scope);
        setStorefront((prev) => ({ ...prev, [storefrontKey]: updatedItems }));
      } catch (err) {
        if (err.status === 401) {
          clearAdminSession();
          onSessionExpired();
          return;
        }
        await loadAllAdminData();
      }
      if (onStorefrontRefresh) await onStorefrontRefresh(scope);
      notifyStorefrontSectionUpdated(scope);
      return;
    }

    await loadAllAdminData();
    if (onStorefrontRefresh) await onStorefrontRefresh(scope);
    if (scope) {
      notifyStorefrontSectionUpdated(scope);
    }
  };

  const handleLogout = () => {
    clearAdminSession();
    onSessionExpired();
  };

  return (
    <AdminLayout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      adminUser={adminUser}
      health={health}
      onLogout={handleLogout}
      onOpenStorefront={onOpenStorefront}
      newInquiriesCount={stats?.newInquiries || 0}
    >
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl border shadow-2xl flex items-center gap-2.5 animate-fadeIn ${
            toast.isError
              ? 'bg-primary-black border-athletic-red text-red-200'
              : 'bg-primary-black border-green-500/50 text-green-300'
          }`}
        >
          <span className="material-symbols-outlined text-lg">
            {toast.isError ? 'error' : 'check_circle'}
          </span>
          <span className="font-label text-xs uppercase tracking-wider">{toast.msg}</span>
        </div>
      )}

      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3 text-on-surface-dark-variant">
          <div className="w-10 h-10 rounded-full border-2 border-athletic-red border-t-transparent animate-spin"></div>
          <p className="font-mono text-xs uppercase tracking-widest">Loading Admin Dashboard...</p>
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <AdminOverviewTab
              stats={stats}
              health={health}
              inquiries={inquiries}
              orders={orders}
              products={products}
              onSelectTab={setActiveTab}
            />
          )}
          {activeTab === 'categories' && (
            <AdminCategoriesTab categories={categories} onRefresh={handleRefreshAndSync} showToast={showToast} />
          )}
          {activeTab === 'products' && (
            <AdminProductsTab products={products} categories={categories} onRefresh={handleRefreshAndSync} showToast={showToast} />
          )}
          {activeTab === 'runway' && (
            <AdminRunwayTab
              runwayKits={storefront.runway_kits || []}
              categories={categories}
              onRefresh={handleRefreshAndSync}
              showToast={showToast}
            />
          )}
          {activeTab === 'showcase' && (
            <AdminShowcaseTab storefront={storefront} onRefresh={handleRefreshAndSync} showToast={showToast} />
          )}
          {activeTab === 'orders' && (
            <AdminOrdersTab orders={orders} onRefresh={handleRefreshAndSync} showToast={showToast} />
          )}
          {activeTab === 'inquiries' && (
            <AdminInquiriesTab
              inquiries={inquiries}
              artworkRequests={artworkRequests}
              onRefresh={handleRefreshAndSync}
              showToast={showToast}
            />
          )}
          {activeTab === 'settings' && (
            <AdminSettingsTab settings={storefront.settings || {}} onRefresh={handleRefreshAndSync} showToast={showToast} />
          )}
        </>
      )}
    </AdminLayout>
  );
}
