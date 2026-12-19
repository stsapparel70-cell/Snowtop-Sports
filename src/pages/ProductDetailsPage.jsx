import React, { useState, useEffect } from 'react';
import { Api } from '../lib/api';
import { buildMultiDivisionPayload } from '../lib/sizing';
import {
  applyPersonNameInput,
  applyPhoneInput,
  blockNonIntegerKeys,
  validateAddress,
  validateEmail,
  validatePersonName,
  validatePhone
} from '../lib/validation';
import {
  ORDER_WHATSAPP_LOCAL,
  buildOrderWhatsAppUrl,
  openWhatsAppUrl
} from '../lib/whatsapp';
import { PhoneIcon } from '../components/SocialContactIcons';
import SizeChartsGrid from '../components/SizeChartsGrid';
import SizeQuantitySelector from '../components/SizeQuantitySelector';

const FABRIC_OPTIONS = [
  { name: '4-Way Compression', spec: '260 GSM · Pro Fit', value: '4-Way Compression (260 GSM)' },
  { name: 'Air-Mesh Pro', spec: '210 GSM · Breathable', value: 'Air-Mesh Pro (210 GSM)' },
  { name: 'Wicking Interlock', spec: '230 GSM · Athletic', value: 'Wicking Interlock (230 GSM)' }
];

const DEFAULT_SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];

