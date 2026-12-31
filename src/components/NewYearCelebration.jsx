import { useEffect, useRef } from 'react';

// Active until 00:00 IST on 2nd January 2027
export const NEW_YEAR_2027_END_MS = Date.parse('2027-01-02T00:00:00+05:30');

export function isNewYear2027Active(now = Date.now()) {
  return now < NEW_YEAR_2027_END_MS;
}

const SPARKLES = [
  { left: '4%', delay: '0s', duration: '9.5s', size: 14, kind: 'star' },
  { left: '11%', delay: '2.2s', duration: '11.2s', size: 7, kind: 'dot' },
  { left: '18%', delay: '4.1s', duration: '10.4s', size: 11, kind: 'star' },
  { left: '26%', delay: '1.3s', duration: '12.0s', size: 6, kind: 'confetti' },
  { left: '34%', delay: '5.5s', duration: '9.8s', size: 12, kind: 'star' },
  { left: '43%', delay: '3.0s', duration: '11.6s', size: 6, kind: 'dot' },
  { left: '52%', delay: '0.8s', duration: '10.8s', size: 10, kind: 'confetti' },
  { left: '61%', delay: '4.7s', duration: '12.2s', size: 13, kind: 'star' },
  { left: '69%', delay: '2.0s', duration: '9.6s', size: 6, kind: 'dot' },
  { left: '76%', delay: '6.1s', duration: '11.0s', size: 12, kind: 'star' },
  { left: '83%', delay: '1.6s', duration: '10.2s', size: 7, kind: 'confetti' },
  { left: '89%', delay: '3.8s', duration: '11.8s', size: 13, kind: 'star' },
  { left: '94%', delay: '5.0s', duration: '9.4s', size: 6, kind: 'dot' },
  { left: '97%', delay: '0.5s', duration: '12.4s', size: 10, kind: 'confetti' },
];

