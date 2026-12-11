import React, { memo, useState, useEffect, useMemo, useRef } from 'react';

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function buildCardSnapshotCanvas(btnEl, width, height, dpr) {
  const snap = document.createElement('canvas');
  snap.width = Math.max(1, Math.round(width * dpr));
  snap.height = Math.max(1, Math.round(height * dpr));
  const ctx = snap.getContext('2d');
  if (!ctx) return null;

  ctx.scale(dpr, dpr);
  const radius = width < 180 ? 16 : 24;
  ctx.save();
  drawRoundedRectPath(ctx, 0, 0, width, height, radius);
  ctx.clip();

  // Dark stadium card base matching bg-primary-black
  ctx.fillStyle = '#080A0F';
  ctx.fillRect(0, 0, width, height);

  // Subtle frosted glass gradient sheen
  const sheen = ctx.createLinearGradient(0, 0, width, height);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
  sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, width, height);

  // Draw active jersey artwork using exact object-contain bounds
  const imgEl = btnEl?.querySelector('img');
  if (imgEl && imgEl.complete && imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
    const imgPad = width < 180 ? 4 : 8;
    const availW = Math.max(1, width - imgPad * 2);
    const availH = Math.max(1, height - imgPad * 2);
    const scale = Math.min(availW / imgEl.naturalWidth, availH / imgEl.naturalHeight);
    const dw = imgEl.naturalWidth * scale;
    const dh = imgEl.naturalHeight * scale;
    const dx = imgPad + (availW - dw) / 2;
    const dy = imgPad + (availH - dh) / 2;
    ctx.drawImage(imgEl, dx, dy, dw, dh);
  }

  ctx.restore();

  // Crisp inner white & active crimson border rim
  ctx.save();
  drawRoundedRectPath(ctx, 0.75, 0.75, width - 1.5, height - 1.5, radius);
  ctx.strokeStyle = 'rgba(229, 9, 20, 0.9)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  return snap;
}

function createDissolveTiles(width, height) {
  const isCompact = width < 180;
  const cols = isCompact ? 6 : 8;
  const rows = isCompact ? 10 : 11;
  const tileW = width / cols;
  const tileH = height / rows;
  const tiles = [];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const seed = (row * 17 + col * 31 + 1) * 12.9898;
      const rnd = Math.abs(Math.sin(seed) * 43758.5453) % 1;
      const wave =
        (col / Math.max(1, cols - 1)) * 0.42 +
        (row / Math.max(1, rows - 1)) * 0.34 +
        rnd * 0.24;

      const x = col * tileW;
      const y = row * tileH;
      tiles.push({
        x,
        y,
        w: tileW,
        h: tileH,
        cx: x + tileW / 2,
        cy: y + tileH / 2,
        delayMs: wave * 340,
        durMs: 340,
        vx: ((rnd - 0.32) * 1.15 + (col - cols / 2) * 0.08) * (isCompact ? 22 : 44),
        vy: -((0.25 + rnd * 0.75) * (isCompact ? 24 : 46)),
        rot: (rnd - 0.5) * 0.72
      });
    }
  }

  return tiles;
}

