import React, { useState } from 'react';
import { Api } from '../lib/api';
import { compressImageToDataUrl } from '../lib/imageCompression';
import { buildMultiDivisionPayload } from '../lib/sizing';
import {
  applyPersonNameInput,
  validateEmailOrPhone,
  validateMessage,
  validatePersonName,
  validateProductName,
  validateTeamName
} from '../lib/validation';
import SizeChartsGrid from '../components/SizeChartsGrid';
import SizeQuantitySelector from '../components/SizeQuantitySelector';

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Could not read uploaded size chart file.'));
    reader.readAsDataURL(file);
  });
}

export default function CustomizerPage({ settings = {}, edition = 'standard' }) {
  // Active preview side ('front' | 'back') & zoom
  const [previewSide, setPreviewSide] = useState('front');
  const [isZoomed, setIsZoomed] = useState(false);

  // Uploaded Front & Back images
  const [frontImage, setFrontImage] = useState('');
  const [frontFileName, setFrontFileName] = useState('');
  const [uploadingFront, setUploadingFront] = useState(false);

  const [backImage, setBackImage] = useState('');
  const [backFileName, setBackFileName] = useState('');
  const [uploadingBack, setUploadingBack] = useState(false);

  // Custom Size Chart upload (any file type)
  const [sizeChartData, setSizeChartData] = useState('');
  const [sizeChartFileName, setSizeChartFileName] = useState('');
  const [uploadingSizeChart, setUploadingSizeChart] = useState(false);

  // Inquiry Form Fields
  const [custName, setCustName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [custContact, setCustContact] = useState('');
  const [custProduct, setCustProduct] = useState('');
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
  const [custMessage, setCustMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRequest, setSubmittedRequest] = useState(null);

  const setFieldError = (field, message) => {
    setFieldErrors((prev) => {
      if (!message && !prev[field]) return prev;
      const next = { ...prev };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  };

  const handleUploadSizeChart = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSubmitError('');

    if (file.size > 2.5 * 1024 * 1024) {
      setSubmitError('Size chart file exceeds 2.5 MB limit. Please upload a smaller file.');
      e.target.value = '';
      return;
    }

    setUploadingSizeChart(true);
    try {
      const isRasterImg = file.type && file.type.startsWith('image/') && !file.type.includes('svg');
      const dataUrl = isRasterImg
        ? await compressImageToDataUrl(file, { maxDim: 1400, quality: 0.86 })
        : await readFileAsDataUrl(file);
      setSizeChartData(dataUrl);
      setSizeChartFileName(file.name);
    } catch (err) {
      setSubmitError(err.message || 'Could not attach size chart file.');
    } finally {
      setUploadingSizeChart(false);
      e.target.value = '';
    }
  };

  const handleUploadSide = async (side, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const setBusy = side === 'front' ? setUploadingFront : setUploadingBack;
    setBusy(true);
    setSubmitError('');

    try {
      const compressed = await compressImageToDataUrl(file, { maxDim: 1000, quality: 0.85 });
      const res = await Api.uploadImage(file.name, compressed);
      const url = res.url || compressed;
      const cleanName = res.filename || file.name;

      if (side === 'front') {
        setFrontImage(url);
        setFrontFileName(cleanName);
        setPreviewSide('front');
      } else {
        setBackImage(url);
        setBackFileName(cleanName);
        setPreviewSide('back');
      }
      setIsZoomed(false);
    } catch (err) {
      setSubmitError(err.message || `Could not upload ${side} image.`);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleRemoveSide = (side) => {
    if (side === 'front') {
      setFrontImage('');
      setFrontFileName('');
    } else {
      setBackImage('');
      setBackFileName('');
    }
    setIsZoomed(false);
  };

  const sizingPayload = buildMultiDivisionPayload(quantitiesByCategory, breakdownsByCategory);

  const handleSubmitQuote = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!frontImage && !backImage) {
      setSubmitError('Please upload at least your Front or Back design image (both recommended).');
      return;
    }

    const errs = {
      custName: validatePersonName(custName, 'Full name'),
      custContact: validateEmailOrPhone(custContact, 'Email or WhatsApp'),
      custProduct: validateProductName(custProduct),
      teamName: validateTeamName(teamName),
      custMessage: validateMessage(custMessage, { required: false, maxLength: 2000, label: 'Notes' })
    };
    const nextFieldErrors = {};
    for (const [k, v] of Object.entries(errs)) {
      if (v) nextFieldErrors[k] = v;
    }
    setFieldErrors(nextFieldErrors);
    if (Object.keys(nextFieldErrors).length > 0) {
      setSubmitError(Object.values(nextFieldErrors)[0]);
      return;
    }

    if (sizingPayload.totalQty <= 0) {
      setSubmitError('Please enter a quantity (greater than 0) for Men, Women, or Youth.');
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
    setSubmitting(true);
    try {
      const saved = await Api.submitArtworkQuote({
        customer_name: custName.trim(),
        contact_info: custContact.trim(),
        product_name: custProduct.trim(),
        team_name: teamName.trim(),
        order_category: sizingPayload.orderCategory || orderCategory,
        qty: sizingPayload.totalQty,
        size_breakdown: sizingPayload.sizeBreakdown,
        logo_data: frontImage,
        logo_filename: frontFileName,
        back_logo_data: backImage,
        back_logo_filename: backFileName,
        size_chart_data: sizeChartData,
        size_chart_filename: sizeChartFileName,
        notes: custMessage.trim()
      });
      setSubmittedRequest(saved);
      setFieldErrors({});
    } catch (err) {
      setSubmitError(err.message || 'Could not save custom inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const waDigits = String(settings.whatsapp || settings.phone || '').replace(/[^\d]/g, '');
  const activePreviewUrl = previewSide === 'front' ? frontImage : backImage;
  const activePreviewLabel = previewSide === 'front' ? 'Front View' : 'Back View';

  return (
    <div className="flex-1 bg-surface-container-low min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        {/* HEADER BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <p className="font-label text-label-sm uppercase tracking-widest text-primary">CUSTOM TEAMWEAR STUDIO</p>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface">
              UPLOAD CUSTOM DESIGN &amp; GET 3D PROOF
            </h1>
          </div>
          <span className="font-mono text-body-sm tabular-nums bg-surface border border-outline px-3.5 py-1.5 rounded-full text-on-surface flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span>Free 3D Proof Included · 7–10 Day Turnaround</span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: FRONT & BACK DESIGN PREVIEW STAGE */}
          <div
            className={`lg:col-span-6 lg:sticky lg:top-24 bg-surface-dark text-on-surface-dark border border-outline-dark ${
              edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
            } overflow-hidden flex flex-col shadow-xl`}
          >
            {/* Preview Header Bar */}
            <div className="px-4 py-3 border-b border-outline-dark flex flex-wrap items-center justify-between gap-2 bg-surface-dark-elevated">
              <div className="inline-flex items-center rounded-full bg-surface-dark border border-outline-dark p-1">
                <button
                  type="button"
                  onClick={() => {
                    setPreviewSide('front');
                    setIsZoomed(false);
                  }}
                  className={`px-3.5 py-1 rounded-full font-label text-label-sm uppercase transition-colors ${
                    previewSide === 'front' ? 'bg-primary text-on-primary' : 'text-on-surface-dark hover:text-athletic-red'
                  }`}
                >
                  Front View {frontImage ? '✓' : ''}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewSide('back');
                    setIsZoomed(false);
                  }}
                  className={`px-3.5 py-1 rounded-full font-label text-label-sm uppercase transition-colors ${
                    previewSide === 'back' ? 'bg-primary text-on-primary' : 'text-on-surface-dark hover:text-athletic-red'
                  }`}
                >
                  Back View {backImage ? '✓' : ''}
                </button>
              </div>

              {activePreviewUrl && (
                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-dark border border-outline-dark text-xs font-label uppercase hover:border-athletic-red text-on-surface-dark"
                >
                  <span className="material-symbols-outlined text-sm">{isZoomed ? 'zoom_out' : 'zoom_in'}</span>
                  <span>{isZoomed ? 'Reset' : 'Zoom'}</span>
                </button>
              )}
            </div>

            {/* Stage Canvas (Full Contain Image Preview) */}
            <div className="relative h-[400px] sm:h-[480px] bg-primary-black flex items-center justify-center overflow-hidden p-4">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: 'radial-gradient(circle at 50% 45%, rgba(229,9,20,0.14) 0%, rgba(0,0,0,0) 70%)'
                }}
              />

              {activePreviewUrl ? (
                <img
                  src={activePreviewUrl}
                  alt={`Uploaded ${activePreviewLabel}`}
                  style={{ transform: isZoomed ? 'scale(1.5)' : 'scale(1)' }}
                  className="relative z-10 w-full h-full object-contain object-center transition-transform duration-300"
                />
              ) : (
                <label className="relative z-10 w-full h-full border-2 border-dashed border-outline-dark hover:border-athletic-red rounded-2xl flex flex-col items-center justify-center gap-3 p-6 text-center cursor-pointer transition-colors">
                  <span className="w-16 h-16 rounded-2xl bg-surface-dark-elevated border border-outline-dark flex items-center justify-center text-athletic-red">
                    <span className="material-symbols-outlined text-4xl">cloud_upload</span>
                  </span>
                  <div>
                    <p className="font-headline text-xl uppercase text-on-surface-dark">
                      Upload {activePreviewLabel} Image
                    </p>
                    <p className="text-xs text-on-surface-dark-variant mt-1 max-w-xs">
                      Click here or use the upload boxes on the right to attach your {previewSide} uniform mockup or logo.
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUploadSide(previewSide, e)}
                    className="sr-only"
                  />
                </label>
              )}
            </div>

            {/* Side-by-Side Front & Back Thumbnail Switcher */}
            <div className="p-4 border-t border-outline-dark bg-surface-dark-elevated grid grid-cols-2 gap-3">
              {[
                { key: 'front', label: 'Front Design', url: frontImage, name: frontFileName },
                { key: 'back', label: 'Back Design', url: backImage, name: backFileName }
              ].map((slot) => (
                <button
                  key={slot.key}
                  type="button"
                  onClick={() => {
                    setPreviewSide(slot.key);
                    setIsZoomed(false);
                  }}
                  className={`p-2 rounded-xl border flex items-center gap-3 text-left transition-all ${
                    previewSide === slot.key
                      ? 'border-athletic-red bg-surface-dark'
                      : 'border-outline-dark bg-surface-dark/60 hover:border-athletic-red/60'
                  }`}
                >
                  <div className="w-12 h-12 rounded-lg bg-primary-black border border-outline-dark overflow-hidden flex items-center justify-center shrink-0 p-1">
                    {slot.url ? (
                      <img src={slot.url} alt={slot.label} className="w-full h-full object-contain" />
                    ) : (
                      <span className="material-symbols-outlined text-on-surface-dark-variant text-lg">image</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="font-label text-[11px] uppercase tracking-wider text-on-surface-dark block">
                      {slot.label}
                    </span>
                    <span className="text-[11px] font-mono text-on-surface-dark-variant truncate block">
                      {slot.url ? slot.name || 'Uploaded ✓' : 'Not uploaded yet'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN: UPLOAD FRONT/BACK + TEAM INQUIRY FORM */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div
              className={`bg-surface-dark text-on-surface-dark border-l-4 border-athletic-red ${
                edition === 'rounded-red' ? 'rounded-2xl' : 'rounded-md'
              } p-6 shadow-md`}
            >
              <p className="font-label text-label-sm uppercase tracking-widest text-primary-container mb-1.5">
                FACTORY 3D PROOF DESK
              </p>
              <blockquote className="font-headline text-headline-md uppercase text-on-surface-dark leading-tight">
                &quot;SEND YOUR FRONT &amp; BACK DESIGN. GET A FREE 3D PROOF IN 24 HOURS.&quot;
              </blockquote>
              <p className="font-body text-body-md text-on-surface-dark-variant mt-2">
                Upload your front and back jersey mockups, team sketches, or artwork images below and submit your inquiry directly to our factory floor.
              </p>
            </div>

            <form
              noValidate
              onSubmit={handleSubmitQuote}
              className={`bg-surface border border-outline ${
                edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
              } p-6 flex flex-col gap-5 shadow-sm`}
            >
              {/* STEP 1: FRONT & BACK IMAGE UPLOADS */}
              <div>
                <h2 className="font-headline text-headline-sm uppercase text-on-surface mb-3">
                  1. Upload Front &amp; Back Images
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Front Image Upload Box */}
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-label-xs uppercase tracking-wider text-on-surface-variant">
                      Front Design Image
                    </span>
                    {!frontImage ? (
                      <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-outline rounded-2xl p-5 text-center cursor-pointer bg-surface-container-low hover:border-athletic-red transition-colors min-h-[148px]">
                        <span className="material-symbols-outlined text-primary text-3xl">add_photo_alternate</span>
                        <span className="font-label text-xs uppercase text-on-surface">
                          {uploadingFront ? 'Uploading Front...' : 'Upload Front Image'}
                        </span>
                        <span className="text-[11px] text-on-surface-variant">PNG, JPG, WEBP, SVG</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingFront}
                          onChange={(e) => handleUploadSide('front', e)}
                          className="sr-only"
                        />
                      </label>
                    ) : (
                      <div className="rounded-2xl border border-outline bg-surface-container-low p-3 flex flex-col gap-2.5">
                        <div className="h-28 w-full rounded-xl bg-primary-black border border-outline overflow-hidden flex items-center justify-center p-1.5">
                          <img src={frontImage} alt="Front upload preview" className="w-full h-full object-contain" />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-mono text-on-surface truncate">
                            {frontFileName || 'front-design'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSide('front')}
                            className="shrink-0 text-xs font-label uppercase text-athletic-red hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Back Image Upload Box */}
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-label-xs uppercase tracking-wider text-on-surface-variant">
                      Back Design Image
                    </span>
                    {!backImage ? (
                      <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-outline rounded-2xl p-5 text-center cursor-pointer bg-surface-container-low hover:border-athletic-red transition-colors min-h-[148px]">
                        <span className="material-symbols-outlined text-primary text-3xl">add_photo_alternate</span>
                        <span className="font-label text-xs uppercase text-on-surface">
                          {uploadingBack ? 'Uploading Back...' : 'Upload Back Image'}
                        </span>
                        <span className="text-[11px] text-on-surface-variant">PNG, JPG, WEBP, SVG</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingBack}
                          onChange={(e) => handleUploadSide('back', e)}
                          className="sr-only"
                        />
                      </label>
                    ) : (
                      <div className="rounded-2xl border border-outline bg-surface-container-low p-3 flex flex-col gap-2.5">
                        <div className="h-28 w-full rounded-xl bg-primary-black border border-outline overflow-hidden flex items-center justify-center p-1.5">
                          <img src={backImage} alt="Back upload preview" className="w-full h-full object-contain" />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-mono text-on-surface truncate">
                            {backFileName || 'back-design'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSide('back')}
                            className="shrink-0 text-xs font-label uppercase text-athletic-red hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* STEP 2: TEAM CONTACT & INQUIRY DETAILS */}
              <div className="flex flex-col gap-4 border-t border-outline pt-5">
                <h2 className="font-headline text-headline-sm uppercase text-on-surface">
                  2. Team Details &amp; Submit Inquiry
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-xs uppercase text-on-surface-variant">
                      Your Full Name *
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={custName}
                      onChange={(e) => {
                        let blockedMsg = '';
                        const clean = applyPersonNameInput(e.target.value, (msg) => {
                          blockedMsg = msg;
                        });
                        setCustName(clean);
                        setFieldError('custName', blockedMsg);
                      }}
                      onBlur={(e) => setFieldError('custName', validatePersonName(e.target.value, 'Full name'))}
                      placeholder="e.g. Coach Marcus (letters only)"
                      aria-invalid={Boolean(fieldErrors.custName)}
                      className={`rounded-xl border px-3.5 py-2.5 text-sm bg-surface-container-low focus:outline-none ${
                        fieldErrors.custName ? 'border-athletic-red' : 'border-outline focus:border-athletic-red'
                      }`}
                    />
                    {fieldErrors.custName && (
                      <span className="text-xs text-error font-medium">{fieldErrors.custName}</span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-xs uppercase text-on-surface-variant">
                      Email or WhatsApp *
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={254}
                      value={custContact}
                      onChange={(e) => {
                        setCustContact(e.target.value);
                        if (fieldErrors.custContact) setFieldError('custContact', '');
                      }}
                      onBlur={(e) => setFieldError('custContact', validateEmailOrPhone(e.target.value, 'Email or WhatsApp'))}
                      placeholder="coach@team.com or +923120678956"
                      aria-invalid={Boolean(fieldErrors.custContact)}
                      className={`rounded-xl border px-3.5 py-2.5 text-sm bg-surface-container-low focus:outline-none ${
                        fieldErrors.custContact ? 'border-athletic-red' : 'border-outline focus:border-athletic-red'
                      }`}
                    />
                    {fieldErrors.custContact && (
                      <span className="text-xs text-error font-medium">{fieldErrors.custContact}</span>
                    )}
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-xs uppercase text-on-surface-variant">Product Name *</span>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={custProduct}
                      onChange={(e) => {
                        setCustProduct(e.target.value);
                        if (fieldErrors.custProduct) setFieldError('custProduct', '');
                      }}
                      onBlur={(e) => setFieldError('custProduct', validateProductName(e.target.value))}
                      placeholder="Write product name here (e.g. Custom 7v7 Kit...)"
                      aria-invalid={Boolean(fieldErrors.custProduct)}
                      className={`rounded-xl border px-3.5 py-2.5 text-sm bg-surface-container-low focus:outline-none ${
                        fieldErrors.custProduct ? 'border-athletic-red' : 'border-outline focus:border-athletic-red'
                      }`}
                    />
                    {fieldErrors.custProduct && (
                      <span className="text-xs text-error font-medium">{fieldErrors.custProduct}</span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-xs uppercase text-on-surface-variant">
                      Team / Club Name (Optional)
                    </span>
                    <input
                      type="text"
                      maxLength={100}
                      value={teamName}
                      onChange={(e) => {
                        setTeamName(e.target.value);
                        if (fieldErrors.teamName) setFieldError('teamName', '');
                      }}
                      onBlur={(e) => setFieldError('teamName', validateTeamName(e.target.value))}
                      placeholder="e.g. Metro 7v7"
                      aria-invalid={Boolean(fieldErrors.teamName)}
                      className={`rounded-xl border px-3.5 py-2.5 text-sm bg-surface-container-low focus:outline-none ${
                        fieldErrors.teamName ? 'border-athletic-red' : 'border-outline focus:border-athletic-red'
                      }`}
                    />
                    {fieldErrors.teamName && (
                      <span className="text-xs text-error font-medium">{fieldErrors.teamName}</span>
                    )}
                  </label>
                </div>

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
                    const target = document.getElementById(`size-chart-${chartId}`) || document.getElementById('our-size-charts');
                    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  quantitySubtitle="Each category keeps its own separate quantity"
                  breakdownNote={
                    sizeChartData
                      ? `Custom size chart attached (${sizeChartFileName || 'file'})`
                      : 'Enter qty per size above or attach your size chart file below.'
                  }
                />

                <label className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-xs uppercase text-on-surface-variant">
                      Notes / Instructions
                    </span>
                    <span className="text-[11px] font-mono text-on-surface-variant">
                      {custMessage.trim().length} / 2000
                    </span>
                  </div>
                  <textarea
                    rows="3"
                    maxLength={2000}
                    value={custMessage}
                    onChange={(e) => {
                      setCustMessage(e.target.value);
                      if (fieldErrors.custMessage) setFieldError('custMessage', '');
                    }}
                    onBlur={(e) => setFieldError('custMessage', validateMessage(e.target.value, { required: false, maxLength: 2000, label: 'Notes' }))}
                    placeholder="Share fabric preference, tournament deadlines, or custom design instructions..."
                    aria-invalid={Boolean(fieldErrors.custMessage)}
                    className={`rounded-xl border px-3.5 py-2.5 text-sm bg-surface-container-low focus:outline-none ${
                      fieldErrors.custMessage ? 'border-athletic-red' : 'border-outline focus:border-athletic-red'
                    }`}
                  ></textarea>
                  {fieldErrors.custMessage && (
                    <span className="text-xs text-error font-medium">{fieldErrors.custMessage}</span>
                  )}
                </label>

                {/* UPLOAD OWN SIZE CHART (ANY FILE TYPE) */}
                <div className="flex flex-col gap-2 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-label text-label-xs uppercase text-on-surface-variant">
                      Upload Your Own Size Chart (Any File Type)
                    </span>
                    <a
                      href="#our-size-charts"
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById('our-size-charts')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1 text-xs font-label uppercase text-athletic-red hover:underline"
                    >
                      <span className="material-symbols-outlined text-sm">straighten</span>
                      <span>View Our Size Charts</span>
                    </a>
                  </div>

                  {!sizeChartData ? (
                    <label className="flex items-center gap-3 border-2 border-dashed border-outline rounded-2xl p-4 cursor-pointer bg-surface-container-low hover:border-athletic-red transition-colors">
                      <span className="w-11 h-11 rounded-xl bg-surface border border-outline flex items-center justify-center text-athletic-red shrink-0">
                        <span className="material-symbols-outlined text-2xl">upload_file</span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="font-label text-xs uppercase text-on-surface block">
                          {uploadingSizeChart ? 'Attaching Size Chart...' : 'Attach Size Chart or Roster File'}
                        </span>
                        <span className="text-[11px] text-on-surface-variant block mt-0.5">
                          Any file supported (PDF, Excel, CSV, Word, PNG, JPG, SVG, TXT, etc. · Max 2.5 MB)
                        </span>
                      </div>
                      <input
                        type="file"
                        disabled={uploadingSizeChart}
                        onChange={handleUploadSizeChart}
                        className="sr-only"
                      />
                    </label>
                  ) : (
                    <div className="rounded-2xl border border-outline bg-surface-container-low p-3 flex items-center gap-3">
                      {sizeChartData.startsWith('data:image/') ? (
                        <img
                          src={sizeChartData}
                          alt={sizeChartFileName || 'Uploaded size chart'}
                          className="w-12 h-12 rounded-xl object-contain bg-primary-black border border-outline shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-primary-black border border-outline flex items-center justify-center text-athletic-red shrink-0">
                          <span className="material-symbols-outlined text-2xl">description</span>
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <span className="font-label text-[10px] uppercase tracking-wider text-primary block">
                          Attached Size Chart
                        </span>
                        <span className="text-xs font-mono text-on-surface truncate block">
                          {sizeChartFileName || 'size-chart'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSizeChartData('');
                          setSizeChartFileName('');
                        }}
                        className="shrink-0 text-xs font-label uppercase text-athletic-red hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-error/10 border border-error text-error text-xs font-medium">
                  {submitError}
                </div>
              )}

              {/* Submit Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting || uploadingFront || uploadingBack || uploadingSizeChart}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:bg-dark-red disabled:opacity-60 transition-all shadow-md"
                >
                  <span className="material-symbols-outlined text-sm">send</span>
                  <span>{submitting ? 'Submitting Inquiry...' : 'Submit Inquiry & Get 3D Proof'}</span>
                </button>

                {waDigits && (
                  <a
                    href={`https://wa.me/${waDigits}?text=${encodeURIComponent(`Hello ${settings.site_name || 'Snowtop Sports'}! I am submitting custom Front/Back uniform designs (${custProduct.trim() || 'Custom Uniform'}${sizingPayload.orderCategory ? ` · ${sizingPayload.orderCategory}` : ''}, Qty: ${sizingPayload.totalQty}${sizingPayload.sizeSummary ? `, ${sizingPayload.sizeSummary}` : ''}).`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3.5 rounded-full border border-whatsapp-green text-whatsapp-green font-label text-label-md uppercase tracking-wider hover:bg-whatsapp-green hover:text-black transition-all text-center flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-sm">chat</span>
                    <span>WhatsApp Proof</span>
                  </a>
                )}
              </div>

              {submittedRequest && (
                <div className="p-4 rounded-2xl bg-green-500/10 border border-green-500/40 text-green-700 animate-fadeIn flex items-center gap-3">
                  <span className="material-symbols-outlined text-2xl">task_alt</span>
                  <div>
                    <h4 className="font-headline uppercase text-sm font-bold">
                      Inquiry Saved ({submittedRequest.request_number})!
                    </h4>
                    <p className="text-xs">
                      Your uploaded Front &amp; Back designs{submittedRequest.size_chart_filename ? `, size chart (${submittedRequest.size_chart_filename}),` : ''} and order inquiry have been received for {submittedRequest.customer_name}.
                    </p>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* OUR OFFICIAL SIZE CHARTS */}
        <section id="our-size-charts" className="mt-12 pt-10 border-t border-outline">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="font-label text-label-sm uppercase tracking-widest text-athletic-red">
                MEASUREMENT GUIDE
              </p>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface mt-0.5">
                OUR OFFICIAL SIZE CHARTS
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                Snowtop Sports body measurements in centimeters (cm). You can follow our charts below or upload your own size chart above.
              </p>
            </div>
          </div>

          <SizeChartsGrid mode="stacked" />
        </section>
      </div>
    </div>
  );
}
