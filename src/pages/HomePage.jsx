import React, { useState, useEffect, useRef } from 'react';

export default function HomePage({
  onNavigate,
  onSelectProduct,
  categories = [],
  products = [],
  heroCards = [],
  runwayKits = [],
  exploreCategories = [],
  testimonials = [],
  settings = {},
  edition = 'standard'
}) {
  const heroList = heroCards;
  const runwayList = runwayKits;
  const exploreList = exploreCategories;
  const testimonialList = testimonials;
  const carouselProducts = products.some((p) => p.show_in_carousel !== false)
    ? products.filter((p) => p.show_in_carousel !== false)
    : products;

  const trustBadges = [
    { icon: 'verified', label: settings.factory_badge || 'Custom Teamwear Manufacturer' },
    { icon: 'view_in_ar', label: settings.proofs_badge || 'Free 3D Proofs' },
    { icon: 'schedule', label: settings.turnaround_badge ? `${settings.turnaround_badge} Production` : '7-10 Day Production' },
    { icon: 'fact_check', label: 'Strict Quality Control' },
    { icon: 'public', label: settings.worldwide_shipping ? 'International Shipping' : 'Worldwide Delivery' }
  ];
  // 3D Carousel State
  const [heroIndex, setHeroIndex] = useState(0);
  const [isBackView, setIsBackView] = useState(false);
  const [isAutoPlayEnabled, setIsAutoPlayEnabled] = useState(true);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 639px)');
    const syncViewport = () => setIsMobileViewport(mq.matches);
    syncViewport();
    mq.addEventListener('change', syncViewport);
    return () => mq.removeEventListener('change', syncViewport);
  }, []);

  // 3D Athlete Fashion Runway State (Section 2 below Sport Categories)
  const RUNWAY_SLOTS = [-2, -1, 0, 1, 2];
  const [rgCenterIdx, setRgCenterIdx] = useState(1);
  const [rgPaused, setRgPaused] = useState(false);
  const runwayStageRef = useRef(null);
  const slotRefs = useRef([]);
  const slotImgRefs = useRef([]);
  const slotShadowRefs = useRef([]);
  const rgPausedRef = useRef(false);
  const rgCenterRef = useRef(1);
  const stepFloatRef = useRef(1);
  const phaseMsRef = useRef(0);
  const manualAnimRef = useRef(null);
  const lastFloorRef = useRef(-999);
  const renderRunwayRef = useRef(() => {});

  // Sport categories drawer & edge-to-edge marquee state
  const [activeSportId, setActiveSportId] = useState(null);
  const catTrackRef = useRef(null);
  const catXRef = useRef(0);
  const isCatHoveredRef = useRef(false);
  const activeSportRef = useRef(null);

  // Our Products continuous inline conveyor state (20 cards moving inline)
  const [isGearAutoPlay, setIsGearAutoPlay] = useState(true);
  const gearTrackRef = useRef(null);
  const gearXRef = useRef(0);
  const gearManualRef = useRef(null);
  const isGearAutoPlayRef = useRef(true);
  const isGearHoveredRef = useRef(false);

  const totalHero = heroList.length;
  const safeHeroIdx = totalHero > 0 ? heroIndex % totalHero : 0;
  const activeHero = heroList[safeHeroIdx] || { name: '', tag: '', front_img: '', back_img: '' };

  const totalRunway = runwayList.length;
  const safeRunwayIdx = totalRunway > 0 ? rgCenterIdx % totalRunway : 0;
  const activeRashguard = runwayList[safeRunwayIdx] || {
    series_label: '7V7 ARENA SERIES',
    pill_label: '',
    swatch_bg: '#E50914',
    title: '',
    description: '',
    fabric: '',
    fit_profile: 'Pro Second-Skin 7v7 Fit',
    stitching: '4-Needle Reinforced Flatlock',
    color: '',
    target_category: '',
    image: '',
    alt_text: ''
  };
  const runwayFingerprint = runwayList
    .map((k) => `${k.id || ''}:${k.image || ''}:${k.title || ''}:${k.pill_label || ''}`)
    .join('|');
  const runwayListRef = useRef(runwayList);
  runwayListRef.current = runwayList;

  useEffect(() => {
    rgPausedRef.current = rgPaused;
  }, [rgPaused]);

  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const rotateToKit = (targetIdx) => {
    const total = runwayListRef.current.length;
    if (!total) return;
    if (targetIdx === rgCenterRef.current && !manualAnimRef.current) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      rgCenterRef.current = targetIdx;
      setRgCenterIdx(targetIdx);
      stepFloatRef.current = targetIdx;
      lastFloorRef.current = -999;
      renderRunwayRef.current(targetIdx);
      return;
    }

    const currentFloat = stepFloatRef.current;
    const roundedCurrent = Math.round(currentFloat);
    const currentKitMod = ((roundedCurrent % total) + total) % total;
    const diff = (targetIdx - currentKitMod + total) % total;
    const signedSteps = diff > total / 2 ? diff - total : diff;
    const targetFloat = roundedCurrent + signedSteps;

    rgCenterRef.current = targetIdx;
    setRgCenterIdx(targetIdx);
    phaseMsRef.current = 0;
    manualAnimRef.current = {
      startFloat: currentFloat,
      targetFloat,
      startTime: performance.now(),
      duration: 750
    };
  };

  // Infinite Sequential 3D Athlete Runway Conveyor (60fps RAF Driven)
  useEffect(() => {
    const list = runwayListRef.current;
    const total = list.length;
    if (!total) return undefined;

    const PAUSE_MS = 1400;
    const SLIDE_MS = 950;
    const STEP_MS = PAUSE_MS + SLIDE_MS;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    list.forEach((kit) => {
      if (kit.image) {
        const preload = new Image();
        preload.src = kit.image;
      }
    });

    const assignSlotImages = (floorStep) => {
      const currentList = runwayListRef.current;
      const curTotal = currentList.length;
      if (!curTotal) return;
      RUNWAY_SLOTS.forEach((relOffset, slotIdx) => {
        const kitIdx = ((floorStep + relOffset) % curTotal + curTotal) % curTotal;
        const kit = currentList[kitIdx];
        const slotEl = slotRefs.current[slotIdx];
        const imgEl = slotImgRefs.current[slotIdx];
        if (slotEl) {
          slotEl.dataset.kitIdx = String(kitIdx);
          slotEl.setAttribute('aria-label', kit.title);
        }
        if (imgEl && (imgEl.dataset.idx !== String(kitIdx) || imgEl.dataset.imgSrc !== kit.image)) {
          imgEl.src = kit.image;
          imgEl.alt = kit.alt_text || kit.title;
          imgEl.dataset.idx = String(kitIdx);
          imgEl.dataset.imgSrc = kit.image || '';
        }
      });
    };

    const renderRunwayFrame = (stepFloat) => {
      const curTotal = runwayListRef.current.length;
      if (!curTotal) return;
      const floorStep = Math.floor(stepFloat);
      const frac = stepFloat - floorStep;
      const stageEl = runwayStageRef.current;
      const width = stageEl ? stageEl.clientWidth : 640;
      const isCompactStage = width < 320;
      const isNarrow = width < 640;
      const spacing = isCompactStage
        ? Math.round(width * 0.275)
        : isNarrow
          ? Math.round(width * 0.265)
          : Math.min(285, Math.round(width * 0.32));

      if (lastFloorRef.current !== floorStep) {
        lastFloorRef.current = floorStep;
        assignSlotImages(floorStep);
      }

      RUNWAY_SLOTS.forEach((rel, slotIdx) => {
        const relOffset = rel - frac;
        const x = relOffset * spacing;
        const dist = Math.abs(relOffset);
        const scale = isCompactStage
          ? Math.max(0.55, 0.94 - dist * 0.28)
          : isNarrow
            ? Math.max(0.58, 0.96 - dist * 0.30)
            : Math.max(0.68, 1.06 - dist * 0.24);
        const opacity = curTotal === 1 && rel !== 0
          ? 0
          : dist >= 1.85 ? 0 : Math.max(0, 1 - Math.max(0, dist - 0.85) * 1.15);
        const zIndex = Math.round(30 - dist * 8);

        const slotEl = slotRefs.current[slotIdx];
        const shadowEl = slotShadowRefs.current[slotIdx];
        if (slotEl) {
          slotEl.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) scale(${scale.toFixed(3)})`;
          slotEl.style.opacity = opacity.toFixed(3);
          slotEl.style.zIndex = String(zIndex);
          slotEl.style.pointerEvents = opacity > 0.15 ? 'auto' : 'none';
        }
        if (shadowEl) {
          const glowAlpha = Math.max(0.14, 0.30 - dist * 0.08).toFixed(2);
          shadowEl.style.background = `radial-gradient(ellipse at center, rgba(0,0,0,0.92) 0%, rgba(229,9,20,${glowAlpha}) 52%, transparent 78%)`;
        }
      });

      if (!manualAnimRef.current) {
        const activeIdx = ((floorStep + (frac > 0.5 ? 1 : 0)) % curTotal + curTotal) % curTotal;
        if (activeIdx !== rgCenterRef.current) {
          rgCenterRef.current = activeIdx;
          setRgCenterIdx(activeIdx);
        }
      }
    };

    renderRunwayRef.current = renderRunwayFrame;
    lastFloorRef.current = -999;
    stepFloatRef.current = Math.min(1, total - 1);
    rgCenterRef.current = Math.min(1, total - 1);
    setRgCenterIdx(rgCenterRef.current);
    renderRunwayFrame(stepFloatRef.current);

    const handleResize = () => renderRunwayFrame(stepFloatRef.current);
    window.addEventListener('resize', handleResize);

    if (prefersReduced || total <= 1) {
      return () => window.removeEventListener('resize', handleResize);
    }

    let prevNow = performance.now();
    let rafId = null;

    const tick = (now) => {
      const dt = Math.min(100, Math.max(0, now - prevNow));
      prevNow = now;

      if (manualAnimRef.current) {
        const anim = manualAnimRef.current;
        const progress = Math.min(1, (now - anim.startTime) / anim.duration);
        const current = anim.startFloat + (anim.targetFloat - anim.startFloat) * easeInOutCubic(progress);
        stepFloatRef.current = current;
        renderRunwayFrame(current);

        if (progress >= 1) {
          const settledKit = ((Math.round(anim.targetFloat) % total) + total) % total;
          stepFloatRef.current = settledKit;
          phaseMsRef.current = 0;
          manualAnimRef.current = null;
          lastFloorRef.current = -999;
          renderRunwayFrame(settledKit);
        }
      } else if (!rgPausedRef.current) {
        phaseMsRef.current += dt;
        while (phaseMsRef.current >= STEP_MS) {
          phaseMsRef.current -= STEP_MS;
          const nextStep = (Math.floor(stepFloatRef.current) + 1) % total;
          stepFloatRef.current = nextStep;
        }

        const pauseFrac = PAUSE_MS / STEP_MS;
        const stepProgress = phaseMsRef.current / STEP_MS;
        const frac =
          stepProgress > pauseFrac
            ? easeInOutCubic((stepProgress - pauseFrac) / (1 - pauseFrac))
            : 0;
        const baseInt = Math.floor(stepFloatRef.current);
        stepFloatRef.current = baseInt + frac;
        renderRunwayFrame(stepFloatRef.current);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [totalRunway, runwayFingerprint]);

  // Auto-advance hero 3D carousel cards continuously one after another
  useEffect(() => {
    if (!isAutoPlayEnabled || isBackView || totalHero <= 1) return undefined;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % totalHero);
    }, 2400);
    return () => clearInterval(timer);
  }, [isAutoPlayEnabled, isBackView, totalHero, heroIndex]);

  useEffect(() => {
    isGearAutoPlayRef.current = isGearAutoPlay;
  }, [isGearAutoPlay]);

  useEffect(() => {
    activeSportRef.current = activeSportId;
  }, [activeSportId]);

  // Continuous 60fps right-to-left marquee across Sport Categories
  useEffect(() => {
    if (!categories.length) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const CAT_SPEED_PX = 48;
    let prevNow = performance.now();
    let rafId = null;

    const tickCat = (now) => {
      const dt = Math.min(80, Math.max(0, now - prevNow));
      prevNow = now;
      const trackEl = catTrackRef.current;

      if (trackEl) {
        const firstClone = trackEl.children[categories.length];
        const cycleSpan = firstClone ? firstClone.offsetLeft : trackEl.scrollWidth / 3;
        if (cycleSpan > 0 && !isCatHoveredRef.current && !activeSportRef.current) {
          let nextX = catXRef.current + (dt / 1000) * CAT_SPEED_PX;
          if (nextX >= cycleSpan) nextX -= cycleSpan;
          catXRef.current = nextX;
        }
        trackEl.style.transform = `translate3d(-${catXRef.current.toFixed(1)}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(tickCat);
    };

    rafId = requestAnimationFrame(tickCat);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [categories.length]);

  // Continuous 60fps inline horizontal marquee across Our Products cards
  useEffect(() => {
    if (!carouselProducts.length) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const SPEED_PX_PER_SEC = 58;
    let prevNow = performance.now();
    let rafId = null;

    const tickGear = (now) => {
      const dt = Math.min(80, Math.max(0, now - prevNow));
      prevNow = now;
      const trackEl = gearTrackRef.current;

      if (trackEl) {
        const firstClone = trackEl.children[carouselProducts.length];
        const halfWidth = firstClone ? firstClone.offsetLeft : (trackEl.scrollWidth + 20) / 2;
        if (halfWidth > 0) {
          if (gearManualRef.current) {
            const anim = gearManualRef.current;
            const t = Math.min(1, (now - anim.startTime) / anim.duration);
            const eased = 1 - Math.pow(1 - t, 3);
            let nextX = anim.startX + anim.delta * eased;
            nextX = ((nextX % halfWidth) + halfWidth) % halfWidth;
            gearXRef.current = nextX;
            if (t >= 1) gearManualRef.current = null;
          } else if (isGearAutoPlayRef.current && !isGearHoveredRef.current) {
            let nextX = gearXRef.current + (dt / 1000) * SPEED_PX_PER_SEC;
            if (nextX >= halfWidth) nextX -= halfWidth;
            gearXRef.current = nextX;
          }
          trackEl.style.transform = `translate3d(-${gearXRef.current.toFixed(1)}px, 0, 0)`;
        }
      }

      rafId = requestAnimationFrame(tickGear);
    };

    rafId = requestAnimationFrame(tickGear);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [carouselProducts.length]);

  const shiftGearInline = (direction) => {
    const cardStep = typeof window !== 'undefined' && window.innerWidth < 640 ? 280 : 310;
    gearManualRef.current = {
      startX: gearXRef.current,
      delta: direction * cardStep,
      startTime: performance.now(),
      duration: 360
    };
  };

  const handlePrevHero = () => {
    if (!totalHero) return;
    setIsBackView(false);
    setHeroIndex((prev) => (prev - 1 + totalHero) % totalHero);
  };

  const handleNextHero = () => {
    if (!totalHero) return;
    setIsBackView(false);
    setHeroIndex((prev) => (prev + 1) % totalHero);
  };

  const activeCategory = categories.find((c) => c.id === activeSportId);

  return (
    <div className="flex-1">
      {/* HERO SECTION: STADIUM 3D JERSEY CAROUSEL */}
      <section className="relative bg-surface-dark text-on-surface-dark overflow-x-clip border-b border-outline-dark">
        {/* Subtle Crimson Stadium Rim Lighting */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-primary-black via-surface-dark to-surface-dark-container"></div>
        <div className="absolute -right-24 top-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full bg-athletic-red/15 blur-3xl pointer-events-none"></div>

        <div className="relative w-full px-2.5 sm:px-5 lg:px-8 pt-4 pb-6 sm:pt-8 sm:pb-10 md:py-20 grid grid-cols-12 gap-2.5 sm:gap-6 lg:gap-12 items-center">
          {/* Left: Brand Label, Headline, Copy, Dual CTAs */}
          <div className="col-span-6 flex flex-col items-start gap-2 sm:gap-5 min-w-0">
            <div className="inline-flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-surface-dark-elevated border border-outline-dark max-w-full">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-athletic-red shrink-0" aria-hidden="true"></span>
              <span className="font-label text-[6.5px] sm:text-label-sm uppercase tracking-normal sm:tracking-widest text-on-surface-dark whitespace-nowrap">
                CUSTOM PERFORMANCE TEAMWEAR
              </span>
            </div>

            <h1 className="font-display text-[19px] leading-[21px] sm:text-display-xl-mobile md:text-display-xl uppercase text-on-surface-dark text-balance sm:leading-none">
              BUILT FOR THE GAME. <span className="text-athletic-red">DESIGNED TO STAND OUT.</span>
            </h1>

            <p className="font-body text-[9.5px] leading-[13px] sm:text-body-lg text-on-surface-dark-variant max-w-prose text-pretty">
              Factory-direct sublimated jerseys, 7v7 football uniforms, compression gear, and complete team kits engineered with pro-grade moisture-wicking fabrics and fade-proof ink.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-1.5 sm:gap-4 pt-1 sm:pt-2 w-full sm:w-auto">
              <button 
                onClick={() => onNavigate('customizer')}
                className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-7 py-2 sm:py-3.5 ${
                  edition === 'rounded-red' ? 'rounded-xl sm:rounded-2xl shadow-[0_0_20px_rgba(229,9,20,0.4)]' : 'rounded-full'
                } bg-primary text-on-primary font-label text-[9.5px] sm:text-label-md md:text-label-lg uppercase tracking-wider transition-all duration-state-change hover:bg-dark-red hover:scale-105`}
              >
                <span>START YOUR TEAM ORDER</span>
              </button>
              
              <button 
                onClick={() => onNavigate('catalog', { category: 'All Sports', subcategory: '', search: '' })}
                className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-7 py-2 sm:py-3.5 ${
                  edition === 'rounded-red' ? 'rounded-xl sm:rounded-2xl' : 'rounded-full'
                } bg-surface-dark-elevated text-on-surface-dark border border-outline-dark font-label text-[9.5px] sm:text-label-md md:text-label-lg uppercase tracking-wider transition-all duration-state-change hover:border-athletic-red hover:text-athletic-red`}
              >
                <span>EXPLORE CATALOGUE</span>
              </button>
            </div>

            <div className="pt-2 sm:pt-4 grid grid-cols-3 gap-1.5 sm:gap-6 border-t border-outline-dark w-full max-w-lg">
              <div>
                <p className="font-mono text-[10px] leading-tight sm:text-title-md md:text-title-lg tabular-nums text-on-surface-dark">
                  {settings.turnaround_badge || '7-10 DAYS'}
                </p>
                <p className="font-body text-[8px] leading-tight sm:text-body-sm text-on-surface-dark-variant">Turnaround</p>
              </div>
              <div>
                <p className="font-mono text-[10px] leading-tight sm:text-title-md md:text-title-lg tabular-nums text-on-surface-dark">
                  {settings.proofs_badge || 'FREE 3D'}
                </p>
                <p className="font-body text-[8px] leading-tight sm:text-body-sm text-on-surface-dark-variant">Uniform Proofs</p>
              </div>
              <div>
                <p className="font-mono text-[10px] leading-tight sm:text-title-md md:text-title-lg tabular-nums text-on-surface-dark">
                  {settings.min_order_badge || '10+ KITS'}
                </p>
                <p className="font-body text-[8px] leading-tight sm:text-body-sm text-on-surface-dark-variant">
                  {settings.factory_badge || 'Factory Direct'}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Interactive 3D Perspective Jersey Carousel */}
          <div className="col-span-6 flex flex-col items-center w-full min-w-0">
            <div
              className="w-full bg-primary-black/80 backdrop-blur-xl p-2 sm:p-5 md:p-6 rounded-2xl sm:rounded-3xl border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.85)] relative overflow-clip"
            >
              {/* Ambient Red Stadium Glow & Spotlight */}
              <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-dark-red/40 via-primary-black/90 to-primary-black pointer-events-none"></div>
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-0 w-36 h-36 sm:w-64 sm:h-64 rounded-full bg-athletic-red/20 blur-3xl pointer-events-none"></div>

              <div className="relative z-10 flex flex-col items-center">
                {/* 3D Stacked Carousel Stage */}
                <div className="carousel-3d-stage relative w-full h-[185px] sm:h-[360px] md:h-[420px] flex items-center justify-center select-none">
                  {/* Subtle Stadium Floor Reflection Ellipse */}
                  <div className="absolute bottom-1 sm:bottom-2 left-1/2 -translate-x-1/2 w-28 sm:w-48 md:w-56 h-4 sm:h-6 rounded-full bg-athletic-red/25 blur-xl pointer-events-none"></div>

                  {heroList.map((item, idx) => {
                    const offset = (idx - safeHeroIdx + totalHero) % totalHero;
                    let transformStyle = '';
                    let zClass = '';
                    let opacityClass = '';

                    if (offset === 0) {
                      transformStyle = isBackView
                        ? 'translate3d(0, 0, 60px) scale(1) rotateY(180deg)'
                        : 'translate3d(0, 0, 60px) scale(1) rotateY(0deg)';
                      zClass = 'z-30';
                      opacityClass = 'opacity-100';
                    } else if (offset === 1) {
                      transformStyle = isMobileViewport
                        ? 'translate3d(40%, 4px, 0px) scale(0.72) rotateY(-12deg)'
                        : 'translate3d(42%, 6px, 0px) scale(0.84) rotateY(-14deg)';
                      zClass = 'z-20';
                      opacityClass = isMobileViewport ? 'opacity-65' : 'opacity-70';
                    } else if (offset === totalHero - 1) {
                      transformStyle = isMobileViewport
                        ? 'translate3d(-40%, 4px, 0px) scale(0.72) rotateY(12deg)'
                        : 'translate3d(-42%, 6px, 0px) scale(0.84) rotateY(14deg)';
                      zClass = 'z-20';
                      opacityClass = isMobileViewport ? 'opacity-65' : 'opacity-70';
                    } else {
                      transformStyle = 'translate3d(0, 18px, -40px) scale(0.68)';
                      zClass = 'z-10';
                      opacityClass = 'opacity-0 pointer-events-none';
                    }

                    const isActive = offset === 0;
                    const isFlippedActive = isActive && isBackView;
                    const imgSrc = isFlippedActive ? (item.back_img || item.front_img) : item.front_img;

                    return (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Select ${item.name}`}
                        onClick={() => {
                          if (isActive) {
                            setIsBackView(!isBackView);
                          } else {
                            setIsBackView(false);
                            setHeroIndex(idx);
                          }
                        }}
                        style={{
                          transform: transformStyle,
                          transitionDuration: '520ms'
                        }}
                        className={`jersey-card-3d group absolute w-[94px] sm:w-64 md:w-72 h-[146px] sm:h-[350px] md:h-[385px] rounded-2xl sm:rounded-3xl overflow-hidden border ${
                          isActive
                            ? 'border-athletic-red/90 shadow-[0_24px_60px_-8px_rgba(229,9,20,0.45),0_0_0_1px_rgba(255,255,255,0.16)]'
                            : 'border-white/15 shadow-2xl'
                        } bg-surface-dark-elevated transition-all ease-[cubic-bezier(0.22,1,0.36,1)] ${zClass} ${opacityClass} text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-athletic-red`}
                      >
                        <img
                          src={imgSrc}
                          alt={item.name}
                          style={{ transform: isFlippedActive ? 'rotateY(180deg)' : 'none' }}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />

                        {/* Frosted Glass Edge Highlight & Specular Sheen */}
                        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.16] via-transparent to-black/30 pointer-events-none"></div>
                        <div className="absolute inset-0 rounded-2xl sm:rounded-3xl ring-1 ring-inset ring-white/20 pointer-events-none"></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-primary-black/95 via-primary-black/25 to-transparent pointer-events-none"></div>

                        {/* Animated Glass Light Sweep on Active Card */}
                        {isActive && (
                          <div className="card-glass-sheen absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"></div>
                        )}

                        {/* Top-Right Frosted Glass View Indicator */}
                        {isActive && (
                          <div
                            style={{ transform: isFlippedActive ? 'rotateY(180deg)' : 'none' }}
                            className="absolute top-1.5 right-1.5 sm:top-3.5 sm:right-3.5 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/20 flex items-center gap-1 sm:gap-1.5 shadow-lg pointer-events-none"
                          >
                            <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-athletic-red animate-pulse"></span>
                            <span className="font-mono text-[7px] sm:text-[10px] uppercase tracking-widest text-white/90">
                              {isFlippedActive ? 'BACK' : 'FRONT'}
                            </span>
                          </div>
                        )}

                        {/* Frosted Glass Bottom HUD Panel */}
                        <div
                          style={{ transform: isFlippedActive ? 'rotateY(180deg)' : 'none' }}
                          className={`absolute bottom-1.5 left-1.5 right-1.5 sm:bottom-3.5 sm:left-3.5 sm:right-3.5 rounded-xl sm:rounded-2xl px-2 py-1 sm:px-3.5 sm:py-3 border transition-all duration-300 ${
                            isActive
                              ? 'opacity-100 bg-black/50 backdrop-blur-xl border-white/20 border-t-white/30 shadow-[0_8px_32px_rgba(0,0,0,0.65)]'
                              : 'opacity-0 sm:opacity-100 bg-black/45 backdrop-blur-md border-white/10'
                          }`}
                        >
                          <span className="inline-block px-1.5 py-0.5 sm:px-2.5 rounded-full bg-athletic-red/90 backdrop-blur-sm border border-white/20 text-on-primary font-label text-[6.5px] sm:text-label-sm uppercase tracking-normal sm:tracking-wider mb-0.5 sm:mb-1.5 shadow-[0_0_12px_rgba(229,9,20,0.45)] max-w-full truncate">
                            {item.tag}
                          </span>
                          <p className="font-headline text-[10px] sm:text-headline-sm uppercase text-white tracking-wide leading-tight drop-shadow line-clamp-2">
                            {item.name}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Frosted Glass Carousel Controls (Clean Responsive Single/Two-Row Without Overlap) */}
                <div className="mt-2 sm:mt-4 w-full max-w-md flex flex-col gap-1 sm:gap-2 bg-white/[0.06] backdrop-blur-xl border border-white/15 rounded-xl sm:rounded-full px-2 py-1.5 sm:px-3.5 sm:py-2 shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
                  <div className="flex sm:hidden items-center justify-center w-full pb-1 border-b border-white/10">
                    <span className="font-label text-[7px] uppercase tracking-normal text-on-surface-dark truncate max-w-full">
                      {activeHero.name} ({isBackView ? 'Back' : 'Front'})
                    </span>
                  </div>

                  <div className="w-full flex items-center justify-between gap-1 sm:gap-2 min-w-0">
                    <button
                      type="button"
                      aria-label="Previous jersey"
                      onClick={handlePrevHero}
                      className="w-5 h-5 sm:w-8 sm:h-8 rounded-full bg-black/40 border border-white/15 text-on-surface-dark inline-flex items-center justify-center hover:border-athletic-red hover:text-athletic-red transition-colors duration-state-change shrink-0"
                    >
                      <span className="material-symbols-outlined text-xs sm:text-title-md" aria-hidden="true">chevron_left</span>
                    </button>

                    <div className="flex flex-col items-center gap-0.5 sm:gap-1 flex-1 min-w-0">
                      <span className="hidden sm:block font-label text-label-sm uppercase tracking-wider text-on-surface-dark truncate max-w-full">
                        {activeHero.name} ({isBackView ? 'Back' : 'Front'})
                      </span>
                      <div className="flex items-center gap-1 sm:gap-1.5">
                        {heroList.map((_, dotIdx) => (
                          <button
                            key={dotIdx}
                            type="button"
                            onClick={() => {
                              setIsBackView(false);
                              setHeroIndex(dotIdx);
                            }}
                            aria-label={`Slide ${dotIdx + 1}`}
                            className={`h-1 sm:h-1.5 rounded-full transition-all duration-300 ${
                              safeHeroIdx === dotIdx ? 'w-3 sm:w-6 bg-athletic-red shadow-[0_0_8px_rgba(229,9,20,0.8)]' : 'w-1 sm:w-2 bg-white/25 hover:bg-white/50'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={isAutoPlayEnabled ? 'Pause auto rotation' : 'Resume auto rotation'}
                        onClick={() => setIsAutoPlayEnabled(!isAutoPlayEnabled)}
                        title={isAutoPlayEnabled ? 'Pause auto-slide' : 'Play auto-slide'}
                        className="w-5 h-5 sm:w-8 sm:h-8 rounded-full bg-black/40 border border-white/15 text-on-surface-dark inline-flex items-center justify-center hover:border-athletic-red hover:text-athletic-red transition-colors"
                      >
                        <span className="material-symbols-outlined text-[11px] sm:text-sm" aria-hidden="true">
                          {isAutoPlayEnabled && !isBackView ? 'pause' : 'play_arrow'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsBackView(!isBackView)}
                        className={`px-1.5 py-0.5 sm:px-3 sm:py-1.5 rounded-full border font-label text-[8px] sm:text-label-sm uppercase transition-colors ${
                          isBackView
                            ? 'bg-athletic-red border-athletic-red text-pure-white'
                            : 'bg-black/40 border-white/15 text-on-surface-dark hover:border-athletic-red'
                        }`}
                      >
                        Flip
                      </button>
                      <button
                        type="button"
                        aria-label="Next jersey"
                        onClick={handleNextHero}
                        className="w-5 h-5 sm:w-8 sm:h-8 rounded-full bg-black/40 border border-white/15 text-on-surface-dark inline-flex items-center justify-center hover:border-athletic-red hover:text-athletic-red transition-colors duration-state-change"
                      >
                        <span className="material-symbols-outlined text-xs sm:text-title-md" aria-hidden="true">chevron_right</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SPORTS CATEGORY BAR (Full-Width Right-to-Left Auto-Scrolling Ticker) */}
      <section id="sports-showcase" aria-label="Sport categories" className="bg-primary-black text-on-surface-dark py-4 md:py-5 border-b border-outline-dark overflow-x-clip">
        <div
          className="w-full overflow-x-clip py-1"
          onMouseEnter={() => {
            isCatHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isCatHoveredRef.current = false;
          }}
        >
          {/* Single-Line Continuous Right-to-Left Category Options */}
          <div
            ref={catTrackRef}
            role="tablist"
            aria-label="Sport categories"
            className="flex flex-nowrap items-center gap-3 will-change-transform"
          >
            {(categories.length > 0 ? [...categories, ...categories, ...categories] : []).map((cat, idx) => {
              const isActive = cat.id === activeSportId;
              const copyIdx = Math.floor(idx / Math.max(1, categories.length));
              return (
                <button
                  key={`${cat.id}-set${copyIdx}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-category-pill={copyIdx === 0 ? 'primary' : 'clone'}
                  onClick={() => setActiveSportId(isActive ? null : cat.id)}
                  className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 pl-2 pr-4 py-2 rounded-full border font-label text-label-sm uppercase tracking-wider transition-all duration-state-change ${
                    isActive
                      ? 'bg-primary text-on-primary border-athletic-red shadow-[0_0_16px_rgba(229,9,20,0.3)]'
                      : 'bg-surface-dark-elevated text-on-surface-dark border-outline-dark hover:border-athletic-red'
                  }`}
                >
                  {cat.image && (
                    <img src={cat.image} alt="" className="w-6 h-6 rounded-full object-cover border border-primary-black/40 shrink-0" />
                  )}
                  <span>{cat.name}</span>
                  <span className="material-symbols-outlined text-title-sm shrink-0" aria-hidden="true">
                    {isActive ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Expandable Subcategories Panel (Opens on Click) */}
        {activeCategory && (
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="mt-4 rounded-3xl border border-outline-dark bg-surface-dark-elevated p-5 md:p-6 animate-fadeIn">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-4 border-b border-outline-dark">
                <div className="flex items-center gap-4">
                  {activeCategory.image && (
                    <img 
                      src={activeCategory.image} 
                      alt={activeCategory.name} 
                      className="w-16 h-16 rounded-2xl object-cover border border-outline-dark shrink-0" 
                    />
                  )}
                  <div>
                    <p className="font-label text-label-sm uppercase tracking-widest text-primary-container">SUBCATEGORIES</p>
                    <h3 className="font-headline text-headline-sm uppercase text-on-surface-dark">{activeCategory.name}</h3>
                    <p className="font-body text-body-sm text-on-surface-dark-variant">{activeCategory.caption || activeCategory.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => onNavigate('catalog', { category: activeCategory.name })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md uppercase hover:bg-dark-red transition-colors duration-state-change"
                  >
                    <span>Explore Category</span>
                    <span className="material-symbols-outlined text-title-sm" aria-hidden="true">arrow_forward</span>
                  </button>
                  <button 
                    type="button" 
                    aria-label="Close subcategories" 
                    onClick={() => setActiveSportId(null)}
                    className="w-9 h-9 rounded-full border border-outline-dark text-on-surface-dark inline-flex items-center justify-center hover:border-athletic-red hover:text-primary-container transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {(activeCategory.subcategories || []).map((sub, sIdx) => {
                  const subName = typeof sub === 'string' ? sub : sub.name;
                  return (
                    <button
                      key={sub.id || sIdx}
                      onClick={() => onNavigate('catalog', { category: activeCategory.name, subcategory: subName })}
                      className="group flex items-center justify-between p-3.5 rounded-2xl bg-surface-dark border border-outline-dark hover:border-athletic-red transition-colors text-left"
                    >
                      <span className="font-label text-label-md uppercase text-on-surface-dark group-hover:text-athletic-red transition-colors">
                        {subName}
                      </span>
                      <span className="material-symbols-outlined text-on-surface-dark-variant group-hover:text-athletic-red group-hover:translate-x-1 transition-all">
                        arrow_forward
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3D ATHLETE FASHION RUNWAY SHOWCASE */}
      <section
        id="rashguard-carousel-section"
        className="relative bg-surface-dark text-on-surface-dark py-6 sm:py-10 md:py-24 border-b border-outline-dark overflow-x-clip"
      >
        <div className="relative z-10 w-full px-2.5 sm:px-5 lg:px-6">
          <div className="w-full grid grid-cols-12 gap-2 sm:gap-4 items-center">
            {/* Left: Stitch 3D Athlete Fashion Runway Stage (Flush Left, Centered Internally) */}
            <div className="col-span-6 relative min-h-[245px] sm:min-h-[500px] md:min-h-[600px] flex flex-col justify-between items-center overflow-clip">
              {/* Dramatic Studio Spotlight & Depth (Smoothly Feathered) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0"
                style={{
                  background:
                    'radial-gradient(ellipse 56% 62% at 50% 48%, rgba(229,9,20,0.22) 0%, rgba(139,0,0,0.07) 48%, rgba(8,10,15,0) 76%)'
                }}
              ></div>

              {/* Dark Matte 3D Runway Floor (Under-foot circles kept on each athlete slot) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-3 sm:bottom-10 h-24 sm:h-56 z-10 flex items-end justify-center overflow-hidden"
                style={{
                  WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
                  maskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)'
                }}
              >
                <div className="runway-floor-plane w-full max-w-5xl h-28 sm:h-64 relative"></div>
              </div>

              {/* 5-Slot Infinite Sequential Conveyor (60fps RAF Driven) */}
              <div
                ref={runwayStageRef}
                id="runway-flow-stage"
                className="runway-perspective relative z-20 isolate w-full h-[210px] sm:h-[460px] md:h-[550px] flex items-end justify-center"
              >
                {runwayList.length > 0 && RUNWAY_SLOTS.map((offset, slotIdx) => {
                  const initialIdx = ((1 + offset) % runwayList.length + runwayList.length) % runwayList.length;
                  const initialKit = runwayList[initialIdx] || runwayList[0];
                  return (
                    <button
                      key={slotIdx}
                      id={`flow-slot-${slotIdx}`}
                      ref={(el) => {
                        slotRefs.current[slotIdx] = el;
                      }}
                      type="button"
                      onClick={(e) => {
                        const clickedKitIdx = Number(e.currentTarget.dataset.kitIdx ?? initialIdx);
                        rotateToKit(clickedKitIdx);
                      }}
                      aria-label={initialKit.title}
                      className="runway-athlete-layer absolute bottom-3 sm:bottom-8 h-[180px] sm:h-[390px] md:h-[455px] flex flex-col items-center justify-end bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-athletic-red"
                    >
                      <img
                        ref={(el) => {
                          slotImgRefs.current[slotIdx] = el;
                        }}
                        src={initialKit.image}
                        alt={initialKit.alt_text || initialKit.title}
                        data-idx={String(initialIdx)}
                        className="h-full w-auto object-contain drop-shadow-2xl pointer-events-none select-none"
                      />
                      <div
                        ref={(el) => {
                          slotShadowRefs.current[slotIdx] = el;
                        }}
                        className="w-16 sm:w-32 md:w-44 h-2.5 sm:h-4 md:h-5 -mt-1 sm:-mt-2 rounded-full pointer-events-none"
                        style={{
                          background:
                            'radial-gradient(ellipse at center, rgba(0,0,0,0.92) 0%, rgba(229,9,20,0.28) 52%, transparent 78%)'
                        }}
                      ></div>
                    </button>
                  );
                })}
              </div>

              {/* Runway Position Indicators */}
              <div className="relative z-20 flex items-center justify-center gap-1.5 sm:gap-3 pt-1 sm:pt-2">
                {runwayList.map((kit, idx) => (
                  <button
                    key={kit.id || idx}
                    type="button"
                    onClick={() => rotateToKit(idx)}
                    aria-label={`Show ${kit.pill_label}`}
                    className={`rashguard-dot h-1 sm:h-1.5 rounded-full transition-all duration-300 ${
                      idx === safeRunwayIdx ? 'w-5 sm:w-9 bg-athletic-red' : 'w-1.5 sm:w-3 bg-outline-dark hover:bg-on-surface-dark-variant'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Middle Spacer: Clean Breathing Room & Subtle Vertical Divider Between Runway and Text */}
            <div aria-hidden="true" className="hidden lg:flex lg:col-span-1 items-center justify-center self-stretch">
              <div className="w-px h-80 bg-gradient-to-b from-transparent via-outline-dark/80 to-transparent"></div>
            </div>

            {/* Right: Clean Futuristic Sportswear Interface (Flush Right) */}
            <div className="col-span-6 lg:col-span-5 flex flex-col gap-2.5 sm:gap-6 lg:pr-2 min-w-0">
              <div className="flex items-center justify-between gap-1.5 sm:gap-3">
                <span className="font-label text-[8px] sm:text-label-md uppercase tracking-widest text-primary-container truncate">
                  {activeRashguard.series_label || '7V7 ARENA SERIES'}
                </span>
                <span className="font-mono text-[8px] sm:text-label-md tracking-widest text-on-surface-dark-variant tabular-nums shrink-0">
                  {String(safeRunwayIdx + 1).padStart(2, '0')} / {String(Math.max(1, runwayList.length)).padStart(2, '0')}
                </span>
              </div>

              <div>
                <h2 className="font-headline text-[15px] leading-[17px] sm:text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface-dark">
                  {activeRashguard.title}
                </h2>
                <p className="font-body text-[9.5px] leading-[13px] sm:text-body-lg text-on-surface-dark-variant mt-1 sm:mt-3 text-pretty">
                  {activeRashguard.description}
                </p>
              </div>

              {/* Colorway Selectors */}
              <div className="flex flex-col gap-1 sm:gap-2.5">
                <span className="font-label text-[8px] sm:text-label-sm uppercase tracking-widest text-on-surface-dark-variant">
                  Colorway
                </span>
                <div
                  className="flex flex-wrap items-center gap-1 sm:gap-3"
                  role="tablist"
                  aria-label="Select 7v7 Colorway"
                  onMouseEnter={() => setRgPaused(true)}
                  onMouseLeave={() => setRgPaused(false)}
                >
                  {runwayList.map((kit, idx) => {
                    const isSelected = idx === safeRunwayIdx;
                    return (
                      <button
                        key={kit.id || idx}
                        type="button"
                        onClick={() => rotateToKit(idx)}
                        className={`rashguard-pill inline-flex items-center gap-1 sm:gap-2 px-2 py-1 sm:px-3.5 sm:py-2 rounded-full font-label text-[8px] sm:text-label-sm uppercase tracking-wider transition-all duration-state-change ${
                          isSelected
                            ? 'bg-primary text-on-surface-dark'
                            : 'bg-surface-dark-elevated text-on-surface-dark-variant hover:text-on-surface-dark'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 sm:w-3.5 sm:h-3.5 rounded-full shrink-0 ${
                            isSelected ? 'ring-1 sm:ring-2 ring-pure-white' : 'ring-1 ring-pure-white/40'
                          }`}
                          style={{ backgroundColor: kit.swatch_bg }}
                          aria-hidden="true"
                        ></span>
                        <span>{kit.pill_label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clean Futuristic Spec List */}
              <div className="border-t border-outline-dark pt-2 sm:pt-5 grid grid-cols-2 gap-x-2 gap-y-2 sm:gap-x-6 sm:gap-y-5">
                <div>
                  <p className="font-label text-[7.5px] sm:text-label-sm uppercase tracking-wider text-on-surface-dark-variant leading-tight">
                    Fabric &amp; Material
                  </p>
                  <p className="font-body text-[9px] leading-[12px] sm:text-body-md font-semibold text-on-surface-dark mt-0.5 sm:mt-1">
                    {activeRashguard.fabric}
                  </p>
                </div>
                <div>
                  <p className="font-label text-[7.5px] sm:text-label-sm uppercase tracking-wider text-on-surface-dark-variant leading-tight">
                    Fit Profile
                  </p>
                  <p className="font-body text-[9px] leading-[12px] sm:text-body-md font-semibold text-on-surface-dark mt-0.5 sm:mt-1">
                    {activeRashguard.fit_profile || 'Pro Second-Skin 7v7 Fit'}
                  </p>
                </div>
                <div>
                  <p className="font-label text-[7.5px] sm:text-label-sm uppercase tracking-wider text-on-surface-dark-variant leading-tight">
                    Stitching Details
                  </p>
                  <p className="font-body text-[9px] leading-[12px] sm:text-body-md font-semibold text-on-surface-dark mt-0.5 sm:mt-1">
                    {activeRashguard.stitching || '4-Needle Reinforced Flatlock'}
                  </p>
                </div>
                <div>
                  <p className="font-label text-[7.5px] sm:text-label-sm uppercase tracking-wider text-on-surface-dark-variant leading-tight">
                    Active Colorway
                  </p>
                  <p className="font-body text-[9px] leading-[12px] sm:text-body-md font-semibold text-primary-container mt-0.5 sm:mt-1">
                    {activeRashguard.color}
                  </p>
                </div>
              </div>

              {/* Prominent View Collection CTA */}
              <div className="pt-1 sm:pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('catalog', {
                      category: activeRashguard.target_category || categories[0]?.name || 'All Sports'
                    })
                  }
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-3 px-3 sm:px-8 py-2 sm:py-4 rounded-full bg-primary text-on-primary font-label text-[10px] sm:text-label-lg uppercase tracking-wider hover:bg-dark-red transition-colors duration-state-change"
                  style={{ boxShadow: '0 12px 32px rgba(229,9,20,0.40)' }}
                >
                  <span>View Collection</span>
                  <span className="material-symbols-outlined text-xs sm:text-title-md" aria-hidden="true">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OUR PRODUCTS (20-Card Inline Auto-Moving Frosted Glass Track) */}
      <section id="trending-gear" className="bg-surface-container-low text-on-surface py-16 border-b border-outline overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="font-label text-label-md uppercase tracking-widest text-athletic-red mb-1">ENGINEERED FOR ATHLETES</p>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface">OUR PRODUCTS</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={isGearAutoPlay ? 'Pause products auto-scroll' : 'Resume products auto-scroll'}
                onClick={() => setIsGearAutoPlay(!isGearAutoPlay)}
                className="w-10 h-10 rounded-full bg-surface border border-outline text-on-surface inline-flex items-center justify-center hover:border-athletic-red hover:text-primary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {isGearAutoPlay ? 'pause' : 'play_arrow'}
                </span>
              </button>
              <button 
                type="button" 
                aria-label="Previous products" 
                onClick={() => shiftGearInline(-1)}
                className="w-10 h-10 rounded-full bg-surface border border-outline text-on-surface inline-flex items-center justify-center hover:border-athletic-red hover:text-primary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">chevron_left</span>
              </button>
              <button 
                type="button" 
                aria-label="Next products" 
                onClick={() => shiftGearInline(1)}
                className="w-10 h-10 rounded-full bg-surface border border-outline text-on-surface inline-flex items-center justify-center hover:border-athletic-red hover:text-primary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">chevron_right</span>
              </button>
            </div>
          </div>
        </div>

        {/* Product Cards Moving Automatically Inline (Full-Bleed Edge-to-Edge) */}
        <div className="w-full overflow-hidden py-8 -my-8">
          <div ref={gearTrackRef} className="flex flex-nowrap items-stretch gap-5 will-change-transform">
            {(carouselProducts.length > 0 ? [...carouselProducts, ...carouselProducts] : []).map((p, idx) => (
              <article
                key={`${p.id}-${idx < carouselProducts.length ? 'a' : 'b'}`}
                data-product-card={idx < carouselProducts.length ? 'primary' : 'clone'}
                onMouseEnter={() => {
                  isGearHoveredRef.current = true;
                }}
                onMouseLeave={() => {
                  isGearHoveredRef.current = false;
                }}
                className="group relative w-[260px] sm:w-[290px] h-[420px] sm:h-[460px] shrink-0 flex flex-col rounded-3xl overflow-hidden bg-primary-black border border-outline-dark transition-all duration-300 ease-out hover:scale-[1.06] hover:-translate-y-2 hover:z-20 hover:border-athletic-red"
                style={{ boxShadow: '0 24px 48px -12px rgba(0,0,0,0.45), 0 12px 24px -8px rgba(0,0,0,0.28)' }}
              >
                <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-primary-black">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: 'radial-gradient(circle at 50% 45%, rgba(229,9,20,0.14) 0%, rgba(0,0,0,0) 70%)'
                    }}
                  ></div>
                  {p.image && (
                    <img
                      src={p.image}
                      alt={p.name}
                      className="absolute inset-0 z-10 w-full h-full p-2.5 object-contain object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}
                </div>
                <div
                  className="relative shrink-0 p-4 flex items-end justify-between gap-2.5 border-t border-pure-white/25"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(229,9,20,0.14) 0%, rgba(18,10,14,0.88) 48%, rgba(8,8,12,0.96) 100%)',
                    backdropFilter: 'blur(10px) saturate(165%)',
                    WebkitBackdropFilter: 'blur(10px) saturate(165%)',
                    boxShadow: '0 -14px 30px rgba(0,0,0,0.50), inset 0 1px 0 rgba(255,255,255,0.28)'
                  }}
                >
                  <div className="min-w-0" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.85)' }}>
                    <p className="font-label text-label-sm uppercase tracking-wider text-primary-container truncate">
                      {p.subcategory ? `${p.category} · ${p.subcategory}` : p.category}
                    </p>
                    <h3 className="font-title text-title-lg text-on-surface-dark mt-0.5 leading-tight line-clamp-2">
                      {p.name}
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-dark-variant mt-1">
                      {p.badge || 'Custom Sublimated'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectProduct) onSelectProduct(p);
                      onNavigate('product-details', { productId: p.id });
                    }}
                    aria-label={`Shop now for ${p.name}`}
                    className="shrink-0 inline-flex items-center justify-center px-3.5 h-9 rounded-full bg-primary hover:bg-dark-red text-on-primary border border-pure-white/20 font-label text-label-sm uppercase tracking-wider whitespace-nowrap transition-colors duration-state-change"
                    style={{ boxShadow: '0 6px 18px rgba(229,9,20,0.40)' }}
                  >
                    Shop Now
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS & FACTORY DIRECT SECTION */}
      <section id="factory-benefits" className="bg-surface text-on-surface py-16 border-b border-outline">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="max-w-2xl mb-10">
            <p className="font-label text-label-md uppercase tracking-widest text-primary mb-1">MANUFACTURER ADVANTAGE</p>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface">FACTORY DIRECT PRECISION</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className={`bg-surface text-on-surface border border-outline ${
              edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
            } p-6 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow`}>
              <header className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-headline-sm" aria-hidden="true">precision_manufacturing</span>
                <div>
                  <h3 className="font-title text-title-lg text-on-surface">Factory Direct Manufacturing</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">Direct-from-floor pricing</p>
                </div>
              </header>
              <p className="font-body text-body-md text-on-surface-variant">
                Every jersey, compression top, and team short is cut, printed, and sewn in-house with zero broker markups.
              </p>
            </article>

            <article className={`bg-surface text-on-surface border border-outline ${
              edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
            } p-6 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow`}>
              <header className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-headline-sm" aria-hidden="true">palette</span>
                <div>
                  <h3 className="font-title text-title-lg text-on-surface">Sublimation Quality</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">Crack-proof &amp; fade-resistant</p>
                </div>
              </header>
              <p className="font-body text-body-md text-on-surface-variant">
                High-density dye sublimation fuses artwork directly into moisture-wicking fibers so colors stay sharp wash after wash.
              </p>
            </article>

            <article className={`bg-surface text-on-surface border border-outline ${
              edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
            } p-6 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow`}>
              <header className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-headline-sm" aria-hidden="true">support_agent</span>
                <div>
                  <h3 className="font-title text-title-lg text-on-surface">Dedicated Team Support</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">Roster &amp; artwork specialists</p>
                </div>
              </header>
              <p className="font-body text-body-md text-on-surface-variant">
                From vector logo cleanup to multi-size player rosters, a dedicated coordinator guides your order from 3D proof to delivery.
              </p>
            </article>
          </div>

          {/* Trust Indicators Strip */}
          <div className="mt-8 pt-6 border-t border-outline grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {trustBadges.map((b, idx) => (
              <div key={idx} className="flex items-center gap-2 text-on-surface">
                <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">{b.icon}</span>
                <span className="font-label text-label-md uppercase">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EXPLORE ALL CATEGORIES (8-Card Full-Width 4x2 Directory Grid) */}
      <section id="all-categories" className="py-16 bg-surface-dark border-b border-outline-dark overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-label text-label-sm uppercase tracking-widest text-on-surface-dark-variant">
                FIND YOUR GEAR. DEFINE YOUR PERFORMANCE.
              </p>
              <h2 className="font-display text-display-lg-mobile lg:text-display-lg uppercase text-on-surface-dark mt-1">
                EXPLORE ALL <span className="text-athletic-red">CATEGORIES</span>
              </h2>
              <div className="w-20 h-1 bg-athletic-red mt-3"></div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalog', { category: 'All Sports', subcategory: '', search: '' })}
              className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase tracking-wider text-on-surface-dark-variant hover:text-athletic-red transition-colors duration-state-change"
            >
              <span>Full Catalog</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
            </button>
          </div>
        </div>

        <div id="all-categories-grid" className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
          {exploreList.slice(0, 8).map((cat) => (
              <button
                key={cat.id || cat.code}
                type="button"
                onClick={() => onNavigate('catalog', { category: !cat.catalog_cat || cat.catalog_cat === 'All' ? 'All Sports' : cat.catalog_cat })}
                className="group relative flex flex-col rounded-sm bg-surface-dark-container border border-outline-dark hover:border-athletic-red shadow-[0_20px_42px_-10px_rgba(0,0,0,0.92),0_10px_24px_-8px_rgba(229,9,20,0.32)] -translate-y-1 hover:translate-y-0 hover:shadow-none transition-all duration-300 overflow-hidden text-left"
              >
                <div className="relative w-full">
                  {cat.cutout ? (
                    <div className="relative h-56 w-full overflow-hidden bg-surface-dark flex items-center justify-center">
                      <div
                        className="absolute inset-0 pointer-events-none opacity-70 group-hover:opacity-100 transition-opacity duration-300"
                        style={{
                          background: 'radial-gradient(circle at 50% 45%, rgba(229,9,20,0.24) 0%, rgba(17,17,17,0) 72%)'
                        }}
                      ></div>
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="relative z-10 h-full w-auto object-contain pt-3 group-hover:scale-105 transition-transform duration-carousel-rotate"
                      />
                      <div
                        className="absolute inset-x-0 bottom-0 h-16 pointer-events-none z-20"
                        style={{
                          background: 'linear-gradient(to top, #111111 0%, transparent 100%)'
                        }}
                      ></div>
                    </div>
                  ) : cat.cover ? (
                    <div className="relative h-56 w-full overflow-hidden bg-surface-dark">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-carousel-rotate"
                      />
                      <div
                        className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
                        style={{
                          background: 'linear-gradient(to top, #111111 0%, transparent 100%)'
                        }}
                      ></div>
                    </div>
                  ) : (
                    <div className="relative h-56 w-full overflow-hidden bg-[#040507] flex items-center justify-center">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="relative z-10 w-full h-full object-contain py-2 group-hover:scale-105 transition-transform duration-carousel-rotate"
                        style={{
                          WebkitMaskImage: 'radial-gradient(ellipse 65% 86% at 50% 48%, black 52%, transparent 92%)',
                          maskImage: 'radial-gradient(ellipse 65% 86% at 50% 48%, black 52%, transparent 92%)'
                        }}
                      />
                      <div
                        className="absolute inset-0 pointer-events-none z-20 opacity-60 group-hover:opacity-95 transition-opacity duration-300"
                        style={{
                          background: 'radial-gradient(circle at 50% 42%, rgba(229,9,20,0.16) 0%, transparent 70%)'
                        }}
                      ></div>
                      <div
                        className="absolute inset-x-0 bottom-0 h-16 pointer-events-none z-20"
                        style={{
                          background: 'linear-gradient(to top, #111111 0%, transparent 100%)'
                        }}
                      ></div>
                    </div>
                  )}

                  <span className="absolute top-3 left-3 z-20 px-2 py-0.5 rounded-sm bg-surface-dark/90 border border-outline-dark font-mono text-label-sm text-on-surface-dark-variant group-hover:border-athletic-red group-hover:text-athletic-red transition-colors duration-300">
                    {cat.code}
                  </span>
                </div>

                <div className="p-5 w-full flex items-end justify-between gap-3 border-t border-outline-dark group-hover:border-athletic-red/60 transition-colors duration-300 bg-surface-dark-container">
                  <div className="min-w-0">
                    <span className="font-label text-label-sm uppercase tracking-wider text-primary-container block">
                      {cat.division}
                    </span>
                    <h3 className="font-display text-headline-sm uppercase text-on-surface-dark group-hover:text-athletic-red transition-colors duration-300 mt-0.5">
                      {cat.name}
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-dark-variant mt-1 truncate">
                      {cat.description}
                    </p>
                  </div>
                  <span className="w-9 h-9 rounded-sm bg-surface-dark border border-outline-dark group-hover:bg-athletic-red group-hover:border-athletic-red text-on-surface-dark flex items-center justify-center shrink-0 transition-colors duration-300">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">north_east</span>
                  </span>
                </div>
              </button>
            ))}
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section id="testimonials" className="bg-surface text-on-surface py-16 border-b border-outline">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="max-w-2xl mb-10">
            <p className="font-label text-label-md uppercase tracking-widest text-primary mb-1">COACHES &amp; DIRECTORS</p>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface">TRUSTED ACROSS THE NATION</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonialList.map((t, idx) => (
              <div key={t.id || idx} className={`p-6 border border-outline ${
                edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
              } bg-surface-container-low flex flex-col justify-between shadow-sm`}>
                <div>
                  <div className="flex items-center gap-1 text-athletic-red mb-3">
                    {[...Array(Math.max(1, Number(t.rating) || 5))].map((_, i) => (
                      <span key={i} className="material-symbols-outlined text-sm">star</span>
                    ))}
                  </div>
                  <p className="font-body text-body-md text-on-surface italic">
                    "{t.quote}"
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-outline flex items-center gap-3">
                  {t.avatar && (
                    <img src={t.avatar} alt={t.author} className="w-10 h-10 rounded-full object-cover border border-outline" />
                  )}
                  <div>
                    <h4 className="font-title text-title-sm text-on-surface">{t.author}</h4>
                    <p className="font-body text-body-xs text-on-surface-variant">{t.role} • <span className="text-athletic-red font-semibold">{t.sport}</span></p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER: 3D CUSTOMIZER STUDIO */}
      <section id="customizer-cta" className="relative bg-primary-black text-on-surface-dark py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-dark-red/50 via-primary-black to-primary-black/90 pointer-events-none"></div>
        <div className="relative max-w-7xl mx-auto px-4 md:px-6 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <span className="px-3 py-1 rounded-full bg-athletic-red text-pure-white font-label text-label-sm uppercase tracking-wider">
              ONLINE 3D STUDIO
            </span>
            <h2 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-on-surface-dark mt-3">
              DESIGN YOUR TEAM UNIFORMS IN REAL-TIME 3D
            </h2>
            <p className="font-body text-body-lg text-on-surface-dark-variant mt-2">
              Choose your colors, upload team crests, insert player numbers, and get an instant quote directly from our factory floor.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <button
              onClick={() => onNavigate('customizer')}
              className="px-8 py-4 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:bg-dark-red transition-all shadow-xl hover:scale-105"
            >
              LAUNCH 3D CUSTOMIZER
            </button>
            <button
              onClick={() => onNavigate('contact')}
              className="px-8 py-4 rounded-full border border-outline-dark text-on-surface-dark font-label text-label-lg uppercase tracking-wider hover:border-athletic-red hover:text-athletic-red transition-all"
            >
              REQUEST FACTORY SAMPLE
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
