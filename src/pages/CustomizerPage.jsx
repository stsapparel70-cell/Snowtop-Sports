import React, { useState, useEffect } from 'react';
import { Api } from '../lib/api';
import { compressImageToDataUrl } from '../lib/imageCompression';

export default function CustomizerPage({ products = [], settings = {}, edition = 'standard' }) {
  // 3D Viewport State
  const [camAngle, setCamAngle] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Jersey Styling State
  const [bodyColor, setBodyColor] = useState('#080A0F');
  const [sleeveColor, setSleeveColor] = useState('#111111');
  const [secondaryColor, setSecondaryColor] = useState('#E50914');
  const [accentColor, setAccentColor] = useState('#A80710');
  const [collarColor, setCollarColor] = useState('#E50914');
  const [textColor, setTextColor] = useState('#FFFFFF');

  // Text on Jersey
  const [teamName, setTeamName] = useState('SNOWTOP ELITE');
  const [playerNumber, setPlayerNumber] = useState('12');
  const [playerName, setPlayerName] = useState('JACKSON');

  // File Upload
  const [uploadedLogo, setUploadedLogo] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // Form Fields
  const [custName, setCustName] = useState('');
  const [custContact, setCustContact] = useState('');
  const [custProduct, setCustProduct] = useState(products[0]?.name || 'Custom Team Kit');
  const [custQty, setCustQty] = useState(20);
  const [custMessage, setCustMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRequest, setSubmittedRequest] = useState(null);

  useEffect(() => {
    if (products.length > 0 && (!custProduct || custProduct === 'Custom Team Kit')) {
      setCustProduct(products[0].name);
    }
  }, [products, custProduct]);

  const isBackView = camAngle >= 90 && camAngle <= 270;

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setSubmitError('');
    try {
      const compressed = await compressImageToDataUrl(file, { maxDim: 800, quality: 0.82 });
      const res = await Api.uploadImage(file.name, compressed);
      setUploadedFileName(res.filename || file.name);
      setUploadedLogo(res.url || compressed);
    } catch (err) {
      setSubmitError(err.message || 'Logo upload failed.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleRemoveUpload = () => {
    setUploadedLogo(null);
    setUploadedFileName('');
  };

  const handleSubmitQuote = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    try {
      const saved = await Api.submitArtworkQuote({
        customer_name: custName,
        contact_info: custContact,
        product_name: custProduct,
        qty: custQty,
        team_name: teamName,
        player_number: playerNumber,
        player_name: playerName,
        colors_json: { bodyColor, sleeveColor, secondaryColor, accentColor, collarColor, textColor },
        logo_data: uploadedLogo || '',
        logo_filename: uploadedFileName || '',
        notes: custMessage
      });
      setSubmittedRequest(saved);
    } catch (err) {
      setSubmitError(err.message || 'Could not save artwork request.');
    } finally {
      setSubmitting(false);
    }
  };

  const waDigits = String(settings.whatsapp || settings.phone || '').replace(/[^\d]/g, '');

  const presetColorways = [
    { name: 'Athletic Red / Black', body: '#080A0F', sleeves: '#111111', sec: '#E50914', acc: '#A80710' },
    { name: 'Stealth Carbon / Gold', body: '#111111', sleeves: '#191B21', sec: '#D97706', acc: '#F59E0B' },
    { name: 'Royal Navy / White', body: '#0F172A', sleeves: '#1E293B', sec: '#FFFFFF', acc: '#38BDF8' },
    { name: 'Volt Green / Dark', body: '#080A0F', sleeves: '#111111', sec: '#84CC16', acc: '#4D7C0F' }
  ];

  return (
    <div className="flex-1 bg-surface-container-low min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        {/* HEADER BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <p className="font-label text-label-sm uppercase tracking-widest text-primary">INTERACTIVE STUDIO</p>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface">
              3D UNIFORM CUSTOMIZER
            </h1>
          </div>
          <span className="font-mono text-body-sm tabular-nums bg-surface border border-outline px-3.5 py-1.5 rounded-full text-on-surface flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span>Free 3D Proof Included · 7–10 Day Turnaround</span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: INTERACTIVE 3D JERSEY VIEWPORT */}
          <div className={`lg:col-span-6 lg:sticky lg:top-24 bg-surface-dark text-on-surface-dark border border-outline-dark ${
            edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
          } overflow-hidden flex flex-col shadow-xl`}>
            {/* Viewport Top Toolbar */}
            <div className="px-4 py-3 border-b border-outline-dark flex flex-wrap items-center justify-between gap-2 bg-surface-dark-elevated">
              {/* Angle Presets */}
              <div className="inline-flex items-center rounded-full bg-surface-dark border border-outline-dark p-1">
                <button
                  type="button"
                  onClick={() => setCamAngle(0)}
                  className={`px-3 py-1 rounded-full font-label text-label-sm uppercase transition-colors ${
                    camAngle === 0 ? 'bg-primary text-on-primary' : 'text-on-surface-dark hover:text-athletic-red'
                  }`}
                >
                  Front
                </button>
                <button
                  type="button"
                  onClick={() => setCamAngle(180)}
                  className={`px-3 py-1 rounded-full font-label text-label-sm uppercase transition-colors ${
                    camAngle === 180 ? 'bg-primary text-on-primary' : 'text-on-surface-dark hover:text-athletic-red'
                  }`}
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setCamAngle(35)}
                  className={`px-3 py-1 rounded-full font-label text-label-sm uppercase transition-colors ${
                    camAngle === 35 ? 'bg-primary text-on-primary' : 'text-on-surface-dark hover:text-athletic-red'
                  }`}
                >
                  Side
                </button>
              </div>

              {/* Zoom & Camera Buttons */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => setZoomLevel(Math.min(1.4, zoomLevel + 0.1))}
                  className="w-8 h-8 rounded-full bg-surface-dark border border-outline-dark inline-flex items-center justify-center hover:border-athletic-red text-on-surface-dark"
                >
                  <span className="material-symbols-outlined text-title-md">zoom_in</span>
                </button>
                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => setZoomLevel(Math.max(0.7, zoomLevel - 0.1))}
                  className="w-8 h-8 rounded-full bg-surface-dark border border-outline-dark inline-flex items-center justify-center hover:border-athletic-red text-on-surface-dark"
                >
                  <span className="material-symbols-outlined text-title-md">zoom_out</span>
                </button>
                <button
                  type="button"
                  aria-label="Reset camera"
                  onClick={() => {
                    setCamAngle(0);
                    setZoomLevel(1);
                  }}
                  className="px-2.5 h-8 rounded-full bg-surface-dark border border-outline-dark font-label text-label-sm uppercase hover:border-athletic-red text-on-surface-dark"
                >
                  Reset
                </button>
                <button
                  type="button"
                  aria-label="Fullscreen preview"
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="w-8 h-8 rounded-full bg-surface-dark border border-outline-dark inline-flex items-center justify-center hover:border-athletic-red text-on-surface-dark"
                >
                  <span className="material-symbols-outlined text-title-md">
                    {isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
                  </span>
                </button>
              </div>
            </div>

            {/* 3D Jersey Stage */}
            <div className={`viewport-3d relative ${
              isFullscreen ? 'h-[620px]' : 'h-[440px] md:h-[500px]'
            } flex items-center justify-center bg-gradient-to-b from-primary-black via-surface-dark to-surface-dark-container overflow-hidden p-6 select-none`}>
              <div className="absolute w-72 h-72 rounded-full bg-athletic-red/15 blur-3xl pointer-events-none"></div>

              {/* Jersey 3D Model Stage Container */}
              <div
                style={{
                  transform: `rotateY(${camAngle}deg) scale(${zoomLevel})`,
                  transformStyle: 'preserve-3d',
                  transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)'
                }}
                className="jersey-stage relative w-64 md:w-80 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing"
              >
                <svg
                  viewBox="0 0 320 360"
                  className="w-full h-auto drop-shadow-2xl"
                  role="img"
                  aria-label="Live custom jersey 3D preview"
                >
                  {/* Sleeves */}
                  <path d="M62 66 L18 118 L54 152 L84 114 Z" fill={sleeveColor} stroke="#2E3036" strokeWidth="2" />
                  <path d="M258 66 L302 118 L266 152 L236 114 Z" fill={sleeveColor} stroke="#2E3036" strokeWidth="2" />
                  
                  {/* Main Torso */}
                  <path d="M84 52 L124 44 Q160 66 196 44 L236 52 L258 66 L236 124 L236 332 Q160 342 84 332 L84 124 L62 66 Z" fill={bodyColor} stroke="#2E3036" strokeWidth="2" />
                  
                  {/* Side Accent Panels */}
                  <path d="M84 124 L102 128 L102 334 L84 332 Z" fill={secondaryColor} />
                  <path d="M236 124 L218 128 L218 334 L236 332 Z" fill={secondaryColor} />
                  
                  {/* Accent Stripe */}
                  <path d="M84 268 L236 268 L236 280 L84 280 Z" fill={accentColor} />
                  
                  {/* Collar */}
                  <path d="M124 44 Q160 76 196 44 L190 54 Q160 88 130 54 Z" fill={collarColor} />

                  {/* FRONT VIEW ELEMENTS */}
                  {!isBackView ? (
                    <>
                      {/* Team Name on Chest */}
                      <text
                        x="160"
                        y="128"
                        textAnchor="middle"
                        fill={textColor}
                        fontFamily="Anton, sans-serif"
                        fontSize="22"
                        letterSpacing="1.5"
                      >
                        {teamName || 'SNOWTOP'}
                      </text>
                      
                      {/* Front Player Number */}
                      <text
                        x="160"
                        y="222"
                        textAnchor="middle"
                        fill={textColor}
                        fontFamily="Anton, sans-serif"
                        fontSize="80"
                        fontWeight="bold"
                      >
                        {playerNumber || '12'}
                      </text>

                      {/* Sponsor / Team Crest Mockup Badge */}
                      {uploadedLogo ? (
                        <image
                          href={uploadedLogo}
                          x="135"
                          y="142"
                          width="50"
                          height="50"
                          preserveAspectRatio="xMidYMid meet"
                        />
                      ) : (
                        <g transform="translate(148, 142)">
                          <polygon points="12,0 24,6 24,18 12,24 0,18 0,6" fill={secondaryColor} opacity="0.8" />
                          <text x="12" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontFamily="sans-serif">★</text>
                        </g>
                      )}
                    </>
                  ) : (
                    /* BACK VIEW ELEMENTS (Flipped 180 deg) */
                    <g transform="scale(-1, 1) translate(-320, 0)">
                      {/* Back Player Name Plate */}
                      <text
                        x="160"
                        y="108"
                        textAnchor="middle"
                        fill={textColor}
                        fontFamily="Anton, sans-serif"
                        fontSize="18"
                        letterSpacing="2"
                      >
                        {playerName || 'PLAYER'}
                      </text>

                      {/* Large Back Number */}
                      <text
                        x="160"
                        y="225"
                        textAnchor="middle"
                        fill={textColor}
                        fontFamily="Anton, sans-serif"
                        fontSize="96"
                        fontWeight="bold"
                      >
                        {playerNumber || '12'}
                      </text>
                    </g>
                  )}
                </svg>
              </div>

              {/* View Angle Pill Indicator */}
              <div className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-primary-black/75 border border-outline-dark text-[11px] font-mono text-on-surface-dark-variant">
                Angle: <span className="text-athletic-red font-bold">{camAngle}°</span> • View: <span className="text-pure-white font-bold">{isBackView ? 'Back Numberplate' : 'Front Chest'}</span>
              </div>
            </div>

            {/* Slider to Rotate 360 Degrees */}
            <div className="px-5 py-3 border-t border-outline-dark bg-surface-dark-elevated flex items-center gap-4">
              <span className="material-symbols-outlined text-title-sm text-on-surface-dark-variant">rotate_right</span>
              <input
                type="range"
                min="0"
                max="360"
                value={camAngle}
                onChange={(e) => setCamAngle(parseInt(e.target.value))}
                className="w-full accent-athletic-red h-1.5 bg-surface-dark rounded-lg cursor-pointer"
              />
              <span className="font-mono text-xs tabular-nums text-on-surface-dark w-12 text-right">{camAngle}°</span>
            </div>
          </div>

          {/* RIGHT COLUMN: IMPRESSIVE QUOTE + UPLOAD IMAGE + DETAILS & SEND MESSAGE */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            {/* Impressive Quote */}
            <div className={`bg-surface-dark text-on-surface-dark border-l-4 border-athletic-red ${
              edition === 'rounded-red' ? 'rounded-2xl' : 'rounded-md'
            } p-6 shadow-md`}>
              <p className="font-label text-label-sm uppercase tracking-widest text-primary-container mb-1.5">CUSTOM TEAMWEAR STUDIO</p>
              <blockquote className="font-headline text-headline-md uppercase text-on-surface-dark leading-tight">
                "YOUR VISION. OUR STITCH. BUILT TO OWN THE FIELD."
              </blockquote>
              <p className="font-body text-body-md text-on-surface-dark-variant mt-2">
                Every championship kit starts with a single idea. Upload your team logo, sketch, or jersey mockup below and send us your details for a free 3D proof.
              </p>
            </div>

            {/* LIVE CUSTOMIZER CONTROLS */}
            <div className={`bg-surface border border-outline ${
              edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
            } p-6 flex flex-col gap-5 shadow-sm`}>
              <h2 className="font-headline text-headline-sm uppercase text-on-surface">1. Customize Colors &amp; Roster Info</h2>

              {/* Colorway Presets */}
              <div>
                <span className="block font-label text-xs uppercase tracking-wider text-on-surface-variant mb-2">Preset Colorways</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {presetColorways.map((cw, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setBodyColor(cw.body);
                        setSleeveColor(cw.sleeves);
                        setSecondaryColor(cw.sec);
                        setAccentColor(cw.acc);
                        setCollarColor(cw.sec);
                      }}
                      className="p-2 rounded-xl border border-outline hover:border-athletic-red text-left transition-all text-xs font-label uppercase flex flex-col gap-1.5 bg-surface-container-low"
                    >
                      <div className="flex h-3 rounded-full overflow-hidden w-full">
                        <div style={{ backgroundColor: cw.body }} className="w-1/3 h-full"></div>
                        <div style={{ backgroundColor: cw.sec }} className="w-1/3 h-full"></div>
                        <div style={{ backgroundColor: cw.acc }} className="w-1/3 h-full"></div>
                      </div>
                      <span className="truncate text-[11px]">{cw.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Individual Color Pickers */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div>
                  <label className="block text-[11px] font-label uppercase text-on-surface-variant mb-1">Body Color</label>
                  <div className="flex items-center gap-2 border border-outline rounded-xl p-1 bg-surface-container-low">
                    <input type="color" value={bodyColor} onChange={(e) => setBodyColor(e.target.value)} className="w-6 h-6 rounded border-0 cursor-pointer" />
                    <span className="font-mono text-xs">{bodyColor}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-label uppercase text-on-surface-variant mb-1">Trim / Stripes</label>
                  <div className="flex items-center gap-2 border border-outline rounded-xl p-1 bg-surface-container-low">
                    <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="w-6 h-6 rounded border-0 cursor-pointer" />
                    <span className="font-mono text-xs">{secondaryColor}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-label uppercase text-on-surface-variant mb-1">Sleeve Color</label>
                  <div className="flex items-center gap-2 border border-outline rounded-xl p-1 bg-surface-container-low">
                    <input type="color" value={sleeveColor} onChange={(e) => setSleeveColor(e.target.value)} className="w-6 h-6 rounded border-0 cursor-pointer" />
                    <span className="font-mono text-xs">{sleeveColor}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-label uppercase text-on-surface-variant mb-1">Font Color</label>
                  <div className="flex items-center gap-2 border border-outline rounded-xl p-1 bg-surface-container-low">
                    <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-6 h-6 rounded border-0 cursor-pointer" />
                    <span className="font-mono text-xs">{textColor}</span>
                  </div>
                </div>
              </div>

              {/* Team Name, Number & Player Name */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="block text-xs font-label uppercase text-on-surface-variant mb-1">Team Name (Chest)</label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-outline bg-surface-container-low font-bold uppercase text-sm focus:border-athletic-red focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label uppercase text-on-surface-variant mb-1">Player Number</label>
                  <input
                    type="text"
                    maxLength={3}
                    value={playerNumber}
                    onChange={(e) => setPlayerNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-outline bg-surface-container-low font-mono font-bold text-sm focus:border-athletic-red focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label uppercase text-on-surface-variant mb-1">Player Name (Back)</label>
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-outline bg-surface-container-low font-bold uppercase text-sm focus:border-athletic-red focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* UPLOAD & TEAM QUOTE FORM */}
            <form onSubmit={handleSubmitQuote} className={`bg-surface border border-outline ${
              edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
            } p-6 flex flex-col gap-5 shadow-sm`}>
              {/* Image Upload Zone */}
              <div>
                <span className="block font-headline text-headline-sm uppercase text-on-surface mb-2">
                  2. Upload Your Team Crest / Logo
                </span>
                
                {!uploadedLogo ? (
                  <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-outline rounded-2xl p-6 text-center cursor-pointer bg-surface-container-low hover:border-athletic-red transition-colors">
                    <span className="material-symbols-outlined text-primary text-4xl" aria-hidden="true">cloud_upload</span>
                    <span className="font-label text-label-md uppercase text-on-surface">Click to Upload Image or Mockup</span>
                    <span className="font-body text-xs text-on-surface-variant">Supports PNG, JPG, SVG, AI, or PDF (Max 25MB)</span>
                    <input type="file" accept="image/*,.svg,.ai,.eps,.pdf" onChange={handleFileUpload} className="sr-only" />
                  </label>
                ) : (
                  <div className="p-3 rounded-2xl border border-outline bg-surface-container-low flex items-center justify-between gap-3 animate-fadeIn">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={uploadedLogo} alt="Uploaded logo" className="w-12 h-12 rounded-xl object-contain border border-outline bg-primary-black shrink-0 p-1" />
                      <div className="min-w-0">
                        <p className="font-label text-label-sm text-on-surface truncate">{uploadedFileName || 'team-logo.png'}</p>
                        <p className="font-body text-xs text-green-600 font-semibold">Mounted on jersey chest preview</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveUpload}
                      className="w-8 h-8 rounded-full border border-outline flex items-center justify-center hover:border-athletic-red hover:text-athletic-red shrink-0"
                    >
                      <span className="material-symbols-outlined text-sm">close</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Customer & Team Details */}
              <div className="flex flex-col gap-4">
                <h2 className="font-headline text-headline-sm uppercase text-on-surface">3. Team Contact &amp; Production Details</h2>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-xs uppercase text-on-surface-variant">Your Name / Team Name</span>
                    <input
                      type="text"
                      required
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                      placeholder="e.g. Coach Marcus · Metro 7v7"
                      className="rounded-xl border border-outline px-3.5 py-2.5 text-sm bg-surface-container-low focus:border-athletic-red focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-xs uppercase text-on-surface-variant">Email or WhatsApp</span>
                    <input
                      type="text"
                      required
                      value={custContact}
                      onChange={(e) => setCustContact(e.target.value)}
                      placeholder="coach@team.com or +1..."
                      className="rounded-xl border border-outline px-3.5 py-2.5 text-sm bg-surface-container-low focus:border-athletic-red focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-xs uppercase text-on-surface-variant">Selected Product Style</span>
                    <select
                      value={custProduct}
                      onChange={(e) => setCustProduct(e.target.value)}
                      className="rounded-xl border border-outline px-3.5 py-2.5 text-sm bg-surface-container-low focus:border-athletic-red focus:outline-none cursor-pointer"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                      <option value="Full Custom Team Kit">Full Custom Team Kit</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-xs uppercase text-on-surface-variant">Estimated Quantity</span>
                    <input
                      type="number"
                      min="10"
                      value={custQty}
                      onChange={(e) => setCustQty(parseInt(e.target.value) || 10)}
                      className="rounded-xl border border-outline px-3.5 py-2.5 font-mono text-sm bg-surface-container-low focus:border-athletic-red focus:outline-none"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-xs uppercase text-on-surface-variant">Message / Roster Notes</span>
                  <textarea
                    rows="3"
                    value={custMessage}
                    onChange={(e) => setCustMessage(e.target.value)}
                    placeholder="Share player names/numbers, size breakdown, PMS colors, or any tournament deadlines..."
                    className="rounded-xl border border-outline px-3.5 py-2.5 text-sm bg-surface-container-low focus:border-athletic-red focus:outline-none"
                  ></textarea>
                </label>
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
                  disabled={submitting || uploadingLogo}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:bg-dark-red disabled:opacity-60 transition-all shadow-md"
                >
                  <span className="material-symbols-outlined text-sm">send</span>
                  <span>{submitting ? 'Saving 3D Proof...' : 'Submit for Free 3D Proof'}</span>
                </button>

                {waDigits && (
                  <a
                    href={`https://wa.me/${waDigits}?text=${encodeURIComponent(`Hello ${settings.site_name || 'Snowtop Sports'}! I designed a jersey in the 3D Customizer: Team ${teamName}, Product: ${custProduct}, Qty: ${custQty}. Please send me a proof.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3.5 rounded-full border border-whatsapp-green text-whatsapp-green font-label text-label-md uppercase tracking-wider hover:bg-whatsapp-green hover:text-black transition-all text-center flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-sm">chat</span>
                    <span>WhatsApp Proof</span>
                  </a>
                )}
              </div>

              {/* Success Notification */}
              {submittedRequest && (
                <div className="p-4 rounded-2xl bg-green-500/10 border border-green-500/40 text-green-700 animate-fadeIn flex items-center gap-3">
                  <span className="material-symbols-outlined text-2xl">task_alt</span>
                  <div>
                    <h4 className="font-headline uppercase text-sm font-bold">
                      Request Saved ({submittedRequest.request_number})!
                    </h4>
                    <p className="text-xs">
                      Your 3D customizer colors, logo, and roster notes are now in our production database for {submittedRequest.customer_name}.
                    </p>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