export default function ProductDetailsPage({
  onNavigate,
  product,
  onAddToCart,
  edition = 'standard'
}) {
  const activeProduct = product || null;
  const sizesList = Array.isArray(activeProduct?.sizes_available)
    ? activeProduct.sizes_available
    : DEFAULT_SIZES;
  const showSizes = activeProduct?.show_sizes !== false;
  const sizesKey = sizesList.join(',');

  const primarySrc = activeProduct?.image || '';
  const backSrc = activeProduct?.back_image || primarySrc;

  const galleryItems = [
    { src: primarySrc, caption: 'Sublimated Front Panel', alt: `${activeProduct?.name || 'Product'} front view`, mode: 'front' },
    { src: backSrc, caption: 'Back Roster & Numbering', alt: `${activeProduct?.name || 'Product'} back view`, mode: 'back' },
    { src: '/images/stitch_factory_jersey.jpg', caption: 'Flatlock Seam Construction', alt: 'Flatlock stitching detail', mode: 'detail' },
    { src: backSrc || primarySrc, caption: 'Interactive 3D Studio Preview', alt: '3D studio performance preview', mode: '3d' }
  ].filter((item) => Boolean(item.src));

  const [thumbIdx, setThumbIdx] = useState(0);
  const [viewMode, setViewMode] = useState('front');
  const [isZoomed, setIsZoomed] = useState(false);
  const [selectedFabric, setSelectedFabric] = useState(activeProduct?.fabric || FABRIC_OPTIONS[0].value);
  const [orderCategory, setOrderCategory] = useState('Men');
  const [quantitiesByCategory, setQuantitiesByCategory] = useState({
    Men: 0,
    Women: 0,
    Youth: 0
  });
  const [breakdownsByCategory, setBreakdownsByCategory] = useState({
    Men: {},
    Women: {},
    Youth: {}
  });
  const [orderQty, setOrderQty] = useState(10);
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [sizeChartTab, setSizeChartTab] = useState('adult');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [contactDetails, setContactDetails] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: ''
  });
  const [submittedOrder, setSubmittedOrder] = useState(null);

  const setFieldError = (field, message) => {
    setFieldErrors((prev) => {
      if (!message && !prev[field]) return prev;
      const next = { ...prev };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  };

  useEffect(() => {
    setThumbIdx(0);
    setViewMode('front');
    setIsZoomed(false);
    setSubmittedOrder(null);
    setSubmitError('');
    setFieldErrors({});
    setOrderCategory('Men');
    setQuantitiesByCategory({ Men: 0, Women: 0, Youth: 0 });
    setBreakdownsByCategory({ Men: {}, Women: {}, Youth: {} });
    setOrderQty(10);
    if (activeProduct?.fabric) setSelectedFabric(activeProduct.fabric);
  }, [activeProduct?.id, activeProduct?.name, activeProduct?.fabric, activeProduct?.show_sizes, sizesKey]);

  if (!activeProduct) {
    return (
      <div className="flex-1 bg-surface-container-low min-h-screen flex items-center justify-center p-8 text-center">
        <div className="max-w-md bg-surface border border-outline rounded-3xl p-8 flex flex-col items-center gap-4">
          <span className="material-symbols-outlined text-5xl text-athletic-red">inventory_2</span>
          <h2 className="font-headline text-headline-md uppercase text-on-surface">No Product Selected</h2>
          <p className="text-sm text-on-surface-variant">Browse the database catalogue to select a custom uniform.</p>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="px-6 py-3 rounded-full bg-primary text-on-primary font-label text-label-md uppercase"
          >
            Browse Catalogue
          </button>
        </div>
      </div>
    );
  }

  const activeMedia = galleryItems[thumbIdx] || galleryItems[0] || { src: '', alt: '', caption: '' };

  const handleSelectMode = (mode) => {
    setViewMode(mode);
    if (mode === 'front') setThumbIdx(0);
    if (mode === 'back' && galleryItems[1]) setThumbIdx(1);
    if (mode === '3d' && galleryItems[3]) setThumbIdx(3);
  };

  const handleConfirmSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const sizingPayload = showSizes
      ? buildMultiDivisionPayload(quantitiesByCategory, breakdownsByCategory)
      : null;

    if (showSizes) {
      if (sizingPayload.totalQty <= 0) {
        setSubmitError('Please enter a quantity (greater than 0) for Men, Women, or Youth.');
        return;
      }
      if (sizingPayload.unallocatedDivisions.length > 0) {
        const first = sizingPayload.unallocatedDivisions[0];
        setOrderCategory(first.category);
        setSubmitError(
          `Please allocate ${first.qty} ${first.category} pcs across sizes before confirming your order.`
        );
        return;
      }
      if (sizingPayload.mismatchedDivisions.length > 0) {
        const first = sizingPayload.mismatchedDivisions[0];
        setOrderCategory(first.category);
        setSubmitError(
          `Assigned ${first.category} sizes (${first.allocated} pcs) do not match ${first.category} Quantity (${first.qty} pcs).`
        );
        return;
      }
    } else if (!Number.isFinite(Number(orderQty)) || Number(orderQty) < 1 || Number(orderQty) > 100000) {
      setSubmitError('Order quantity must be between 1 and 100,000.');
      return;
    }

    const contactErrs = {
      fullName: validatePersonName(contactDetails.fullName, 'Full name'),
      phone: validatePhone(contactDetails.phone, { required: true, label: 'Phone number' }),
      email: validateEmail(contactDetails.email, { required: true, label: 'Email address' }),
      address: validateAddress(contactDetails.address)
    };
    const nextFieldErrors = {};
    for (const [k, v] of Object.entries(contactErrs)) {
      if (v) nextFieldErrors[k] = v;
    }
    setFieldErrors(nextFieldErrors);
    if (Object.keys(nextFieldErrors).length > 0) {
      setSubmitError(Object.values(nextFieldErrors)[0]);
      return;
    }

    const trimmedContact = {
      fullName: contactDetails.fullName.trim(),
      phone: contactDetails.phone.trim(),
      email: contactDetails.email.trim(),
      address: contactDetails.address.trim()
    };
    const finalQty = showSizes ? sizingPayload.totalQty : Math.floor(Number(orderQty));
    const finalOrderCategory = showSizes ? sizingPayload.orderCategory : '';
    const finalBreakdown = showSizes ? sizingPayload.sizeBreakdown : {};
    const sizeSummary = showSizes ? sizingPayload.sizeSummary : 'Custom / Standard';

    setSubmitting(true);
    try {
      const saved = await Api.createOrder({
        customer_name: trimmedContact.fullName,
        email: trimmedContact.email,
        phone: trimmedContact.phone,
        delivery_address: trimmedContact.address,
        sport: activeProduct.category,
        product_id: activeProduct.id,
        product_title: activeProduct.name,
        fabric: selectedFabric,
        order_category: finalOrderCategory,
        size_summary: sizeSummary,
        size_breakdown: finalBreakdown,
        items_count: finalQty,
        total: 0,
        notes: `${activeProduct.name} · ${sizeSummary} · ${selectedFabric}`
      });

      const orderSummary = {
        id: activeProduct.id,
        refCode: saved.order_number,
        title: activeProduct.name,
        sport: activeProduct.category,
        subcategory: activeProduct.subcategory,
        qty: finalQty,
        image: primarySrc,
        fabric: selectedFabric,
        orderCategory: finalOrderCategory,
        sizeBreakdown: finalBreakdown,
        size: sizeSummary,
        ...trimmedContact
      };
      const whatsappUrl = buildOrderWhatsAppUrl(orderSummary, ORDER_WHATSAPP_LOCAL);
      const confirmedPayload = { ...orderSummary, whatsappUrl };
      setSubmittedOrder(confirmedPayload);
      setFieldErrors({});
      if (onAddToCart) onAddToCart(orderSummary, false);
      openWhatsAppUrl(whatsappUrl);
    } catch (err) {
      setSubmitError(err.message || 'Could not submit order to server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const categoryBreadcrumb = [activeProduct.category, activeProduct.subcategory].filter(Boolean);

  return (
    <div className="flex-1 bg-surface text-on-surface">
      {/* BREADCRUMB BAR */}
      <div className="bg-surface-container-low border-b border-outline">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-label text-label-sm uppercase tracking-wider text-on-surface-variant"
          >
            <button type="button" onClick={() => onNavigate('home')} className="hover:text-on-surface transition-colors">
              Home
            </button>
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">chevron_right</span>
            <button
              type="button"
              onClick={() => onNavigate('catalog', { category: 'All Sports', subcategory: '', search: '' })}
              className="hover:text-on-surface transition-colors"
            >
              All Categories
            </button>
            {categoryBreadcrumb[0] && (
              <>
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">chevron_right</span>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', { category: categoryBreadcrumb[0], subcategory: '', search: '' })}
                  className="hover:text-on-surface transition-colors"
                >
                  {categoryBreadcrumb[0]}
                </button>
              </>
            )}
            {categoryBreadcrumb[1] && (
              <>
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">chevron_right</span>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('catalog', {
                      category: categoryBreadcrumb[0] || 'All Sports',
                      subcategory: categoryBreadcrumb[1],
                      search: ''
                    })
                  }
                  className="hover:text-on-surface transition-colors"
                >
                  {categoryBreadcrumb[1]}
                </button>
              </>
            )}
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">chevron_right</span>
            <span className="text-primary">{activeProduct.name}</span>
          </nav>
        </div>
      </div>

      {/* MAIN PRODUCT DETAIL SECTION */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT: PRODUCT GALLERY, FRONT/BACK VIEW, ZOOM & THUMBNAILS */}
          <div className="lg:col-span-6 flex flex-col gap-4 lg:sticky lg:top-24">
            <div
              className={`${
                edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-md'
              } overflow-hidden border border-outline-dark bg-primary-black flex flex-col`}
            >
              <div className="relative h-[420px] sm:h-[540px] lg:h-[600px] w-full overflow-hidden bg-primary-black group">
                <img
                  id="main-gallery-img"
                  src={activeMedia.src}
                  alt={activeMedia.alt}
                  style={{ transform: isZoomed ? 'scale(1.65)' : 'scale(1)' }}
                  className="absolute inset-0 w-full h-full p-3 sm:p-5 object-contain object-center transition-transform duration-carousel-rotate"
                />

                {/* Top Left Status Badge */}
                <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase tracking-wider">
                  {activeProduct.badge || 'Best Seller'}
                </span>

                {/* Top Right Zoom Toggle */}
                <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
                  <button
                    id="zoom-toggle-btn"
                    type="button"
                    onClick={() => setIsZoomed((z) => !z)}
                    aria-label="Toggle product zoom"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-dark-elevated/90 border border-outline-dark text-on-surface-dark font-label text-label-sm uppercase hover:border-athletic-red transition-colors"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {isZoomed ? 'zoom_out' : 'zoom_in'}
                    </span>
                    <span>{isZoomed ? 'Reset' : 'Zoom'}</span>
                  </button>
                </div>
              </div>

              {/* Bottom View Switcher (Docked Below Image So Zero Image Overlap) */}
              <div className="border-t border-outline-dark bg-surface-dark-container px-3 sm:px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center rounded-full bg-surface-dark-elevated border border-outline-dark p-1">
                  {[
                    { id: 'front', label: 'Front View' },
                    { id: 'back', label: 'Back View' },
                    { id: '3d', label: '3D Spin' }
                  ].map((modeBtn) => (
                    <button
                      key={modeBtn.id}
                      type="button"
                      onClick={() => handleSelectMode(modeBtn.id)}
                      className={`px-3.5 py-1.5 rounded-full font-label text-label-sm uppercase transition-colors ${
                        viewMode === modeBtn.id
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface-dark hover:text-primary-container'
                      }`}
                    >
                      {modeBtn.label}
                    </button>
                  ))}
                </div>
                <span className="hidden sm:inline-block font-body text-body-sm text-on-surface-dark-variant">
                  {activeMedia.caption}
                </span>
              </div>
            </div>

            {/* 4 Square Thumbnail Selectors */}
            <div className="grid grid-cols-4 gap-3">
              {galleryItems.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setThumbIdx(idx);
                    setViewMode(item.mode);
                  }}
                  className={`relative rounded-DEFAULT overflow-hidden aspect-square bg-primary-black transition-all ${
                    thumbIdx === idx
                      ? 'border-2 border-athletic-red'
                      : 'border border-outline hover:border-athletic-red'
                  }`}
                >
                  <img src={item.src} alt={item.alt} className="absolute inset-0 w-full h-full p-1 object-contain object-center" />
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT: PRODUCT SPECS, OPTIONS, CONTACT DETAILS & SUBMIT ORDER */}
          <form noValidate onSubmit={handleConfirmSubmit} className="lg:col-span-6 flex flex-col gap-6">
            <header className="border-b border-outline pb-5">
              <p className="font-label text-label-md uppercase tracking-widest text-primary mb-1">
                {activeProduct.category || '7v7 Football · 7v7 Jerseys'}
              </p>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface">
                {activeProduct.name}
              </h1>
              <p className="mt-3 font-body text-body-md text-on-surface-variant text-pretty">
                Engineered for tournament play with 4-way stretch compression fabric, reinforced flatlock seams, and full-bleed dye sublimation that never cracks or peels.
              </p>
            </header>

            {submittedOrder ? (
              <div
                id="order-confirmation-card"
                className="p-6 rounded-2xl bg-green-500/10 border border-green-600/30 flex flex-col gap-3 animate-fadeIn"
              >
                <div className="flex items-center gap-3 text-green-700">
                  <span className="material-symbols-outlined text-4xl">verified</span>
                  <div>
                    <p className="font-label text-label-sm uppercase tracking-widest">Order Request Submitted</p>
                    <h2 className="font-headline text-headline-sm uppercase text-on-surface">
                      Ref #{submittedOrder.refCode} · {submittedOrder.title}
                    </h2>
                  </div>
                </div>
                <p className="font-body text-body-md text-on-surface-variant">
                  Thank you, <strong className="text-on-surface">{submittedOrder.fullName}</strong>. Our production team has received your order for{' '}
                  <strong className="text-on-surface">{submittedOrder.qty} units</strong> ({submittedOrder.size}, {submittedOrder.fabric}) and will contact you shortly.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-body-sm bg-surface border border-outline rounded-DEFAULT p-3.5 text-on-surface-variant">
                  <div>
                    <span className="font-label uppercase text-label-sm block text-on-surface">Phone Number</span>
                    {submittedOrder.phone}
                  </div>
                  <div>
                    <span className="font-label uppercase text-label-sm block text-on-surface">Email</span>
                    {submittedOrder.email}
                  </div>
                  <div className="sm:col-span-2">
                    <span className="font-label uppercase text-label-sm block text-on-surface">Delivery Address</span>
                    {submittedOrder.address}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {submittedOrder.whatsappUrl && (
                    <a
                      href={submittedOrder.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-whatsapp-green text-on-whatsapp font-label text-label-sm uppercase tracking-wider hover:opacity-95 transition-opacity font-bold shadow-sm"
                    >
                      <PhoneIcon className="w-4 h-4 shrink-0" />
                      <span>Send on WhatsApp ({ORDER_WHATSAPP_LOCAL})</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSubmittedOrder(null)}
                    className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-sm uppercase tracking-wider hover:bg-dark-red transition-colors"
                  >
                    Place Another Order
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="px-5 py-2.5 rounded-full border border-outline bg-surface text-on-surface font-label text-label-sm uppercase tracking-wider hover:border-athletic-red transition-colors"
                  >
                    Back to Home
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Available Fabric Options */}
                <div>
                  <span className="block font-label text-label-md uppercase text-on-surface mb-2.5">
                    Available Fabric Options
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {FABRIC_OPTIONS.map((fab) => {
                      const active = selectedFabric === fab.value;
                      return (
                        <button
                          key={fab.value}
                          type="button"
                          onClick={() => setSelectedFabric(fab.value)}
                          className={`px-3.5 py-2.5 rounded-DEFAULT text-left transition-colors ${
                            active
                              ? 'border-2 border-athletic-red bg-primary-container/20'
                              : 'border border-outline bg-surface hover:border-athletic-red'
                          }`}
                        >
                          <span className="block font-label text-label-md text-on-surface">{fab.name}</span>
                          <span className="block font-mono text-body-sm tabular-nums text-on-surface-variant">{fab.spec}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Order Category (Men / Women / Youth), Quantity & Size Breakdown */}
                {showSizes ? (
                  <SizeQuantitySelector
                    activeCategory={orderCategory}
                    onCategoryChange={setOrderCategory}
                    quantitiesByCategory={quantitiesByCategory}
                    onDivisionQuantityChange={(cat, nextQty) =>
                      setQuantitiesByCategory((prev) => ({ ...prev, [cat]: nextQty }))
                    }
                    breakdownsByCategory={breakdownsByCategory}
                    onDivisionBreakdownChange={(cat, next) =>
                      setBreakdownsByCategory((prev) => ({ ...prev, [cat]: next }))
                    }
                    onViewSizeChart={(chartId) => {
                      setSizeChartTab(chartId);
                      setShowSizeChart(true);
                    }}
                    quantitySubtitle="Each category keeps its own separate quantity"
                  />
                ) : (
                  <div className="bg-surface-container-low border border-outline rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <label htmlFor="order-qty" className="block font-label text-label-md uppercase text-on-surface">
                        Order Quantity
                      </label>
                      <p className="font-body text-body-sm text-on-surface-variant">Minimum order: 10+ units</p>
                    </div>
                    <div className="inline-flex items-center rounded-full border border-outline bg-surface overflow-hidden self-start sm:self-auto">
                      <button
                        id="qty-dec"
                        type="button"
                        onClick={() => setOrderQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="w-11 h-11 inline-flex items-center justify-center text-on-surface hover:bg-surface-container-low transition-colors"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">remove</span>
                      </button>
                      <input
                        id="order-qty"
                        type="number"
                        inputMode="numeric"
                        min="1"
                        max="100000"
                        value={orderQty}
                        onKeyDown={blockNonIntegerKeys}
                        onChange={(e) => setOrderQty(Math.max(1, Number(e.target.value) || 1))}
                        aria-label="Quantity"
                        className="w-16 text-center border-0 bg-transparent font-mono text-title-md tabular-nums text-on-surface focus:ring-0"
                      />
                      <button
                        id="qty-inc"
                        type="button"
                        onClick={() => setOrderQty((q) => q + 1)}
                        aria-label="Increase quantity"
                        className="w-11 h-11 inline-flex items-center justify-center text-on-surface hover:bg-surface-container-low transition-colors"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* CUSTOMER CONTACT & DELIVERY DETAILS (Before Confirm Order Button) */}
                <div id="order-contact-details" className="bg-surface-container-low border border-outline rounded-md p-5 flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-outline pb-2.5">
                    <span className="font-headline text-headline-sm uppercase text-on-surface">
                      Your Contact &amp; Shipping Details
                    </span>
                    <span className="font-label text-label-sm uppercase text-primary">Required</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-sm uppercase text-on-surface">Full Name *</span>
                      <input
                        id="contact-full-name"
                        type="text"
                        required
                        maxLength={80}
                        value={contactDetails.fullName}
                        onChange={(e) => {
                          let blockedMsg = '';
                          const clean = applyPersonNameInput(e.target.value, (msg) => {
                            blockedMsg = msg;
                          });
                          setContactDetails({ ...contactDetails, fullName: clean });
                          setFieldError('fullName', blockedMsg);
                        }}
                        onBlur={(e) => setFieldError('fullName', validatePersonName(e.target.value, 'Full name'))}
                        placeholder="e.g. Marcus Vance (letters only)"
                        aria-invalid={Boolean(fieldErrors.fullName)}
                        className={`rounded-DEFAULT border bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none ${
                          fieldErrors.fullName ? 'border-athletic-red' : 'border-outline focus:border-athletic-red'
                        }`}
                      />
                      {fieldErrors.fullName && (
                        <span className="text-xs text-error font-medium">{fieldErrors.fullName}</span>
                      )}
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-sm uppercase text-on-surface">Phone Number *</span>
                      <input
                        id="contact-phone"
                        type="tel"
                        inputMode="tel"
                        required
                        maxLength={24}
                        value={contactDetails.phone}
                        onChange={(e) => {
                          let blockedMsg = '';
                          const clean = applyPhoneInput(e.target.value, (msg) => {
                            blockedMsg = msg;
                          });
                          setContactDetails({ ...contactDetails, phone: clean });
                          setFieldError('phone', blockedMsg);
                        }}
                        onBlur={(e) => setFieldError('phone', validatePhone(e.target.value, { required: true, label: 'Phone number' }))}
                        placeholder="+92 312 0678956"
                        aria-invalid={Boolean(fieldErrors.phone)}
                        className={`rounded-DEFAULT border bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none ${
                          fieldErrors.phone ? 'border-athletic-red' : 'border-outline focus:border-athletic-red'
                        }`}
                      />
                      {fieldErrors.phone && (
                        <span className="text-xs text-error font-medium">{fieldErrors.phone}</span>
                      )}
                    </label>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm uppercase text-on-surface">Email Address *</span>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={254}
                      value={contactDetails.email}
                      onChange={(e) => {
                        setContactDetails({ ...contactDetails, email: e.target.value });
                        if (fieldErrors.email) setFieldError('email', '');
                      }}
                      onBlur={(e) => setFieldError('email', validateEmail(e.target.value))}
                      placeholder="coach@teamclub.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                      className={`rounded-DEFAULT border bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none ${
                        fieldErrors.email ? 'border-athletic-red' : 'border-outline focus:border-athletic-red'
                      }`}
                    />
                    {fieldErrors.email && (
                      <span className="text-xs text-error font-medium">{fieldErrors.email}</span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-sm uppercase text-on-surface">Delivery Address *</span>
                      <span className="text-[11px] font-mono text-on-surface-variant">
                        {contactDetails.address.trim().length} / 500
                      </span>
                    </div>
                    <textarea
                      id="contact-address"
                      rows={2}
                      required
                      maxLength={500}
                      value={contactDetails.address}
                      onChange={(e) => {
                        setContactDetails({ ...contactDetails, address: e.target.value });
                        if (fieldErrors.address) setFieldError('address', '');
                      }}
                      onBlur={(e) => setFieldError('address', validateAddress(e.target.value))}
                      placeholder="Street address, city, state / zip code, country"
                      aria-invalid={Boolean(fieldErrors.address)}
                      className={`rounded-DEFAULT border bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none ${
                        fieldErrors.address ? 'border-athletic-red' : 'border-outline focus:border-athletic-red'
                      }`}
                    />
                    {fieldErrors.address && (
                      <span className="text-xs text-error font-medium">{fieldErrors.address}</span>
                    )}
                  </label>
                </div>

                {submitError && (
                  <div className="p-3.5 rounded-xl bg-error/10 border border-error text-error text-sm font-medium">
                    {submitError}
                  </div>
                )}

                {/* Primary CTA: Confirm Order / Submit */}
                <div id="customize-route" className="pt-1">
                  <button
                    id="confirm-order-submit"
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:bg-dark-red disabled:opacity-60 transition-colors duration-state-change"
                    style={{ boxShadow: '0 10px 28px rgba(229,9,20,0.35)' }}
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">check_circle</span>
                    <span>{submitting ? 'Confirming Order...' : 'Confirm Order & Send on WhatsApp'}</span>
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      </section>

      {/* OFFICIAL SIZE CHARTS SECTION */}
      <section id="product-size-charts" className="bg-surface-container-low border-t border-outline py-12 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="font-label text-label-sm uppercase tracking-widest text-athletic-red">
                MEASUREMENT GUIDE
              </p>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface mt-0.5">
                OUR OFFICIAL SIZE CHARTS
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                Snowtop Sports body measurements in centimeters (cm) for Men&apos;s/Unisex, Women&apos;s, and Youth fits.
              </p>
            </div>
          </div>

          <SizeChartsGrid mode="stacked" />
        </div>
      </section>

      {/* SPECS SECTION */}
      <section id="specs-section" className="bg-surface border-t border-outline py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="bg-surface border border-outline rounded-md p-6">
            <h2 className="font-headline text-headline-sm uppercase text-on-surface mb-4">
              Sublimation &amp; Construction Specs
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3 font-body text-body-md text-on-surface-variant">
              <li className="flex justify-between border-b border-outline pb-2">
                <span>Print Method</span>
                <strong className="text-on-surface">Full-Bleed Dye Sublimation</strong>
              </li>
              <li className="flex justify-between border-b border-outline pb-2">
                <span>Stitching</span>
                <strong className="text-on-surface">Reinforced 4-Needle Flatlock</strong>
              </li>
              <li className="flex justify-between border-b border-outline pb-2">
                <span>Collar Style</span>
                <strong className="text-on-surface">Self-Fabric V-Neck / Crew</strong>
              </li>
              <li className="flex justify-between border-b border-outline pb-2">
                <span>Artwork Support</span>
                <strong className="text-on-surface">AI, EPS, PDF, High-Res PNG</strong>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* SIZE CHART MODAL */}
      {showSizeChart && (
        <div className="fixed inset-0 z-50 bg-primary-black/80 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-surface border border-outline rounded-3xl max-w-3xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-outline pb-4 mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-athletic-red">straighten</span>
                <h3 className="font-headline text-headline-sm uppercase text-on-surface">
                  Snowtop Sports Size Charts (cm)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSizeChart(false)}
                className="w-8 h-8 rounded-full border border-outline flex items-center justify-center hover:bg-surface-container-low"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
            <SizeChartsGrid mode="tabs" initialTab={sizeChartTab} />
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowSizeChart(false)}
                className="px-6 py-2.5 rounded-full bg-athletic-red text-pure-white font-label text-xs uppercase"
              >
                Close Size Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
