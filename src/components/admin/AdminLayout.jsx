import React, { useState } from 'react';

const NAV_TABS = [
  { id: 'overview', label: 'Dashboard', icon: 'dashboard' },
  { id: 'categories', label: 'Categories & Subs', icon: 'category' },
  { id: 'products', label: 'Products', icon: 'checkroom' },
  { id: 'runway', label: 'Athlete Runway', icon: 'accessibility_new' },
  { id: 'showcase', label: 'Home Showcase', icon: 'view_carousel' },
  { id: 'orders', label: 'Orders', icon: 'local_shipping' },
  { id: 'inquiries', label: 'Inquiries & Quotes', icon: 'forum' },
  { id: 'settings', label: 'Settings', icon: 'settings' }
];

export default function AdminLayout({
  activeTab,
  setActiveTab,
  adminUser,
  health,
  onLogout,
  onOpenStorefront,
  newInquiriesCount = 0,
  children
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-surface-dark text-on-surface-dark flex flex-col">
      <header className="sticky top-0 z-40 bg-primary-black/95 backdrop-blur-md border-b border-outline-dark">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-9 h-9 rounded-xl border border-outline-dark flex items-center justify-center text-on-surface-dark hover:border-athletic-red"
              aria-label="Toggle admin menu"
            >
              <span className="material-symbols-outlined text-lg">menu</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className="flex items-center gap-2.5 text-left"
            >
              <img
                src="/images/snowtop-logo-white.png"
                alt="Snowtop Sports"
                className="h-9 w-auto object-contain hidden sm:block"
              />
              <div className="flex items-center gap-2">
                <span className="font-display text-headline-sm uppercase tracking-wider text-on-surface-dark">
                  SNOWTOP <span className="text-athletic-red">SPORTS</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-athletic-red/20 border border-athletic-red/50 text-athletic-red font-mono text-[10px] uppercase tracking-widest font-bold">
                  ADMIN
                </span>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {health && (
              <span
                className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-mono ${
                  health.database_connected
                    ? 'bg-success/10 border-success/40 text-green-400'
                    : 'bg-error/10 border-error/40 text-red-400'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    health.database_connected ? 'bg-green-400 animate-pulse' : 'bg-red-400'
                  }`}
                ></span>
                <span>{health.database_connected ? health.provider : 'DB Disconnected'}</span>
              </span>
            )}

            <button
              type="button"
              onClick={onOpenStorefront}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-dark-elevated border border-outline-dark hover:border-athletic-red text-xs font-label uppercase text-on-surface-dark transition-colors"
            >
              <span className="material-symbols-outlined text-sm text-athletic-red">open_in_new</span>
              <span className="hidden sm:inline">Storefront</span>
            </button>

            <div className="flex items-center gap-2 pl-2 border-l border-outline-dark">
              <span className="hidden md:inline font-mono text-xs text-on-surface-dark-variant">
                {adminUser?.username || adminUser?.email || 'Admin'}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-athletic-red/15 border border-athletic-red/40 hover:bg-athletic-red text-on-surface-dark text-xs font-label uppercase transition-colors"
              >
                <span className="material-symbols-outlined text-sm">logout</span>
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Sub-Nav Tabs */}
        <div className="hidden lg:block border-t border-outline-dark/70 bg-surface-dark-container">
          <div className="max-w-7xl mx-auto px-4 md:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar py-2">
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-label text-xs uppercase tracking-wider whitespace-nowrap transition-all ${
                    active
                      ? 'bg-primary text-on-primary shadow-[0_6px_18px_rgba(229,9,20,0.35)]'
                      : 'text-on-surface-dark-variant hover:text-on-surface-dark hover:bg-surface-dark-elevated'
                  }`}
                >
                  <span className="material-symbols-outlined text-base">{tab.icon}</span>
                  <span>{tab.label}</span>
                  {tab.id === 'inquiries' && newInquiriesCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-pure-white text-primary-black font-mono text-[10px] font-bold">
                      {newInquiriesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-outline-dark bg-surface-dark-container p-3 grid grid-cols-2 gap-2">
            {NAV_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl font-label text-xs uppercase ${
                  activeTab === tab.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-dark-elevated text-on-surface-dark-variant border border-outline-dark'
                }`}
              >
                <span className="material-symbols-outlined text-base">{tab.icon}</span>
                <span className="truncate">{tab.label}</span>
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