function drawDissolveFrame(ctx, snapshot, tiles, cardW, cardH, padOut, dpr, elapsedMs) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cardW + padOut * 2, cardH + padOut * 2);

  for (let i = 0; i < tiles.length; i += 1) {
    const tile = tiles[i];
    const rawP = (elapsedMs - tile.delayMs) / tile.durMs;
    if (rawP >= 1) continue;

    const sx = tile.x * dpr;
    const sy = tile.y * dpr;
    const sw = tile.w * dpr;
    const sh = tile.h * dpr;

    if (rawP <= 0) {
      ctx.save();
      ctx.globalAlpha = 1;
      // Overlap slightly by 0.4px before fracture to prevent subpixel grid hairlines
      ctx.drawImage(snapshot, sx, sy, sw, sh, padOut + tile.x, padOut + tile.y, tile.w + 0.4, tile.h + 0.4);
      ctx.restore();
      continue;
    }

    const ease = rawP * rawP * (3 - 2 * rawP);
    const scale = Math.max(0.01, 1 - ease * 0.94);
    const alpha = Math.max(0, 1 - Math.pow(rawP, 1.3));
    const dx = padOut + tile.cx + tile.vx * ease;
    const dy = padOut + tile.cy + tile.vy * ease;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(dx, dy);
    ctx.rotate(tile.rot * ease);
    ctx.scale(scale, scale);
    ctx.drawImage(snapshot, sx, sy, sw, sh, -tile.w / 2, -tile.h / 2, tile.w, tile.h);

    // Subtle crimson/white micro-box outline makes dark tiles clearly pop as they break away
    if (rawP < 0.65) {
      const glowAlpha = Math.max(0, 1 - rawP / 0.65);
      ctx.strokeStyle = `rgba(229, 9, 20, ${(0.85 * glowAlpha).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(-tile.w / 2 + 0.5, -tile.h / 2 + 0.5, Math.max(0, tile.w - 1), Math.max(0, tile.h - 1));
    }
    ctx.restore();
  }
}

const HeroCarouselSection = memo(function HeroCarouselSection({
  heroCards = [],
  settings = {},
  edition = 'standard',
  onNavigate
}) {
  const heroList = heroCards;
  const [heroIndex, setHeroIndex] = useState(0);
  const [isBackView, setIsBackView] = useState(false);
  const [vanishIdx, setVanishIdx] = useState(null);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const prevHeroIdsRef = useRef(heroList.map((c) => c.id).filter(Boolean));
  const cardBtnRefs = useRef({});
  const dissolveCanvasRef = useRef(null);
  const dissolveAnimRef = useRef({ rafId: null, advanceTimer: null });

  const cancelDissolve = () => {
    const anim = dissolveAnimRef.current;
    if (anim.rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(anim.rafId);
      anim.rafId = null;
    }
    if (anim.advanceTimer) {
      clearTimeout(anim.advanceTimer);
      anim.advanceTimer = null;
    }
    const canvas = dissolveCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    setVanishIdx(null);
  };

  useEffect(() => () => cancelDissolve(), []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 639px)');
    const syncViewport = () => setIsMobileViewport(mq.matches);
    syncViewport();
    mq.addEventListener('change', syncViewport);
    return () => mq.removeEventListener('change', syncViewport);
  }, []);

  // Preload hero carousel images and focus newly added cards live
  useEffect(() => {
    if (typeof Image !== 'undefined') {
      heroList.forEach((item) => {
        if (item.front_img) {
          const img = new Image();
          img.src = item.front_img;
        }
        if (item.back_img) {
          const img = new Image();
          img.src = item.back_img;
        }
      });
    }

    const prevIds = prevHeroIdsRef.current;
    const nextIds = heroList.map((c) => c.id).filter(Boolean);
    if (prevIds.length > 0 && nextIds.length > prevIds.length) {
      const addedIdx = heroList.findIndex((c) => c.id && !prevIds.includes(c.id));
      if (addedIdx !== -1) {
        cancelDissolve();
        setIsBackView(false);
        setHeroIndex(addedIdx);
      }
    }
    prevHeroIdsRef.current = nextIds;
  }, [heroList]);

  const totalHero = heroList.length;
  const safeHeroIdx = totalHero > 0 ? heroIndex % totalHero : 0;

  const triggerDissolveAdvance = (fromIdx, toIdx) => {
    cancelDissolve();

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const btnEl = cardBtnRefs.current[fromIdx];
    const canvas = dissolveCanvasRef.current;
    if (
      prefersReduced ||
      typeof document === 'undefined' ||
      typeof requestAnimationFrame !== 'function' ||
      !btnEl ||
      !canvas
    ) {
      setIsBackView(false);
      setHeroIndex(toIdx);
      return;
    }

    const cardW = btnEl.clientWidth;
    const cardH = btnEl.clientHeight;
    if (!cardW || !cardH) {
      setIsBackView(false);
      setHeroIndex(toIdx);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const snapshot = buildCardSnapshotCanvas(btnEl, cardW, cardH, dpr);
    const ctx = canvas.getContext('2d');
    if (!snapshot || !ctx) {
      setIsBackView(false);
      setHeroIndex(toIdx);
      return;
    }

    const padOut = Math.round(Math.min(cardW, cardH) * 0.16);
    const tiles = createDissolveTiles(cardW, cardH);

    canvas.width = Math.round((cardW + padOut * 2) * dpr);
    canvas.height = Math.round((cardH + padOut * 2) * dpr);
    canvas.style.width = `${cardW + padOut * 2}px`;
    canvas.style.height = `${cardH + padOut * 2}px`;
    canvas.style.transform = 'translate3d(0, 0, 60px)';

    // Draw intact frame 0 synchronously before React hides the DOM card
    drawDissolveFrame(ctx, snapshot, tiles, cardW, cardH, padOut, dpr, 0);
    setVanishIdx(fromIdx);

    dissolveAnimRef.current.advanceTimer = setTimeout(() => {
      dissolveAnimRef.current.advanceTimer = null;
      setIsBackView(false);
      setHeroIndex(toIdx);
    }, 220);

    const TOTAL_DISSOLVE_MS = 680;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      drawDissolveFrame(ctx, snapshot, tiles, cardW, cardH, padOut, dpr, elapsed);
      if (elapsed < TOTAL_DISSOLVE_MS) {
        dissolveAnimRef.current.rafId = requestAnimationFrame(step);
      } else {
        dissolveAnimRef.current.rafId = null;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setVanishIdx(null);
      }
    };

    dissolveAnimRef.current.rafId = requestAnimationFrame(step);
  };

  // Auto-advance hero 3D carousel: dissolve active card into breaking grid boxes before next card enters
  useEffect(() => {
    if (isBackView || totalHero <= 1) {
      cancelDissolve();
      return undefined;
    }
    const timer = setTimeout(() => {
      triggerDissolveAdvance(safeHeroIdx, (safeHeroIdx + 1) % totalHero);
    }, 2400);
    return () => clearTimeout(timer);
  }, [isBackView, totalHero, safeHeroIdx]);

  return (
    <section className="relative bg-surface-dark text-on-surface-dark overflow-x-clip border-b border-outline-dark">
      {/* Subtle Crimson Stadium Rim Lighting */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-primary-black via-surface-dark to-surface-dark-container"></div>
      <div className="absolute -right-24 top-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full bg-athletic-red/15 blur-3xl pointer-events-none"></div>

      <div className="relative w-full px-2.5 sm:px-5 lg:px-8 pt-4 pb-6 sm:pt-8 sm:pb-10 md:py-20 grid grid-cols-12 gap-2.5 sm:gap-6 lg:gap-12 items-center">
        {/* Left: Brand Label, Headline, Copy, Dual CTAs */}
        <div className="col-span-6 flex flex-col items-start gap-3 sm:gap-5 min-w-0">
          <div className="inline-flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-surface-dark-elevated border border-outline-dark max-w-full">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-athletic-red shrink-0" aria-hidden="true"></span>
            <span className="font-label text-[6.5px] sm:text-label-sm uppercase tracking-normal sm:tracking-widest text-on-surface-dark whitespace-nowrap">
              CUSTOM PERFORMANCE TEAMWEAR
            </span>
          </div>

          <h1 className="font-display text-[21px] leading-[23px] sm:text-display-xl-mobile md:text-display-xl uppercase text-on-surface-dark text-balance sm:leading-none">
            BUILT FOR THE GAME. <span className="text-athletic-red">DESIGNED TO STAND OUT.</span>
          </h1>

          <p className="hidden sm:block font-body text-body-lg text-on-surface-dark-variant max-w-prose text-pretty">
            Factory-direct sublimated jerseys, 7v7 football uniforms, compression gear, and complete team kits engineered with pro-grade moisture-wicking fabrics and fade-proof ink.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 sm:gap-4 pt-0.5 sm:pt-2 w-full sm:w-auto">
            <button
              onClick={() => onNavigate('customizer')}
              className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-7 py-2.5 sm:py-3.5 ${
                edition === 'rounded-red' ? 'rounded-xl sm:rounded-2xl shadow-[0_0_20px_rgba(229,9,20,0.4)]' : 'rounded-full'
              } bg-primary text-on-primary font-label text-[10px] sm:text-label-md md:text-label-lg uppercase tracking-wider transition-all duration-state-change hover:bg-dark-red hover:scale-105`}
            >
              <span>START YOUR TEAM ORDER</span>
            </button>

            <button
              onClick={() => onNavigate('catalog', { category: 'All Sports', subcategory: '', search: '' })}
              className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-7 py-2.5 sm:py-3.5 ${
                edition === 'rounded-red' ? 'rounded-xl sm:rounded-2xl' : 'rounded-full'
              } bg-surface-dark-elevated text-on-surface-dark border border-outline-dark font-label text-[10px] sm:text-label-md md:text-label-lg uppercase tracking-wider transition-all duration-state-change hover:border-athletic-red hover:text-athletic-red`}
            >
              <span>EXPLORE CATALOGUE</span>
            </button>
          </div>

          <div className="pt-2.5 sm:pt-4 grid grid-cols-3 gap-2 sm:gap-6 border-t border-outline-dark w-full max-w-lg">
            <div>
              <p className="font-mono text-[9.5px] leading-tight sm:text-title-md md:text-title-lg tabular-nums text-on-surface-dark">
                {settings.turnaround_badge || '7-10 DAYS'}
              </p>
              <p className="font-body text-[7.5px] leading-tight sm:text-body-sm text-on-surface-dark-variant mt-0.5">Turnaround</p>
            </div>
            <div>
              <p className="font-mono text-[9.5px] leading-tight sm:text-title-md md:text-title-lg tabular-nums text-on-surface-dark">
                {settings.proofs_badge || 'FREE 3D'}
              </p>
              <p className="font-body text-[7.5px] leading-tight sm:text-body-sm text-on-surface-dark-variant mt-0.5">Uniform Proofs</p>
            </div>
            <div>
              <p className="font-mono text-[9.5px] leading-tight sm:text-title-md md:text-title-lg tabular-nums text-on-surface-dark">
                {settings.min_order_badge || '10+ KITS'}
              </p>
              <p className="font-body text-[7.5px] leading-tight sm:text-body-sm text-on-surface-dark-variant mt-0.5">
                {settings.factory_badge || 'Factory Direct'}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Interactive 3D Perspective Jersey Carousel */}
        <div className="col-span-6 flex flex-col items-center w-full min-w-0">
          <div className="w-full bg-primary-black/80 backdrop-blur-xl p-1.5 sm:p-5 md:p-6 rounded-2xl sm:rounded-3xl border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.85)] relative overflow-clip">
            {/* Ambient Red Stadium Glow & Spotlight */}
            <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-dark-red/40 via-primary-black/90 to-primary-black pointer-events-none"></div>
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-0 w-40 h-40 sm:w-64 sm:h-64 rounded-full bg-athletic-red/20 blur-3xl pointer-events-none"></div>

            <div className="relative z-10 flex flex-col items-center">
              {/* 3D Stacked Carousel Stage */}
              <div className="carousel-3d-stage relative w-full h-[235px] sm:h-[360px] md:h-[420px] flex items-center justify-center select-none">
                {/* Subtle Stadium Floor Reflection Ellipse */}
                <div className="absolute bottom-1 sm:bottom-2 left-1/2 -translate-x-1/2 w-32 sm:w-48 md:w-56 h-4 sm:h-6 rounded-full bg-athletic-red/25 blur-xl pointer-events-none"></div>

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
                      ? 'translate3d(26%, 4px, 0px) scale(0.74) rotateY(-12deg)'
                      : 'translate3d(42%, 6px, 0px) scale(0.84) rotateY(-14deg)';
                    zClass = 'z-20';
                    opacityClass = isMobileViewport ? 'opacity-65' : 'opacity-70';
                  } else if (offset === totalHero - 1) {
                    transformStyle = isMobileViewport
                      ? 'translate3d(-26%, 4px, 0px) scale(0.74) rotateY(12deg)'
                      : 'translate3d(-42%, 6px, 0px) scale(0.84) rotateY(14deg)';
                    zClass = 'z-20';
                    opacityClass = isMobileViewport ? 'opacity-65' : 'opacity-70';
                  } else {
                    transformStyle = 'translate3d(0, 18px, -40px) scale(0.68)';
                    zClass = 'z-10';
                    opacityClass = 'opacity-0 pointer-events-none';
                  }

                  const isActive = offset === 0;
                  const isDissolvingThis = vanishIdx === idx;
                  const isFlippedActive = isActive && isBackView;
                  const imgSrc = isFlippedActive ? (item.back_img || item.front_img) : item.front_img;

                  return (
                    <button
                      key={item.id ?? idx}
                      ref={(el) => {
                        if (el) cardBtnRefs.current[idx] = el;
                        else delete cardBtnRefs.current[idx];
                      }}
                      type="button"
                      aria-label={`Select ${item.name}`}
                      onClick={() => {
                        if (isActive) {
                          cancelDissolve();
                          setIsBackView(!isBackView);
                        } else {
                          triggerDissolveAdvance(safeHeroIdx, idx);
                        }
                      }}
                      style={{
                        transform: transformStyle,
                        transitionDuration: isDissolvingThis ? '0ms' : '520ms',
                        transitionProperty: isDissolvingThis ? 'none' : undefined
                      }}
                      className={`jersey-card-3d group absolute w-[116px] sm:w-64 md:w-72 h-[196px] sm:h-[350px] md:h-[385px] rounded-2xl sm:rounded-3xl overflow-hidden border ${
                        isActive
                          ? 'border-athletic-red/90 shadow-[0_24px_60px_-8px_rgba(229,9,20,0.45),0_0_0_1px_rgba(255,255,255,0.16)]'
                          : 'border-white/15 shadow-2xl'
                      } bg-primary-black transition-all ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isDissolvingThis ? 'z-20 opacity-0 pointer-events-none' : `${zClass} ${opacityClass}`
                      } text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-athletic-red`}
                    >
                      <img
                        src={imgSrc}
                        alt={item.name}
                        style={{ transform: isFlippedActive ? 'rotateY(180deg)' : 'none' }}
                        className="w-full h-full object-contain p-1 sm:p-2 transition-transform duration-500 group-hover:scale-[1.03]"
                      />

                      {/* Frosted Glass Edge Highlight & Specular Sheen */}
                      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.12] via-transparent to-black/15 pointer-events-none"></div>
                      <div className="absolute inset-0 rounded-2xl sm:rounded-3xl ring-1 ring-inset ring-white/20 pointer-events-none"></div>

                      {/* Animated Glass Light Sweep on Active Card */}
                      {isActive && (
                        <div className="card-glass-sheen absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"></div>
                      )}
                    </button>
                  );
                })}

                {/* Grid Box Vanish Overlay Canvas (Shatters outgoing card into disappearing squares) */}
                <canvas
                  ref={dissolveCanvasRef}
                  aria-hidden="true"
                  className={`pointer-events-none absolute z-40 ${vanishIdx !== null ? 'opacity-100' : 'opacity-0'}`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

const SportCategoriesSection = memo(function SportCategoriesSection({ categories = [], onNavigate }) {
  const [activeSportId, setActiveSportId] = useState(null);
  const catTrackRef = useRef(null);
  const catXRef = useRef(0);
  const isCatHoveredRef = useRef(false);
  const activeSportRef = useRef(null);

  useEffect(() => {
    activeSportRef.current = activeSportId;
  }, [activeSportId]);

  // Continuous 60fps right-to-left marquee across Sport Categories
  useEffect(() => {
    if (!categories.length) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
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

  const activeCategory = categories.find((c) => c.id === activeSportId);

  return (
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
  );
});

const RUNWAY_SLOTS = [-2, -1, 0, 1, 2];

const RunwayShowcaseSection = memo(function RunwayShowcaseSection({ runwayKits = [], onNavigate }) {
  const runwayList = runwayKits;
  const [rgCenterIdx, setRgCenterIdx] = useState(1);
  const [rgPaused] = useState(false);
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
  const hasMountedRunwayRef = useRef(false);
  const prevRunwayIdsRef = useRef(runwayList.map((k) => k.id).filter(Boolean));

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
    .map(
      (k) =>
        `${k.id || ''}:${k.sort_order ?? ''}:${k.image || ''}:${k.title || ''}:${k.pill_label || ''}:${k.series_label || ''}:${k.color || ''}:${k.fabric || ''}:${k.fit_profile || ''}:${k.stitching || ''}:${k.target_category || ''}:${k.description || ''}`
    )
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
      typeof window.matchMedia === 'function' &&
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
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (typeof Image !== 'undefined') {
      list.forEach((kit) => {
        if (kit.image) {
          const preload = new Image();
          preload.src = kit.image;
        }
      });
    }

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
        const opacity =
          curTotal === 1 && rel !== 0
            ? 0
            : dist >= 1.85
              ? 0
              : Math.max(0, 1 - Math.max(0, dist - 0.85) * 1.15);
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

    const prevIds = prevRunwayIdsRef.current;
    const nextIds = list.map((k) => k.id).filter(Boolean);
    const addedIdx =
      hasMountedRunwayRef.current && prevIds.length > 0 && nextIds.length > prevIds.length
        ? list.findIndex((k) => k.id && !prevIds.includes(k.id))
        : -1;
    prevRunwayIdsRef.current = nextIds;

    if (!hasMountedRunwayRef.current) {
      hasMountedRunwayRef.current = true;
      stepFloatRef.current = Math.min(1, total - 1);
      rgCenterRef.current = Math.min(1, total - 1);
      setRgCenterIdx(rgCenterRef.current);
      renderRunwayFrame(stepFloatRef.current);
    } else if (addedIdx !== -1 && !prefersReduced && total > 1) {
      const currentFloat = stepFloatRef.current;
      const roundedCurrent = Math.round(currentFloat);
      const currentKitMod = ((roundedCurrent % total) + total) % total;
      const diff = (addedIdx - currentKitMod + total) % total;
      const signedSteps = diff > total / 2 ? diff - total : diff;
      const targetFloat = roundedCurrent + signedSteps;
      rgCenterRef.current = addedIdx;
      setRgCenterIdx(addedIdx);
      phaseMsRef.current = 0;
      manualAnimRef.current = {
        startFloat: currentFloat,
        targetFloat,
        startTime: performance.now(),
        duration: 750
      };
      renderRunwayFrame(currentFloat);
    } else {
      const clampedIdx = addedIdx !== -1 ? addedIdx : ((rgCenterRef.current % total) + total) % total;
      stepFloatRef.current = clampedIdx;
      rgCenterRef.current = clampedIdx;
      setRgCenterIdx(clampedIdx);
      renderRunwayFrame(clampedIdx);
    }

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

  return (
    <section
      id="rashguard-carousel-section"
      className="relative bg-surface-dark text-on-surface-dark py-6 sm:py-10 md:py-24 border-b border-outline-dark overflow-x-clip"
    >
      <div className="relative z-10 w-full px-3 sm:px-5 lg:px-6">
        <div className="w-full grid grid-cols-12 gap-2 sm:gap-4 items-center">
          {/* Left: Stitch 3D Athlete Fashion Runway Stage (Full width on mobile, Left 6 cols on desktop) */}
          <div className="col-span-12 lg:col-span-6 relative min-h-[290px] sm:min-h-[480px] lg:min-h-[600px] flex flex-col justify-between items-center overflow-clip">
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
              className="pointer-events-none absolute inset-x-0 bottom-3 sm:bottom-10 h-28 sm:h-56 z-10 flex items-end justify-center overflow-hidden"
              style={{
                WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
                maskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)'
              }}
            >
              <div className="runway-floor-plane w-full max-w-5xl h-32 sm:h-64 relative"></div>
            </div>

            {/* 5-Slot Infinite Sequential Conveyor (60fps RAF Driven) */}
            <div
              ref={runwayStageRef}
              id="runway-flow-stage"
              className="runway-perspective relative z-20 isolate w-full h-[265px] sm:h-[440px] lg:h-[550px] flex items-end justify-center"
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
                    className="runway-athlete-layer absolute bottom-4 sm:bottom-8 h-[235px] sm:h-[380px] lg:h-[455px] flex flex-col items-center justify-end bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-athletic-red"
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
                      className="w-24 sm:w-36 lg:w-44 h-3.5 sm:h-5 -mt-1.5 sm:-mt-2 rounded-full pointer-events-none"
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
            <div className="relative z-20 flex items-center justify-center gap-2 sm:gap-3 pt-1 sm:pt-2">
              {runwayList.map((kit, idx) => (
                <button
                  key={kit.id || idx}
                  type="button"
                  onClick={() => rotateToKit(idx)}
                  aria-label={`Show ${kit.pill_label}`}
                  className={`rashguard-dot h-1.5 rounded-full transition-all duration-300 ${
                    idx === safeRunwayIdx ? 'w-7 sm:w-9 bg-athletic-red' : 'w-2 sm:w-3 bg-outline-dark hover:bg-on-surface-dark-variant'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Mobile Runway Bottom Bar: 7v7 Label (left) & View All Collections (right) */}
          <div className="col-span-12 flex lg:hidden items-center justify-between gap-3 pt-3 mt-1 border-t border-outline-dark/70">
            <div className="text-left min-w-0">
              <p className="font-headline text-[16px] leading-tight uppercase text-on-surface-dark tracking-wide truncate">
                {activeRashguard.series_label || '7V7 ARENA SERIES'}
              </p>
              <p className="font-label text-[10px] uppercase tracking-widest text-primary-container truncate">
                {activeRashguard.pill_label || activeRashguard.title}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onNavigate('catalog', {
                  category: 'All Sports',
                  subcategory: '',
                  search: ''
                })
              }
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-primary text-on-primary font-label text-[11px] uppercase tracking-wider hover:bg-dark-red transition-colors duration-state-change shrink-0"
              style={{ boxShadow: '0 8px 24px rgba(229,9,20,0.35)' }}
            >
              <span>View All Collections</span>
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">arrow_forward</span>
            </button>
          </div>

          {/* Middle Spacer: Clean Breathing Room & Subtle Vertical Divider Between Runway and Text */}
          <div aria-hidden="true" className="hidden lg:flex lg:col-span-1 items-center justify-center self-stretch">
            <div className="w-px h-80 bg-gradient-to-b from-transparent via-outline-dark/80 to-transparent"></div>
          </div>

          {/* Right: Clean Futuristic Sportswear Interface (Desktop lg+ Only) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col gap-6 lg:pr-2 min-w-0">
            <div className="flex items-center justify-between gap-3">
              <span className="font-label text-label-md uppercase tracking-widest text-primary-container truncate">
                {activeRashguard.series_label || '7V7 ARENA SERIES'}
              </span>
              <span className="font-mono text-label-md tracking-widest text-on-surface-dark-variant tabular-nums shrink-0">
                {String(safeRunwayIdx + 1).padStart(2, '0')} / {String(Math.max(1, runwayList.length)).padStart(2, '0')}
              </span>
            </div>

            <div>
              <h2 className="font-headline text-headline-lg uppercase text-on-surface-dark leading-none">
                {activeRashguard.title}
              </h2>
              <p className="font-body text-body-lg text-on-surface-dark-variant mt-3 text-pretty">
                {activeRashguard.description}
              </p>
            </div>

            {/* Clean Futuristic Spec List */}
            <div className="border-t border-outline-dark pt-5 grid grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-on-surface-dark-variant leading-tight">
                  Fabric &amp; Material
                </p>
                <p className="font-body text-body-md font-semibold text-on-surface-dark mt-1">
                  {activeRashguard.fabric}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-on-surface-dark-variant leading-tight">
                  Fit Profile
                </p>
                <p className="font-body text-body-md font-semibold text-on-surface-dark mt-1">
                  {activeRashguard.fit_profile || 'Pro Second-Skin 7v7 Fit'}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-on-surface-dark-variant leading-tight">
                  Stitching Details
                </p>
                <p className="font-body text-body-md font-semibold text-on-surface-dark mt-1">
                  {activeRashguard.stitching || '4-Needle Reinforced Flatlock'}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-on-surface-dark-variant leading-tight">
                  Active Colorway
                </p>
                <p className="font-body text-body-md font-semibold text-primary-container mt-1">
                  {activeRashguard.color}
                </p>
              </div>
            </div>

            {/* Prominent View Collection CTA */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() =>
                  onNavigate('catalog', {
                    category: activeRashguard.target_category || 'All Sports',
                    subcategory: '',
                    search: ''
                  })
                }
                className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:bg-dark-red transition-colors duration-state-change"
                style={{ boxShadow: '0 12px 32px rgba(229,9,20,0.40)' }}
              >
                <span>View Collection</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

