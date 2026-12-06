import React from 'react';

export default function AdminOverviewTab({
  stats,
  health,
  inquiries = [],
  orders = [],
  products = [],
  onSelectTab
}) {
  const kpis = [
    { label: 'Active Products', value: stats?.totalProducts ?? 0, icon: 'checkroom', sub: 'Neon catalogue items', tab: 'products' },
    { label: 'Sport Categories', value: stats?.activeCategories ?? 0, icon: 'category', sub: `${stats?.activeSubcategories ?? 0} subcategories`, tab: 'categories' },
    { label: 'Team Orders', value: stats?.totalOrders ?? 0, icon: 'local_shipping', sub: 'Active & archived shipments', tab: 'orders' },
    { label: 'Leads & 3D Quotes', value: (stats?.totalInquiries ?? 0) + (stats?.totalArtworkRequests ?? 0), icon: 'forum', sub: `${stats?.newInquiries ?? 0} unread inquiries`, tab: 'inquiries' }
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-label text-label-sm uppercase tracking-widest text-athletic-red">NEON LIVE TELEMETRY</p>
          <h1 className="font-display text-display-lg-mobile md:text-headline-lg uppercase text-on-surface-dark mt-1">
            DASHBOARD OVERVIEW
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectTab('categories')}
            className="px-4 py-2.5 rounded-full bg-surface-dark-elevated border border-outline-dark hover:border-athletic-red font-label text-xs uppercase"
          >
            + Category / Subcategory
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('products')}
            className="px-5 py-2.5 rounded-full bg-primary hover:bg-dark-red text-on-primary font-label text-xs uppercase shadow-lg"
          >
            + Add Product
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('runway')}
            className="px-4 py-2.5 rounded-full bg-surface-dark-elevated border border-outline-dark hover:border-athletic-red font-label text-xs uppercase"
          >
            + Runway Athlete
          </button>
        </div>
      </div>

      {/* Database Status Card */}
      <div className="rounded-2xl bg-surface-dark-container border border-outline-dark p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`w-3 h-3 rounded-full shrink-0 ${
              health?.database_connected ? 'bg-green-400 animate-pulse' : 'bg-athletic-red'
            }`}
          ></span>
          <div>
            <p className="font-title text-sm text-on-surface-dark">
              {health?.database_connected
                ? `Connected directly to ${health.provider}`
                : 'Neon PostgreSQL connection error'}
            </p>
            <p className="text-xs text-on-surface-dark-variant">
              {health?.database_connected
                ? 'Zero hardcoded fallback data — all storefront sections read directly from PostgreSQL.'
                : health?.last_error || 'Verify DATABASE_URL configuration.'}
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-surface-dark-elevated border border-outline-dark font-mono text-xs text-on-surface-dark">
          {health?.database_connected ? 'LIVE SYNC' : 'OFFLINE'}
        </span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={() => onSelectTab(k.tab)}
            className="text-left rounded-2xl bg-surface-dark-container border border-outline-dark hover:border-athletic-red p-5 flex items-start justify-between gap-4 transition-all group"
          >
            <div>
              <p className="font-label text-label-sm uppercase tracking-wider text-on-surface-dark-variant">{k.label}</p>
              <p className="font-mono text-3xl font-bold text-on-surface-dark mt-2 tabular-nums">{k.value}</p>
              <p className="text-xs text-on-surface-dark-variant mt-1">{k.sub}</p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-surface-dark-elevated border border-outline-dark group-hover:border-athletic-red flex items-center justify-center text-athletic-red shrink-0">
              <span className="material-symbols-outlined">{k.icon}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Recent Inquiries & Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-surface-dark-container border border-outline-dark p-5">
          <div className="flex items-center justify-between border-b border-outline-dark pb-3 mb-4">
            <h2 className="font-headline text-headline-sm uppercase">Recent Team Inquiries</h2>
            <button
              type="button"
              onClick={() => onSelectTab('inquiries')}
              className="text-xs font-label uppercase text-athletic-red hover:underline"
            >
              View All
            </button>
          </div>
          {inquiries.length === 0 ? (
            <p className="text-sm text-on-surface-dark-variant py-6 text-center">No customer inquiries yet.</p>
          ) : (
            <div className="space-y-3">
              {inquiries.slice(0, 5).map((inq) => (
                <div
                  key={inq.id}
                  className="p-3.5 rounded-xl bg-surface-dark border border-outline-dark flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-title text-sm text-on-surface-dark truncate">
                      {inq.name} <span className="text-xs font-mono text-on-surface-dark-variant">({inq.email})</span>
                    </p>
                    <p className="text-xs text-on-surface-dark-variant truncate">{inq.subject || inq.message}</p>
                  </div>
                  <span
                    className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-label uppercase ${
                      inq.status === 'new'
                        ? 'bg-athletic-red/20 text-athletic-red border border-athletic-red/40'
                        : 'bg-green-500/15 text-green-400 border border-green-500/30'
                    }`}
                  >
                    {inq.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-surface-dark-container border border-outline-dark p-5">
          <div className="flex items-center justify-between border-b border-outline-dark pb-3 mb-4">
            <h2 className="font-headline text-headline-sm uppercase">Recent Orders &amp; Catalog</h2>
            <button
              type="button"
              onClick={() => onSelectTab('orders')}
              className="text-xs font-label uppercase text-athletic-red hover:underline"
            >
              Orders
            </button>
          </div>
          <div className="space-y-3">
            {orders.slice(0, 3).map((o) => (
              <div
                key={o.id}
                className="p-3 rounded-xl bg-surface-dark border border-outline-dark flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-mono text-xs text-athletic-red font-bold">{o.order_number}</p>
                  <p className="text-sm font-title text-on-surface-dark truncate">{o.customer_name}</p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-surface-dark-elevated border border-outline-dark">
                  {o.status}
                </span>
              </div>
            ))}
            {products.slice(0, 2).map((p) => (
              <div
                key={p.id}
                className="p-3 rounded-xl bg-surface-dark border border-outline-dark flex items-center gap-3"
              >
                {p.image && <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-primary-black" />}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-title text-on-surface-dark truncate">{p.name}</p>
                  <p className="text-xs text-on-surface-dark-variant truncate">
                    {p.category} {p.subcategory ? `· ${p.subcategory}` : ''}
                  </p>
                </div>
                <span className="font-mono text-[11px] uppercase text-athletic-red">{p.badge || p.sku}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
