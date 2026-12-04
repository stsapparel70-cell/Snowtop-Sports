import React, { useState } from 'react';
import { FAQS } from '../data/mockData';

export default function FaqsPage({ onNavigate, edition = 'standard' }) {
  const [selectedCat, setSelectedCat] = useState('all');
  const [expandedIndices, setExpandedIndices] = useState([0]); // First one open by default

  const categories = [
    { id: 'all', label: 'All Questions' },
    { id: 'ordering', label: 'Ordering & MOQ' },
    { id: 'artwork', label: '3D Proofs & Artwork' },
    { id: 'shipping', label: 'Production & Shipping' }
  ];

  const filteredFaqs = selectedCat === 'all' 
    ? FAQS 
    : FAQS.filter(f => f.cat === selectedCat);

  const toggleAccordion = (idx) => {
    if (expandedIndices.includes(idx)) {
      setExpandedIndices(expandedIndices.filter(i => i !== idx));
    } else {
      setExpandedIndices([...expandedIndices, idx]);
    }
  };

  return (
    <div className="flex-1 bg-surface-container-low min-h-screen pb-16">
      {/* HEADER BANNER */}
      <section className="bg-surface-dark text-on-surface-dark border-b border-outline-dark py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <p className="font-label text-label-md uppercase tracking-widest text-primary-container mb-2">
            TEAM ORDER GUIDE
          </p>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-on-surface-dark">
            FREQUENTLY ASKED QUESTIONS
          </h1>
          <p className="font-body text-body-lg text-on-surface-dark-variant mt-2 max-w-2xl leading-relaxed">
            Everything coaches and team managers need to know about MOQs, 3D proofs, sublimation quality, and international shipping.
          </p>
        </div>
      </section>

      {/* FAQ FILTER TABS & ACCORDION */}
      <section className="max-w-4xl mx-auto px-4 md:px-6 py-12 flex flex-col gap-6">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCat(c.id)}
              className={`px-4 py-2 rounded-full font-label text-label-md uppercase transition-all duration-state-change ${
                selectedCat === c.id
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface border border-outline text-on-surface hover:border-athletic-red'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Accordion List */}
        <div className="flex flex-col gap-3">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = expandedIndices.includes(idx);
            return (
              <div
                key={idx}
                className={`bg-surface border ${
                  isOpen ? 'border-athletic-red shadow-sm' : 'border-outline'
                } ${
                  edition === 'rounded-red' ? 'rounded-2xl' : 'rounded-xl'
                } overflow-hidden transition-all duration-state-change`}
              >
                <button
                  type="button"
                  onClick={() => toggleAccordion(idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-title text-title-md text-on-surface hover:text-athletic-red transition-colors"
                >
                  <span className="font-bold">{faq.q}</span>
                  <span className={`material-symbols-outlined text-athletic-red transition-transform duration-state-change ${
                    isOpen ? 'rotate-180' : ''
                  }`}>
                    expand_more
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-sm font-body text-on-surface-variant border-t border-outline/40 leading-relaxed animate-fadeIn">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Support Card */}
        <div className={`mt-4 bg-surface-dark text-on-surface-dark border border-outline-dark ${
          edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
        } p-6 md:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-md`}>
          <div>
            <h2 className="font-headline text-headline-sm uppercase text-on-surface-dark">
              Still have a roster question?
            </h2>
            <p className="font-body text-body-md text-on-surface-dark-variant mt-1">
              Message our team specialists on WhatsApp or start a custom quote.
            </p>
          </div>
          <a
            href="https://wa.me/923040999605"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-whatsapp-green text-on-whatsapp font-label text-label-lg uppercase hover:opacity-95 shadow-md font-bold transition-transform hover:scale-105"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">chat</span>
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </section>
    </div>
  );
}
