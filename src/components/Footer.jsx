import React, { useState } from 'react';

export default function Footer({ onNavigate, categories = [], settings = {} }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const waDigits = String(settings.whatsapp || settings.phone || '').replace(/[^\d]/g, '');
  const waHref = waDigits ? `https://wa.me/${waDigits}` : '#';

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <footer id="footer-contact" className="bg-primary-black text-on-surface-dark border-t border-outline-dark pt-8 sm:pt-14 pb-6 sm:pb-8 relative">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 pb-8 lg:pb-12">
        {/* Brand & Newsletter Column */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/snowtop-logo-white.png"
              alt={settings.site_name || 'Snowtop Sports'}
              className="h-12 w-auto object-contain shrink-0"
            />
            <span className="font-display text-headline-sm uppercase tracking-wider text-on-surface-dark">
              SNOWTOP <span className="text-athletic-red">SPORTS</span>
            </span>
          </div>

          <p className="font-body text-body-md text-on-surface-dark-variant max-w-sm">
            {settings.about_text || ''}
          </p>

          <form onSubmit={handleNewsletter} className="mt-2 flex items-center gap-2 max-w-sm">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email for kit drops"
              aria-label="Email address for newsletter"
              className="flex-1 px-3.5 py-2.5 rounded-2xl bg-surface-dark-elevated border border-outline-dark text-body-md text-on-surface-dark placeholder:text-on-surface-dark-variant focus:border-athletic-red focus:outline-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl bg-primary text-on-primary font-label text-label-lg uppercase hover:bg-dark-red transition-colors duration-state-change whitespace-nowrap"
            >
              JOIN
            </button>
          </form>

          {subscribed && (
            <p className="font-body text-body-sm text-athletic-red animate-fadeIn">
              Subscribed! Check your inbox for seasonal teamwear drops.
            </p>
          )}
        </div>

        {/* Navigation & Shop Categories Inline on Mobile */}
        <div className="grid grid-cols-2 gap-6 lg:contents">
          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-label text-label-sm sm:text-label-md uppercase tracking-widest text-on-surface-dark mb-2.5 sm:mb-4">Navigation</h3>
            <ul className="flex flex-col gap-1.5 sm:gap-2.5 font-body text-body-sm sm:text-body-md text-on-surface-dark-variant">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-athletic-red transition-colors text-left">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('catalog')} className="hover:text-athletic-red transition-colors text-left">
                  Catalogue
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('customizer')} className="hover:text-athletic-red transition-colors text-left">
                  Customizer
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-athletic-red transition-colors text-left">
                  About Us
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="hover:text-athletic-red transition-colors text-left">
                  Contact
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('faqs')} className="hover:text-athletic-red transition-colors text-left">
                  FAQs
                </button>
              </li>
            </ul>
          </div>

          {/* Shop Categories */}
          <div className="lg:col-span-2">
            <h3 className="font-label text-label-sm sm:text-label-md uppercase tracking-widest text-on-surface-dark mb-2.5 sm:mb-4">Shop Categories</h3>
            <ul className="flex flex-col gap-1.5 sm:gap-2.5 font-body text-body-sm sm:text-body-md text-on-surface-dark-variant">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id || cat.name}>
                  <button
                    onClick={() => onNavigate('catalog', { category: cat.name })}
                    className="hover:text-athletic-red transition-colors text-left"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact & Factory Information */}
        <div className="lg:col-span-4 grid grid-cols-2 gap-4 sm:gap-6">
          <div className="min-w-0">
            <h3 className="font-label text-label-sm sm:text-label-md uppercase tracking-widest text-on-surface-dark mb-2.5 sm:mb-4">Contact</h3>
            <ul className="flex flex-col gap-1.5 sm:gap-2.5 font-body text-body-sm sm:text-body-md text-on-surface-dark-variant">
              {settings.whatsapp && (
                <li>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 sm:gap-1.5 text-whatsapp-green hover:underline font-mono text-xs sm:text-body-sm tabular-nums"
                  >
                    <span className="material-symbols-outlined text-sm sm:text-title-md" aria-hidden="true">chat</span>
                    <span>{settings.whatsapp}</span>
                  </a>
                </li>
              )}
              {settings.email && <li className="break-all">{settings.email}</li>}
              {settings.working_hours_weekday && <li>{settings.working_hours_weekday}</li>}
              <li>
                <button onClick={() => onNavigate('contact')} className="text-athletic-red hover:underline text-left">
                  Team Quote Form
                </button>
              </li>
            </ul>
          </div>

          <div className="min-w-0">
            <h3 className="font-label text-label-sm sm:text-label-md uppercase tracking-widest text-on-surface-dark mb-2.5 sm:mb-4">Factory Info</h3>
            <ul className="flex flex-col gap-1.5 sm:gap-2.5 font-body text-body-sm sm:text-body-md text-on-surface-dark-variant">
              <li>{settings.factory_badge || 'Factory Direct'}</li>
              <li>{settings.address || 'Custom Teamwear'}</li>
              <li>{settings.turnaround_badge ? `${settings.turnaround_badge} Production` : 'Custom Turnaround'}</li>
              <li>{settings.dispatch_info || 'International Orders'}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-outline-dark py-5 px-4 md:px-6 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-body-sm text-on-surface-dark-variant">
        <p>{settings.copyright_text || `© ${new Date().getFullYear()} ${settings.site_name || 'Snowtop Sports'}.`}</p>
        <p className="font-label text-label-sm uppercase tracking-wider text-athletic-red">CUSTOM SUBLIMATED TEAMWEAR</p>
      </div>

      {/* Floating WhatsApp Action Pill */}
      {waDigits && (
        <a
          href={`${waHref}?text=${encodeURIComponent(`Hello ${settings.site_name || 'Snowtop Sports'} Team! I would like to inquire about a custom teamwear order.`)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Direct WhatsApp Factory Chat"
          className="fixed bottom-3.5 right-3.5 sm:bottom-5 sm:right-5 z-40 inline-flex items-center gap-2 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-full bg-[#25D366] text-black font-label text-xs uppercase font-bold tracking-wider shadow-2xl hover:scale-105 transition-all opacity-90 hover:opacity-100"
        >
          <span className="material-symbols-outlined text-lg">chat</span>
          <span className="hidden md:inline">Chat on WhatsApp</span>
        </a>
      )}
    </footer>
  );
}