const ProductsConveyorSection = memo(function ProductsConveyorSection({
  products = [],
  onNavigate,
  onSelectProduct
}) {
  const carouselProducts = useMemo(
    () => (products.some((p) => p.show_in_carousel !== false) ? products.filter((p) => p.show_in_carousel !== false) : products),
    [products]
  );

  const [isGearAutoPlay, setIsGearAutoPlay] = useState(true);
  const gearTrackRef = useRef(null);
  const gearXRef = useRef(0);
  const gearManualRef = useRef(null);
  const isGearAutoPlayRef = useRef(true);
  const isGearHoveredRef = useRef(false);

  useEffect(() => {
    isGearAutoPlayRef.current = isGearAutoPlay;
  }, [isGearAutoPlay]);

  // Continuous 60fps inline horizontal marquee across Our Products cards
  useEffect(() => {
    if (!carouselProducts.length) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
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
    const cardStep = typeof window !== 'undefined' && window.innerWidth < 640 ? 190 : 310;
    gearManualRef.current = {
      startX: gearXRef.current,
      delta: direction * cardStep,
      startTime: performance.now(),
      duration: 360
    };
  };

  return (
    <section id="trending-gear" className="bg-surface-container-low text-on-surface py-9 sm:py-16 border-b border-outline overflow-hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
        <div className="flex items-end justify-between gap-3 mb-5 sm:mb-8">
          <div>
            <p className="font-label text-label-sm sm:text-label-md uppercase tracking-widest text-athletic-red mb-0.5 sm:mb-1">ENGINEERED FOR ATHLETES</p>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface">OUR PRODUCTS</h2>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              aria-label={isGearAutoPlay ? 'Pause products auto-scroll' : 'Resume products auto-scroll'}
              onClick={() => setIsGearAutoPlay(!isGearAutoPlay)}
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-surface border border-outline text-on-surface inline-flex items-center justify-center hover:border-athletic-red hover:text-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-sm sm:text-title-md" aria-hidden="true">
                {isGearAutoPlay ? 'pause' : 'play_arrow'}
              </span>
            </button>
            <button
              type="button"
              aria-label="Previous products"
              onClick={() => shiftGearInline(-1)}
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-surface border border-outline text-on-surface inline-flex items-center justify-center hover:border-athletic-red hover:text-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md sm:text-title-lg" aria-hidden="true">chevron_left</span>
            </button>
            <button
              type="button"
              aria-label="Next products"
              onClick={() => shiftGearInline(1)}
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-surface border border-outline text-on-surface inline-flex items-center justify-center hover:border-athletic-red hover:text-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md sm:text-title-lg" aria-hidden="true">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      {/* Product Cards Moving Automatically Inline (Full-Bleed Edge-to-Edge) */}
      <div className="w-full overflow-hidden py-5 sm:py-8 -my-5 sm:-my-8">
        <div ref={gearTrackRef} className="flex flex-nowrap items-stretch gap-3 sm:gap-5 will-change-transform">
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
              className="group relative w-[178px] sm:w-[290px] h-[275px] sm:h-[460px] shrink-0 flex flex-col rounded-2xl sm:rounded-3xl overflow-hidden bg-primary-black border border-outline-dark transition-all duration-300 ease-out hover:scale-[1.06] hover:-translate-y-2 hover:z-20 hover:border-athletic-red"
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
                    className="absolute inset-0 z-10 w-full h-full p-2 sm:p-2.5 object-contain object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                )}
              </div>
              <div
                className="relative shrink-0 p-2.5 sm:p-4 flex items-end justify-between gap-1.5 sm:gap-2.5 border-t border-pure-white/25"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(229,9,20,0.14) 0%, rgba(18,10,14,0.88) 48%, rgba(8,8,12,0.96) 100%)',
                  backdropFilter: 'blur(10px) saturate(165%)',
                  WebkitBackdropFilter: 'blur(10px) saturate(165%)',
                  boxShadow: '0 -14px 30px rgba(0,0,0,0.50), inset 0 1px 0 rgba(255,255,255,0.28)'
                }}
              >
                <div className="min-w-0" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.85)' }}>
                  <p className="font-label text-[9px] sm:text-label-sm uppercase tracking-wider text-primary-container truncate">
                    {p.subcategory ? `${p.category} · ${p.subcategory}` : p.category}
                  </p>
                  <h3 className="font-title text-[13px] sm:text-title-lg text-on-surface-dark mt-0.5 leading-tight line-clamp-2">
                    {p.name}
                  </h3>
                  <p className="font-body text-[10px] sm:text-body-sm text-on-surface-dark-variant mt-0.5 sm:mt-1 truncate">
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
                  className="shrink-0 inline-flex items-center justify-center px-2.5 sm:px-3.5 h-7 sm:h-9 rounded-full bg-primary hover:bg-dark-red text-on-primary border border-pure-white/20 font-label text-[9px] sm:text-label-sm uppercase tracking-wider whitespace-nowrap transition-colors duration-state-change"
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
  );
});

