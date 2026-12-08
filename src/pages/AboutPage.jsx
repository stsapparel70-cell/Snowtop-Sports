import React from 'react';

export default function AboutPage({ onNavigate, heroCards = [], settings = {}, edition = 'standard' }) {
  const bannerImg = settings.about_banner_img || heroCards[0]?.front_img || '/images/stitch_factory_jersey.jpg';
  const stepImages = [
    settings.about_step1_img || heroCards[0]?.front_img || '/images/jersey_7v7_front.jpg',
    settings.about_step2_img || heroCards[1]?.front_img || '/images/stitch_factory_jersey.jpg',
    settings.about_step3_img || heroCards[2]?.back_img || '/images/jersey_compression_back.png',
    settings.about_step4_img || heroCards[3]?.front_img || '/images/jersey_7v7_back.jpg'
  ];

  const steps = [
    {
      step: 'STEP 01',
      title: 'Free 3D Uniform Proof',
      desc: 'Submit colors, team logos, and roster numbers to receive a production-accurate 3D mockup within 24 hours.',
      image: stepImages[0]
    },
    {
      step: 'STEP 02',
      title: 'HD Dye Sublimation',
      desc: 'High-temperature transfer fuses ink permanently into technical moisture-wicking fibers—zero cracking or peeling.',
      image: stepImages[1]
    },
    {
      step: 'STEP 03',
      title: 'Flatlock Construction',
      desc: 'Precision laser cutting and reinforced 4-needle 6-thread flatlock seams built for high-contact tournament play.',
      image: stepImages[2]
    },
    {
      step: 'STEP 04',
      title: 'QC & Global Dispatch',
      desc: 'Every player size and number is verified against your roster sheet before express international courier shipping.',
      image: stepImages[3]
    }
  ];

  return (
    <div className="flex-1 bg-surface">
      <section className="relative bg-surface-dark text-on-surface-dark border-b border-outline-dark overflow-hidden">
        <img
          src={bannerImg}
          alt={`${settings.site_name || 'Snowtop Sports'} custom athletic teamwear`}
          className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary-black via-surface-dark/95 to-surface-dark/70"></div>

        <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-24">
          <div className="max-w-3xl">
            <span className="inline-block px-3 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm uppercase tracking-widest mb-4">
              {settings.factory_badge || 'FACTORY DIRECT SPORTSWEAR'}
            </span>
            <h1 className="font-display text-display-xl-mobile md:text-display-xl uppercase text-on-surface-dark text-balance leading-none">
              MANUFACTURED FOR <span className="text-athletic-red">CHAMPIONS.</span>
            </h1>
            <p className="font-body text-body-lg text-on-surface-dark-variant mt-4 max-w-prose leading-relaxed">
              {settings.about_text || ''}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-surface-dark-container text-on-surface-dark border-b border-outline-dark py-10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="border-l-2 border-athletic-red pl-4">
            <p className="font-mono text-headline-md tabular-nums text-on-surface-dark">
              {settings.turnaround_badge || '7-10 DAYS'}
            </p>
            <p className="font-body text-body-sm text-on-surface-dark-variant">Average Production Turnaround</p>
          </div>
          <div className="border-l-2 border-athletic-red pl-4">
            <p className="font-mono text-headline-md tabular-nums text-on-surface-dark">
              {settings.min_order_badge || '10+ KITS'}
            </p>
            <p className="font-body text-body-sm text-on-surface-dark-variant">Minimum Team Order Quantity</p>
          </div>
          <div className="border-l-2 border-athletic-red pl-4">
            <p className="font-mono text-headline-md tabular-nums text-on-surface-dark">100% IN-HOUSE</p>
            <p className="font-body text-body-sm text-on-surface-dark-variant">Sublimation, Cut &amp; Flatlock Sew</p>
          </div>
          <div className="border-l-2 border-athletic-red pl-4">
            <p className="font-mono text-headline-md tabular-nums text-on-surface-dark">WORLDWIDE</p>
            <p className="font-body text-body-sm text-on-surface-dark-variant">
              {settings.worldwide_shipping || 'Tracked Express Team Delivery'}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-surface-container-low py-16 border-b border-outline">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="max-w-2xl mb-10">
            <p className="font-label text-label-md uppercase tracking-widest text-primary mb-1">HOW WE BUILD</p>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface">
              FROM 3D PROOF TO GAMEDAY
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, idx) => (
              <article
                key={idx}
                className={`bg-surface border border-outline ${
                  edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
                } overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow`}
              >
                <div className="relative w-full h-48 overflow-hidden bg-primary-black">
                  <img
                    src={s.image}
                    alt={s.title}
                    className="absolute inset-0 w-full h-full p-2 object-contain object-center hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex flex-col gap-2">
                  <span className="font-mono text-label-sm uppercase text-primary font-bold">{s.step}</span>
                  <h3 className="font-title text-title-lg text-on-surface">{s.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant leading-relaxed">{s.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-surface-dark text-on-surface-dark py-14 border-b border-outline-dark">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-headline text-headline-md uppercase text-on-surface-dark">Ready to Outfit Your Team?</h3>
            <p className="font-body text-body-md text-on-surface-dark-variant mt-1">
              Get factory-direct pricing with no sales rep markups.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('customizer')}
              className="px-6 py-3 rounded-full bg-primary text-on-primary font-label text-label-md uppercase hover:bg-dark-red transition-colors"
            >
              Start 3D Customizer
            </button>
            <button
              onClick={() => onNavigate('contact')}
              className="px-6 py-3 rounded-full border border-outline-dark text-on-surface-dark font-label text-label-md uppercase hover:border-athletic-red hover:text-athletic-red transition-colors"
            >
              Contact Factory Rep
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
