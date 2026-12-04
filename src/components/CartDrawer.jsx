import React from 'react';
import { IMAGES } from '../data/mockData';

export default function CartDrawer({ isOpen, onClose, onNavigateToCheckout }) {
  if (!isOpen) return null;

  const mockCartItems = [
    {
      id: 1,
      title: "Apex Pro 7v7 Sublimated Jersey",
      sport: "7v7 Football",
      colorway: "Athletic Red / Carbon Black",
      qty: 15,
      unitPrice: 38.00,
      image: IMAGES.heroFootball
    },
    {
      id: 2,
      title: "Velocity Compression Arm Sleeves (Pair)",
      sport: "Accessories",
      colorway: "Solid Stealth Black",
      qty: 15,
      unitPrice: 12.00,
      image: IMAGES.heroCompression
    }
  ];

  const subtotal = mockCartItems.reduce((acc, item) => acc + (item.qty * item.unitPrice), 0);
  const factoryDiscount = subtotal * 0.10; // 10% team tier discount
  const finalTotal = subtotal - factoryDiscount;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-primary-black/80 backdrop-blur-sm flex justify-end animate-fadeIn">
      <div className="w-full max-w-md bg-surface-dark border-l border-outline-dark h-full flex flex-col p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-dark pb-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-athletic-red text-2xl">shopping_bag</span>
            <h2 className="font-headline text-headline-sm uppercase text-on-surface-dark">
              Team Order Cart ({mockCartItems.length})
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-outline-dark text-on-surface-dark flex items-center justify-center hover:border-athletic-red hover:text-athletic-red transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Free 3D Proof Banner */}
        <div className="my-4 p-3 rounded-2xl bg-surface-dark-elevated border border-athletic-red/30 flex items-center gap-3">
          <span className="material-symbols-outlined text-athletic-red text-2xl shrink-0">view_in_ar</span>
          <p className="text-xs font-body text-on-surface-dark-variant">
            <strong className="text-on-surface-dark font-label uppercase">Free 3D Digital Proof Included:</strong> Your dedicated factory coordinator will review vector artwork before printing.
          </p>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {mockCartItems.map((item) => (
            <div key={item.id} className="p-3.5 rounded-2xl bg-surface-dark-elevated border border-outline-dark flex gap-3.5 items-center">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-primary-black border border-outline-dark shrink-0">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-label uppercase tracking-widest text-athletic-red">{item.sport}</p>
                <h4 className="font-title text-title-sm text-on-surface-dark truncate">{item.title}</h4>
                <p className="text-xs text-on-surface-dark-variant">{item.colorway}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs font-mono text-on-surface-dark">Qty: {item.qty} units</span>
                  <span className="font-mono text-sm text-athletic-red font-bold">${(item.qty * item.unitPrice).toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pricing Summary */}
        <div className="border-t border-outline-dark pt-4 space-y-2 mt-4 text-sm font-body">
          <div className="flex justify-between text-on-surface-dark-variant">
            <span>Roster Subtotal</span>
            <span className="font-mono">${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-athletic-red">
            <span>Factory Team Discount (10%)</span>
            <span className="font-mono">-${factoryDiscount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-on-surface-dark-variant">
            <span>3D Artwork Proofing</span>
            <span className="font-mono text-green-500 font-bold">FREE</span>
          </div>
          <div className="flex justify-between text-on-surface-dark-variant">
            <span>Production Turnaround</span>
            <span className="font-mono text-on-surface-dark">7–10 Days</span>
          </div>
          <div className="flex justify-between text-base font-bold text-on-surface-dark pt-2 border-t border-outline-dark">
            <span className="font-headline uppercase">Estimated Total</span>
            <span className="font-mono text-athletic-red text-lg">${finalTotal.toFixed(2)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 flex flex-col gap-2">
          <button
            onClick={() => {
              onClose();
              onNavigateToCheckout();
            }}
            className="w-full py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:bg-dark-red transition-all shadow-lg text-center"
          >
            Submit for Free 3D Proof &amp; Quote
          </button>
          <a
            href="https://wa.me/923040999605?text=Hello%20Snowtop%20Sports!%20I%20have%20an%20order%20ready%20for%2015%20Apex%20Pro%20jerseys%20and%20sleeves."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 rounded-full border border-whatsapp-green text-whatsapp-green font-label text-label-md uppercase tracking-wider hover:bg-whatsapp-green hover:text-black transition-all text-center flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">chat</span>
            Fast Order via WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