const FactoryBenefitsSection = memo(function FactoryBenefitsSection({ settings = {}, edition = 'standard' }) {
  const trustBadges = [
    { icon: 'verified', label: settings.factory_badge || 'Custom Teamwear Manufacturer' },
    { icon: 'view_in_ar', label: settings.proofs_badge || 'Free 3D Proofs' },
    { icon: 'schedule', label: settings.turnaround_badge ? `${settings.turnaround_badge} Production` : '7-10 Day Production' },
    { icon: 'fact_check', label: 'Strict Quality Control' },
    { icon: 'public', label: settings.worldwide_shipping ? 'International Shipping' : 'Worldwide Delivery' }
  ];

  return (
    <section id="factory-benefits" className="bg-surface text-on-surface py-8 sm:py-16 border-b border-outline">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 md:px-6">
        <div className="max-w-2xl mb-4 sm:mb-10">
          <p className="font-label text-[9px] sm:text-label-md uppercase tracking-widest text-primary mb-0.5 sm:mb-1">MANUFACTURER ADVANTAGE</p>
          <h2 className="font-headline text-[22px] leading-tight sm:text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface">FACTORY DIRECT PRECISION</h2>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-4 md:gap-6">
          <article className={`bg-surface text-on-surface border border-outline ${
            edition === 'rounded-red' ? 'rounded-2xl sm:rounded-3xl' : 'rounded-xl sm:rounded-2xl'
          } p-2.5 sm:p-5 md:p-6 flex flex-col gap-1.5 sm:gap-3 shadow-sm hover:shadow-md transition-shadow min-w-0`}>
            <header className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
              <span className="material-symbols-outlined text-primary text-base sm:text-headline-sm shrink-0" aria-hidden="true">precision_manufacturing</span>
              <div className="min-w-0">
                <h3 className="font-title text-[10.5px] leading-tight sm:text-title-lg text-on-surface">Factory Direct Manufacturing</h3>
                <p className="font-body text-[8px] leading-tight sm:text-body-sm text-on-surface-variant mt-0.5 sm:mt-0">Direct-from-floor pricing</p>
              </div>
            </header>
            <p className="font-body text-[8.5px] leading-[11.5px] sm:text-body-md text-on-surface-variant">
              Every jersey, compression top, and team short is cut, printed, and sewn in-house with zero broker markups.
            </p>
          </article>

          <article className={`bg-surface text-on-surface border border-outline ${
            edition === 'rounded-red' ? 'rounded-2xl sm:rounded-3xl' : 'rounded-xl sm:rounded-2xl'
          } p-2.5 sm:p-5 md:p-6 flex flex-col gap-1.5 sm:gap-3 shadow-sm hover:shadow-md transition-shadow min-w-0`}>
            <header className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
              <span className="material-symbols-outlined text-primary text-base sm:text-headline-sm shrink-0" aria-hidden="true">palette</span>
              <div className="min-w-0">
                <h3 className="font-title text-[10.5px] leading-tight sm:text-title-lg text-on-surface">Sublimation Quality</h3>
                <p className="font-body text-[8px] leading-tight sm:text-body-sm text-on-surface-variant mt-0.5 sm:mt-0">Crack-proof &amp; fade-resistant</p>
              </div>
            </header>
            <p className="font-body text-[8.5px] leading-[11.5px] sm:text-body-md text-on-surface-variant">
              High-density dye sublimation fuses artwork directly into moisture-wicking fibers so colors stay sharp wash after wash.
            </p>
          </article>

          <article className={`bg-surface text-on-surface border border-outline ${
            edition === 'rounded-red' ? 'rounded-2xl sm:rounded-3xl' : 'rounded-xl sm:rounded-2xl'
          } p-2.5 sm:p-5 md:p-6 flex flex-col gap-1.5 sm:gap-3 shadow-sm hover:shadow-md transition-shadow min-w-0`}>
            <header className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
              <span className="material-symbols-outlined text-primary text-base sm:text-headline-sm shrink-0" aria-hidden="true">support_agent</span>
              <div className="min-w-0">
                <h3 className="font-title text-[10.5px] leading-tight sm:text-title-lg text-on-surface">Dedicated Team Support</h3>
                <p className="font-body text-[8px] leading-tight sm:text-body-sm text-on-surface-variant mt-0.5 sm:mt-0">Roster &amp; artwork specialists</p>
              </div>
            </header>
            <p className="font-body text-[8.5px] leading-[11.5px] sm:text-body-md text-on-surface-variant">
              From vector logo cleanup to multi-size player rosters, a dedicated coordinator guides your order from 3D proof to delivery.
            </p>
          </article>
        </div>

        {/* Trust Indicators Strip */}
        <div className="mt-4 sm:mt-8 pt-4 sm:pt-6 border-t border-outline grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4">
          {trustBadges.map((b, idx) => (
            <div key={idx} className="flex items-center gap-1.5 sm:gap-2 text-on-surface min-w-0">
              <span className="material-symbols-outlined text-primary text-sm sm:text-title-md shrink-0" aria-hidden="true">{b.icon}</span>
              <span className="font-label text-[9px] sm:text-label-md uppercase truncate">{b.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

const ExploreCategoriesSection = memo(function ExploreCategoriesSection({ exploreCategories = [], onNavigate }) {
  const exploreList = exploreCategories;

  return (
    <section id="all-categories" className="py-8 sm:py-16 bg-surface-dark border-b border-outline-dark overflow-hidden">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 md:px-6">
        <div className="flex items-end justify-between gap-3 mb-5 sm:mb-10">
          <div>
            <p className="font-label text-[8.5px] sm:text-label-sm uppercase tracking-widest text-on-surface-dark-variant">
              FIND YOUR GEAR. DEFINE YOUR PERFORMANCE.
            </p>
            <h2 className="font-display text-[24px] leading-tight sm:text-display-lg-mobile lg:text-display-lg uppercase text-on-surface-dark mt-0.5 sm:mt-1">
              EXPLORE ALL <span className="text-athletic-red">CATEGORIES</span>
            </h2>
            <div className="w-12 sm:w-20 h-0.5 sm:h-1 bg-athletic-red mt-1.5 sm:mt-3"></div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog', { category: 'All Sports', subcategory: '', search: '' })}
            className="inline-flex items-center gap-1 sm:gap-1.5 font-label text-[9px] sm:text-label-sm uppercase tracking-wider text-on-surface-dark-variant hover:text-athletic-red transition-colors duration-state-change shrink-0 whitespace-nowrap"
          >
            <span>Full Catalog</span>
            <span className="material-symbols-outlined text-sm sm:text-title-md" aria-hidden="true">arrow_forward</span>
          </button>
        </div>
      </div>

      <div id="all-categories-grid" className="w-full px-2.5 sm:px-0 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
        {exploreList.slice(0, 4).map((cat) => (
          <button
            key={cat.id || cat.code}
            type="button"
            onClick={() => onNavigate('catalog', { category: !cat.catalog_cat || cat.catalog_cat === 'All' ? 'All Sports' : cat.catalog_cat })}
            className="group relative flex flex-col rounded-sm bg-surface-dark-container border border-outline-dark hover:border-athletic-red shadow-[0_20px_42px_-10px_rgba(0,0,0,0.92),0_10px_24px_-8px_rgba(229,9,20,0.32)] -translate-y-1 hover:translate-y-0 hover:shadow-none transition-all duration-300 overflow-hidden text-left"
          >
            <div className="relative w-full">
              {cat.cutout ? (
                <div className="relative h-32 sm:h-56 w-full overflow-hidden bg-surface-dark flex items-center justify-center">
                  <div
                    className="absolute inset-0 pointer-events-none opacity-70 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: 'radial-gradient(circle at 50% 45%, rgba(229,9,20,0.24) 0%, rgba(17,17,17,0) 72%)'
                    }}
                  ></div>
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="relative z-10 h-full w-auto object-contain pt-2 sm:pt-3 group-hover:scale-105 transition-transform duration-carousel-rotate"
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-10 sm:h-16 pointer-events-none z-20"
                    style={{
                      background: 'linear-gradient(to top, #111111 0%, transparent 100%)'
                    }}
                  ></div>
                </div>
              ) : cat.cover ? (
                <div className="relative h-32 sm:h-56 w-full overflow-hidden bg-surface-dark">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-carousel-rotate"
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-10 sm:h-16 pointer-events-none"
                    style={{
                      background: 'linear-gradient(to top, #111111 0%, transparent 100%)'
                    }}
                  ></div>
                </div>
              ) : (
                <div className="relative h-32 sm:h-56 w-full overflow-hidden bg-[#040507] flex items-center justify-center">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="relative z-10 w-full h-full object-contain py-1.5 sm:py-2 group-hover:scale-105 transition-transform duration-carousel-rotate"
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
                    className="absolute inset-x-0 bottom-0 h-10 sm:h-16 pointer-events-none z-20"
                    style={{
                      background: 'linear-gradient(to top, #111111 0%, transparent 100%)'
                    }}
                  ></div>
                </div>
              )}

              <span className="absolute top-2 left-2 sm:top-3 sm:left-3 z-20 px-1.5 py-0.5 sm:px-2 rounded-sm bg-surface-dark/90 border border-outline-dark font-mono text-[9px] sm:text-label-sm text-on-surface-dark-variant group-hover:border-athletic-red group-hover:text-athletic-red transition-colors duration-300">
                {cat.code}
              </span>
            </div>

            <div className="p-2.5 sm:p-5 w-full flex items-end justify-between gap-2 sm:gap-3 border-t border-outline-dark group-hover:border-athletic-red/60 transition-colors duration-300 bg-surface-dark-container">
              <div className="min-w-0">
                <span className="font-label text-[8px] sm:text-label-sm uppercase tracking-wider text-primary-container block truncate">
                  {cat.division}
                </span>
                <h3 className="font-display text-[13px] leading-tight sm:text-headline-sm uppercase text-on-surface-dark group-hover:text-athletic-red transition-colors duration-300 mt-0.5">
                  {cat.name}
                </h3>
                <p className="font-body text-[9.5px] sm:text-body-sm text-on-surface-dark-variant mt-0.5 sm:mt-1 truncate">
                  {cat.description}
                </p>
              </div>
              <span className="w-6 h-6 sm:w-9 sm:h-9 rounded-sm bg-surface-dark border border-outline-dark group-hover:bg-athletic-red group-hover:border-athletic-red text-on-surface-dark flex items-center justify-center shrink-0 transition-colors duration-300">
                <span className="material-symbols-outlined text-xs sm:text-title-md" aria-hidden="true">north_east</span>
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
});

const TestimonialsSection = memo(function TestimonialsSection({ testimonials = [], edition = 'standard' }) {
  const testimonialList = testimonials;

  return (
    <section id="testimonials" className="bg-surface text-on-surface py-8 sm:py-16 border-b border-outline">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 md:px-6">
        <div className="max-w-2xl mb-4 sm:mb-10">
          <p className="font-label text-[9px] sm:text-label-md uppercase tracking-widest text-primary mb-0.5 sm:mb-1">COACHES &amp; DIRECTORS</p>
          <h2 className="font-headline text-[22px] leading-tight sm:text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface">TRUSTED ACROSS THE NATION</h2>
        </div>

        <div className="flex flex-nowrap items-stretch gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-2.5 px-2.5 pb-1 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible">
          {testimonialList.map((t, idx) => (
            <div key={t.id || idx} className={`w-[240px] sm:w-[275px] md:w-auto shrink-0 snap-start p-3.5 sm:p-6 border border-outline ${
              edition === 'rounded-red' ? 'rounded-2xl sm:rounded-3xl' : 'rounded-xl sm:rounded-2xl'
            } bg-surface-container-low flex flex-col justify-between shadow-sm`}>
              <div>
                <div className="flex items-center gap-0.5 sm:gap-1 text-athletic-red mb-2 sm:mb-3">
                  {[...Array(Math.max(1, Number(t.rating) || 5))].map((_, i) => (
                    <span key={i} className="material-symbols-outlined text-xs sm:text-sm">star</span>
                  ))}
                </div>
                <p className="font-body text-body-sm sm:text-body-md text-on-surface italic">
                  "{t.quote}"
                </p>
              </div>
              <div className="pt-3 mt-3 sm:pt-4 sm:mt-4 border-t border-outline flex items-center gap-2.5 sm:gap-3">
                {t.avatar && (
                  <img src={t.avatar} alt={t.author} className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover border border-outline shrink-0" />
                )}
                <div className="min-w-0">
                  <h4 className="font-title text-body-sm sm:text-title-sm text-on-surface truncate">{t.author}</h4>
                  <p className="font-body text-[10px] sm:text-body-xs text-on-surface-variant truncate">{t.role} • <span className="text-athletic-red font-semibold">{t.sport}</span></p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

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
  return (
    <div className="flex-1">
      <HeroCarouselSection
        heroCards={heroCards}
        settings={settings}
        edition={edition}
        onNavigate={onNavigate}
      />

      <SportCategoriesSection
        categories={categories}
        onNavigate={onNavigate}
      />

      <RunwayShowcaseSection
        runwayKits={runwayKits}
        onNavigate={onNavigate}
      />

      <ProductsConveyorSection
        products={products}
        onNavigate={onNavigate}
        onSelectProduct={onSelectProduct}
      />

      <FactoryBenefitsSection
        settings={settings}
        edition={edition}
      />

      <ExploreCategoriesSection
        exploreCategories={exploreCategories}
        onNavigate={onNavigate}
      />

      <TestimonialsSection
        testimonials={testimonials}
        edition={edition}
      />
    </div>
  );
}