export function NewYearFestiveOverlay() {
  return (
    <div className="ny-overlay" aria-hidden="true">
      <svg
        className="ny-garland"
        viewBox="0 0 1200 42"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path
          d="M0 6 Q150 38 300 8 T600 8 T900 8 T1200 6"
          fill="none"
          stroke="url(#nyGarlandGrad)"
          strokeWidth="1.6"
          opacity="0.7"
        />
        <defs>
          <linearGradient id="nyGarlandGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d4af37" stopOpacity="0.2" />
            <stop offset="25%" stopColor="#f2d272" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#d4af37" stopOpacity="0.8" />
            <stop offset="75%" stopColor="#f2d272" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <circle cx="150" cy="23" r="3" fill="#f3d473" />
        <circle cx="300" cy="8" r="2.2" fill="#e5b84b" />
        <circle cx="450" cy="24" r="3" fill="#f3d473" />
        <circle cx="600" cy="8" r="2.4" fill="#d4af37" />
        <circle cx="750" cy="24" r="3" fill="#f3d473" />
        <circle cx="900" cy="8" r="2.2" fill="#e5b84b" />
        <circle cx="1050" cy="23" r="3" fill="#f3d473" />
      </svg>

      {SPARKLES.map((item, idx) => (
        <span
          key={idx}
          className={`ny-sparkle ny-sparkle-${item.kind}`}
          style={{
            left: item.left,
            width: `${item.size}px`,
            height: `${item.size}px`,
            animationDelay: item.delay,
            animationDuration: item.duration,
          }}
        >
          {item.kind === 'star' && (
            <svg viewBox="0 0 24 24" width={item.size} height={item.size} fill="currentColor">
              <path d="M12 0L14.9 9.1L24 12L14.9 14.9L12 24L9.1 14.9L0 12L9.1 9.1L12 0Z" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}

const FIREWORK_COLORS = ['#fff5cc', '#f6d67c', '#e6b84f', '#ffdba0', '#ffffff'];

function FireworksCanvas({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let rafId = null;
    let lastTime = performance.now();
    let launchTimer = 0.25;
    let nextDelay = 1.05;
    const rockets = [];
    const particles = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnBurst = (cx, cy, scale = 1) => {
      const count = Math.floor((42 + Math.random() * 24) * scale);
      const baseColor =
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = (58 + Math.random() * 96) * scale;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 1.05 + Math.random() * 0.75,
          size: 1.1 + Math.random() * 1.9,
          color: Math.random() > 0.3 ? baseColor : '#fff8dc',
          trail: [],
        });
      }
      // Bright center flash particle
      particles.push({
        x: cx,
        y: cy,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 0.28,
        size: 18 * scale,
        color: '#fff6d1',
        isFlash: true,
        trail: [],
      });
    };

    const launchRocket = (preferredZone) => {
      let targetX = width * (0.2 + Math.random() * 0.6);
      if (preferredZone === 'left') {
        targetX = width * (0.14 + Math.random() * 0.2);
      } else if (preferredZone === 'right') {
        targetX = width * (0.66 + Math.random() * 0.2);
      } else if (preferredZone === 'center') {
        targetX = width * (0.38 + Math.random() * 0.24);
      }
      const targetY = height * (0.14 + Math.random() * 0.22);
      const startX = targetX + (Math.random() - 0.5) * 32;
      const startY = height * 0.56;
      const travelTime = 0.55 + Math.random() * 0.25;
      rockets.push({
        x: startX,
        y: startY,
        vx: (targetX - startX) / travelTime,
        vy: (targetY - startY) / travelTime,
        targetY,
        life: 0,
        travelTime,
        trail: [],
      });
    };

    resize();
    // Opening celebratory bursts right away in upper left & right sky
    spawnBurst(width * 0.23, height * 0.22, 0.98);
    spawnBurst(width * 0.78, height * 0.2, 0.92);

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    observer?.observe(canvas);
    window.addEventListener('resize', resize);

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      launchTimer -= dt;
      if (launchTimer <= 0) {
        const zones = ['left', 'right', 'center'];
        const zone = zones[Math.floor(Math.random() * zones.length)];
        launchRocket(zone);
        launchTimer = nextDelay;
        nextDelay = 0.75 + Math.random() * 0.95;
      }

      // Draw rising rockets
      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.life += dt;

        ctx.beginPath();
        for (let t = 0; t < r.trail.length; t += 1) {
          const pt = r.trail[t];
          if (t === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = 'rgba(255, 228, 150, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        if (r.life >= r.travelTime || r.y <= r.targetY) {
          spawnBurst(r.x, r.y, 0.78 + Math.random() * 0.35);
          rockets.splice(i, 1);
        }
      }

      // Draw bursting golden particles
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const progress = p.life / p.maxLife;
        const alpha = Math.max(0, 1 - progress * progress);

        if (p.isFlash) {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          grad.addColorStop(0, `rgba(255, 246, 209, ${alpha * 0.65})`);
          grad.addColorStop(1, 'rgba(255, 214, 120, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 6) p.trail.shift();

        p.vx *= 0.972;
        p.vy = p.vy * 0.972 + 46 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // Golden streak tail
        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let t = 1; t < p.trail.length; t += 1) {
            ctx.lineTo(p.trail[t].x, p.trail[t].y);
          }
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = alpha * 0.55;
          ctx.lineWidth = Math.max(0.7, p.size * 0.65);
          ctx.stroke();
        }

        // Twinkling spark tip
        const twinkle = 0.72 + 0.28 * Math.sin(p.life * 28 + i);
        ctx.globalAlpha = alpha * twinkle;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - progress * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  return <canvas ref={canvasRef} className="ny-fireworks-canvas" aria-hidden="true" />;
}

export function NewYearPopup({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop ny-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="ny-modal ny-modal-photo"
        role="dialog"
        aria-modal="true"
        aria-labelledby="nyModalTitle"
      >
        <picture className="ny-modal-picture">
          <source
            media="(max-width: 640px)"
            srcSet="/images/new-year-2027-bg-mobile.jpg"
          />
          <img
            src="/images/new-year-2027-bg.jpg"
            alt="Handmade botanical soaps by candlelight with gold ribbon, flowers, and warm city lights"
            className="ny-modal-bg-img"
          />
        </picture>
        <FireworksCanvas active={isOpen} />

        <button
          type="button"
          className="ny-modal-close"
          onClick={onClose}
          aria-label="Close New Year greeting"
        >
          &times;
        </button>

        <div className="ny-overlay-content">
          <div className="ny-title-block">
            <h2 id="nyModalTitle" className="ny-script-title">
              Happy New Year
            </h2>
            <div className="ny-year-wrap">
              <span className="ny-year-glint ny-glint-left" aria-hidden="true">&#10022;</span>
              <span className="ny-year-text">2027</span>
              <span className="ny-year-glint ny-glint-right" aria-hidden="true">&#10022;</span>
            </div>
          </div>

          <p className="ny-overlay-msg">
            Wishing you and your loved ones a joyful, healthy, and naturally radiant year ahead. Thank you for welcoming Jyo&apos;s Signature into your daily rituals.
          </p>
          <p className="ny-overlay-sign">&mdash; The Jyo&apos;s Signature Family</p>

          <button
            type="button"
            className="ny-overlay-cta"
            onClick={onClose}
          >
            Explore 2027 Collection
          </button>
        </div>
      </div>
    </div>
  );
}
