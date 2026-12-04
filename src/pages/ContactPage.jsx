import React, { useState } from 'react';

export default function ContactPage({ onNavigate, edition = 'standard' }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    sport: '7v7 Football',
    qty: 20,
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="flex-1 bg-surface-container-low min-h-screen pb-16">
      {/* HEADER BANNER */}
      <section className="bg-surface-dark text-on-surface-dark border-b border-outline-dark py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <p className="font-label text-label-md uppercase tracking-widest text-primary-container mb-2">
            TEAM &amp; FACTORY SUPPORT
          </p>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-on-surface-dark">
            CONTACT SNOWTOP SPORTS
          </h1>
          <p className="font-body text-body-lg text-on-surface-dark-variant mt-2 max-w-2xl leading-relaxed">
            Need custom team pricing, artwork help, or rush tournament production? Reach our specialists directly.
          </p>
        </div>
      </section>

      {/* TWO-COLUMN CONTACT WORKSPACE */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Contact Form */}
        <div className={`lg:col-span-7 bg-surface border border-outline ${
          edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
        } p-6 md:p-8 shadow-sm`}>
          <h2 className="font-headline text-headline-md uppercase text-on-surface mb-2">
            Send a Team Inquiry
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mb-6">
            We respond to all team quotes and artwork questions within one business day.
          </p>

          {submitted ? (
            <div className="p-6 rounded-2xl bg-green-500/10 border border-green-500/30 text-green-700 animate-fadeIn flex flex-col items-center text-center gap-3">
              <span className="material-symbols-outlined text-5xl">mark_email_read</span>
              <h3 className="font-headline text-headline-sm uppercase font-bold">Inquiry Transmitted Successfully!</h3>
              <p className="font-body text-sm max-w-md">
                Thank you, <strong>{formData.name}</strong>. A dedicated factory production specialist has received your request for {formData.qty} {formData.sport} kits and will email your quote within a few hours.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-2 px-6 py-2 rounded-full bg-athletic-red text-pure-white font-label text-xs uppercase"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Full Name</span>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Coach / Coordinator Name"
                    className="rounded-xl border border-outline px-3.5 py-2.5 text-body-md focus:border-athletic-red focus:outline-none bg-surface-container-low"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Email Address</span>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="coach@teamclub.com"
                    className="rounded-xl border border-outline px-3.5 py-2.5 text-body-md focus:border-athletic-red focus:outline-none bg-surface-container-low"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Sport / Category</span>
                  <select
                    value={formData.sport}
                    onChange={(e) => setFormData({ ...formData, sport: e.target.value })}
                    className="rounded-xl border border-outline px-3.5 py-2.5 text-body-md focus:border-athletic-red focus:outline-none bg-surface-container-low cursor-pointer"
                  >
                    <option>7v7 Football</option>
                    <option>Basketball</option>
                    <option>Soccer</option>
                    <option>Baseball</option>
                    <option>Compression &amp; Performance Gear</option>
                    <option>Track &amp; Field</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Estimated Quantity</span>
                  <input
                    type="number"
                    min="10"
                    value={formData.qty}
                    onChange={(e) => setFormData({ ...formData, qty: parseInt(e.target.value) || 10 })}
                    className="rounded-xl border border-outline px-3.5 py-2.5 text-body-md font-mono focus:border-athletic-red focus:outline-none bg-surface-container-low"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Message / Artwork Notes</span>
                <textarea
                  rows="5"
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Detail your colors, tournament dates, size breakdown, or questions for our factory engineers..."
                  className="rounded-xl border border-outline px-3.5 py-2.5 text-body-md focus:border-athletic-red focus:outline-none bg-surface-container-low"
                ></textarea>
              </label>

              <button
                type="submit"
                className="mt-2 py-3.5 px-6 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:bg-dark-red transition-all shadow-md text-center"
              >
                Send Team Inquiry
              </button>
            </form>
          )}
        </div>

        {/* Right: Direct Contacts */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className={`bg-surface-dark text-on-surface-dark border border-outline-dark ${
            edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
          } p-6 flex flex-col gap-4 shadow-md`}>
            <span className="font-label text-label-sm uppercase tracking-widest text-primary-container">FASTEST RESPONSE</span>
            <h3 className="font-headline text-headline-sm uppercase text-on-surface-dark">WhatsApp Team Desk</h3>
            <p className="font-body text-body-md text-on-surface-dark-variant">
              Chat directly with our factory team for quick quotes, roster checks, and 3D proof updates.
            </p>
            <a
              href="https://wa.me/923040999605"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-whatsapp-green text-on-whatsapp font-label text-label-lg uppercase hover:opacity-95 shadow-md font-bold transition-all hover:scale-[1.02]"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">chat</span>
              <span>WhatsApp +92 304 0999605</span>
            </a>
          </div>

          <div className={`bg-surface border border-outline ${
            edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
          } p-6 flex flex-col gap-5 shadow-sm`}>
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary text-title-lg mt-0.5" aria-hidden="true">mail</span>
              <div>
                <h3 className="font-title text-title-md text-on-surface">Email Support</h3>
                <p className="font-body text-body-md text-on-surface-variant font-mono">orders@snowtopsports.com</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 border-t border-outline pt-4">
              <span className="material-symbols-outlined text-primary text-title-lg mt-0.5" aria-hidden="true">schedule</span>
              <div>
                <h3 className="font-title text-title-md text-on-surface">Business Hours</h3>
                <p className="font-body text-body-md text-on-surface-variant">Monday – Saturday · 9:00 AM – 7:00 PM</p>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-outline pt-4">
              <span className="material-symbols-outlined text-primary text-title-lg mt-0.5" aria-hidden="true">public</span>
              <div>
                <h3 className="font-title text-title-md text-on-surface">International Shipping</h3>
                <p className="font-body text-body-md text-on-surface-variant">Direct air courier dispatch to USA, UK, Canada, Europe &amp; Australia.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
