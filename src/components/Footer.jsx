import React, { useState } from 'react';

export default function Footer({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <footer id="footer-contact" className="bg-primary-black text-on-surface-dark border-t border-outline-dark pt-14 pb-8 relative">
      <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12">
        {/* Brand & Newsletter Column */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <svg className="w-8 h-8 text-athletic-red shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <path d="M4 26L14 8L20 18L24 12L32 26H4Z" fill="currentColor"></path>
              <path d="M10 26L15 17L19 23L23 18L27 26H10Z" fill="#FFFFFF"></path>
            </svg>
            <span className="font-display text-headline-sm uppercase tracking-wider text-on-surface-dark">
              SNOWTOP <span className="text-athletic-red">SPORTS</span>
            </span>
          </div>

          <p className="font-body text-body-md text-on-surface-dark-variant max-w-sm">
            Custom sportswear manufacturer specializing in sublimated teamwear, 7v7 football uniforms, compression apparel, and complete team kits.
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

        {/* Navigation */}
        <div className="lg:col-span-2">
          <h3 className="font-label text-label-md uppercase tracking-widest text-on-surface-dark mb-4">Navigation</h3>
          <ul className="flex flex-col gap-2.5 font-body text-body-md text-on-surface-dark-variant">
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
          <h3 className="font-label text-label-md uppercase tracking-widest text-on-surface-dark mb-4">Shop Categories</h3>
          <ul className="flex flex-col gap-2.5 font-body text-body-md text-on-surface-dark-variant">
            <li>
              <button onClick={() => onNavigate('catalog', '7v7 Football')} className="hover:text-athletic-red transition-colors text-left">
                7v7 Football
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('catalog', 'Basketball')} className="hover:text-athletic-red transition-colors text-left">
                Basketball
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('catalog', 'Soccer')} className="hover:text-athletic-red transition-colors text-left">
                Soccer
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('catalog', 'Baseball & Softball')} className="hover:text-athletic-red transition-colors text-left">
                Baseball
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('catalog', 'Compression Gear')} className="hover:text-athletic-red transition-colors text-left">
                Compression Gear
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('catalog', 'Track & Field')} className="hover:text-athletic-red transition-colors text-left">
                Track &amp; Field
              </button>
            </li>
          </ul>
        </div>

        {/* Contact & Factory Information */}
        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <h3 className="font-label text-label-md uppercase tracking-widest text-on-surface-dark mb-4">Contact</h3>
            <ul className="flex flex-col gap-2.5 font-body text-body-md text-on-surface-dark-variant">
              <li>
                <a 
                  href="https://wa.me/923040999605" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center gap-1.5 text-whatsapp-green hover:underline font-mono text-body-sm tabular-nums"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">chat</span>
                  <span>+92 304 0999605</span>
                </a>
              </li>
              <li className="break-all">orders@snowtopsports.com</li>
              <li>Mon–Sat · 9:00 AM – 7:00 PM</li>
              <li>
                <button onClick={() => onNavigate('contact')} className="text-athletic-red hover:underline text-left">
                  Team Quote Form
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-label text-label-md uppercase tracking-widest text-on-surface-dark mb-4">Factory Info</h3>
            <ul className="flex flex-col gap-2.5 font-body text-body-md text-on-surface-dark-variant">
              <li>Factory Direct</li>
              <li>Custom Teamwear</li>
              <li>7–10 Day Production</li>
              <li>International Orders</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-outline-dark py-5 px-4 md:px-6 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-body-sm text-on-surface-dark-variant">
        <p>© 2026 Snowtop Sports. All rights reserved.</p>
        <p className="font-label text-label-sm uppercase tracking-wider text-athletic-red">CUSTOM SUBLIMATED TEAMWEAR</p>
      </div>

      {/* Floating WhatsApp Action Pill */}
      <a 
        href="https://wa.me/923040999605?text=Hello%20Snowtop%20Sports%20Team!%20I%20would%20like%20to%20inquire%20about%20a%20custom%20teamwear%20order." 
        target="_blank" 
        rel="noopener noreferrer"
        aria-label="Direct WhatsApp Factory Chat"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#25D366] text-black font-label text-xs uppercase font-bold tracking-wider shadow-2xl hover:scale-105 transition-all opacity-90 hover:opacity-100"
      >
        <span className="material-symbols-outlined text-lg">chat</span>
        <span className="hidden md:inline">Chat on WhatsApp</span>
      </a>
    </footer>
  );
}
