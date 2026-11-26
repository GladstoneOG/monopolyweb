// src/components/board/GameVfxOverlay.tsx
import React, { useEffect, useRef } from 'react';
import {
  AngelIcon,
  ArrowRightIcon,
  BanknoteIcon,
  CrownIcon,
  DicesIcon,
  LandmarkIcon,
  PartyIcon,
  ShieldIcon,
  SparklesIcon,
  ZapIcon,
} from '../shared/GameIcons';
import { MiniSpecialCardIcon } from '../shared/IllustratedCard';

export type ActiveVfxEvent =
  | {
      id: string;
      kind: 'cash-flow';
      fromName: string;
      toName: string;
      amount: number;
      isRent?: boolean;
      multiplier?: number;
      fromColor?: string;
      toColor?: string;
    }
  | {
      id: string;
      kind: 'salary';
      playerName: string;
      amount: number;
      playerColor: string;
    }
  | {
      id: string;
      kind: 'card-gain';
      cardType: 'angel' | 'odd_even' | 'jail_free';
      playerName: string;
      targetCornerIndex: number;
      playerColor: string;
    }
  | {
      id: string;
      kind: 'angel-shield';
      mode: 'rent' | 'defense';
      playerName: string;
      tileName?: string;
    }
  | {
      id: string;
      kind: 'landmark';
      cityName: string;
      landmarkName: string;
      tileIndex: number;
      playerName: string;
      playerColor: string;
    }
  | {
      id: string;
      kind: 'takeover';
      cityName: string;
      fromName: string;
      toName: string;
      amount: number;
      playerColor: string;
    }
  | {
      id: string;
      kind: 'festival';
      cityName: string;
      playerName: string;
      playerColor: string;
    }
  | {
      id: string;
      kind: 'doubles';
      playerName: string;
      d1: number;
      d2: number;
      playerColor: string;
    }
  | {
      id: string;
      kind: 'color-monopoly';
      playerName: string;
      colorLabel: string;
      colorHex: string;
      playerColor: string;
    };

interface GameVfxOverlayProps {
  events: readonly ActiveVfxEvent[];
}

interface CanvasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  rot: number;
  vRot: number;
  flipPhase: number;
  kind: 'confetti' | 'spark' | 'coin';
}

const SPECIAL_CARD_META: Record<
  'angel' | 'odd_even' | 'jail_free',
  { label: string; badgeClass: string }
> = {
  angel: { label: 'Angel Card', badgeClass: 'card-angel' },
  odd_even: { label: 'Odd/Even Dice', badgeClass: 'card-odd-even' },
  jail_free: { label: 'Jail Free Card', badgeClass: 'card-jail-free' },
};

const FESTIVE_COLORS = ['#fbbf24', '#38bdf8', '#f43f5e', '#34d399', '#a78bfa', '#ffffff'];

export const GameVfxOverlay: React.FC<GameVfxOverlayProps> = React.memo(({ events }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<CanvasParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const seenIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || events.length === 0) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    let spawnedAny = false;

    const addConfettiCannon = (originX: number, originY: number, dirX: number, count: number, palette: string[]) => {
      for (let i = 0; i < count; i++) {
        const speed = 260 + Math.random() * 440;
        const spread = -Math.PI / 2 + dirX * 0.42 + (Math.random() - 0.5) * 0.85;
        particlesRef.current.push({
          x: originX,
          y: originY,
          vx: Math.cos(spread) * speed,
          vy: Math.sin(spread) * speed - 60,
          gravity: 540,
          drag: 0.985,
          size: 5 + Math.random() * 5,
          color: palette[i % palette.length],
          alpha: 1,
          life: 0,
          maxLife: 1.45 + Math.random() * 0.65,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 14,
          flipPhase: Math.random() * Math.PI * 2,
          kind: 'confetti',
        });
      }
    };

    const addAerialFirework = (cx: number, cy: number, palette: string[], rays = 36) => {
      for (let i = 0; i < rays; i++) {
        const angle = (i / rays) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
        const speed = 130 + Math.random() * 230;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 220,
          drag: 0.94,
          size: 2.6 + Math.random() * 2.4,
          color: palette[i % palette.length],
          alpha: 1,
          life: 0,
          maxLife: 0.95 + Math.random() * 0.45,
          rot: 0,
          vRot: 0,
          flipPhase: 0,
          kind: 'spark',
        });
      }
    };

    const addCoinShower = (cx: number, cy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
        const speed = 180 + Math.random() * 280;
        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 60,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 680,
          drag: 0.99,
          size: 5.5 + Math.random() * 2.5,
          color: i % 3 === 0 ? '#fef08a' : '#fbbf24',
          alpha: 1,
          life: 0,
          maxLife: 1.05 + Math.random() * 0.35,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 10,
          flipPhase: Math.random() * Math.PI,
          kind: 'coin',
        });
      }
    };

    for (const ev of events) {
      if (seenIdsRef.current.has(ev.id)) continue;
      seenIdsRef.current.add(ev.id);
      if (seenIdsRef.current.size > 80) {
        const first = seenIdsRef.current.values().next().value;
        if (first) seenIdsRef.current.delete(first);
      }

      if (ev.kind === 'doubles') {
        spawnedAny = true;
        addConfettiCannon(w * 0.24, h * 0.78, 0.55, 24, [ev.playerColor, '#fbbf24', '#38bdf8', '#ffffff']);
        addConfettiCannon(w * 0.76, h * 0.78, -0.55, 24, [ev.playerColor, '#fbbf24', '#fde047', '#ffffff']);
      } else if (ev.kind === 'color-monopoly') {
        spawnedAny = true;
        addAerialFirework(w * 0.32, h * 0.28, [ev.colorHex, '#fbbf24', '#ffffff'], 34);
        addAerialFirework(w * 0.68, h * 0.26, [ev.colorHex, '#fef08a', ev.playerColor], 34);
        addConfettiCannon(w * 0.5, h * 0.72, 0, 32, [ev.colorHex, '#fbbf24', '#ffffff', '#38bdf8']);
      } else if (ev.kind === 'landmark') {
        spawnedAny = true;
        addAerialFirework(w * 0.28, h * 0.24, ['#fbbf24', '#fef08a', '#ffffff'], 40);
        addAerialFirework(w * 0.72, h * 0.24, ['#34d399', '#fbbf24', '#ffffff'], 40);
        addAerialFirework(w * 0.5, h * 0.18, [ev.playerColor, '#fde047', '#ffffff'], 42);
        addConfettiCannon(w * 0.22, h * 0.82, 0.6, 26, ['#fbbf24', '#34d399', '#ffffff']);
        addConfettiCannon(w * 0.78, h * 0.82, -0.6, 26, ['#fbbf24', '#38bdf8', '#ffffff']);
      } else if (ev.kind === 'festival') {
        spawnedAny = true;
        addAerialFirework(w * 0.3, h * 0.28, ['#f43f5e', '#fbbf24', '#38bdf8'], 36);
        addAerialFirework(w * 0.7, h * 0.28, ['#a78bfa', '#34d399', '#fde047'], 36);
        addConfettiCannon(w * 0.5, h * 0.8, 0, 30, FESTIVE_COLORS);
      } else if (ev.kind === 'cash-flow' && ev.isRent) {
        spawnedAny = true;
        const mult = ev.multiplier ?? 1;
        addCoinShower(w * 0.5, h * 0.35, mult >= 4 ? 32 : 16);
        if (mult >= 4) {
          addAerialFirework(w * 0.5, h * 0.28, ['#fbbf24', '#f43f5e', '#ffffff'], 28);
        }
      } else if (ev.kind === 'salary') {
        spawnedAny = true;
        addCoinShower(w * 0.5, h * 0.26, 18);
      }
    }

    if (spawnedAny && rafRef.current === null) {
      let lastTime = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) {
          rafRef.current = null;
          return;
        }

        const dpr = canvas.width / Math.max(1, window.innerWidth);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const nextList: CanvasParticle[] = [];
        for (const p of particlesRef.current) {
          p.life += dt;
          if (p.life >= p.maxLife) continue;

          p.vx *= Math.pow(p.drag, dt * 60);
          p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vRot * dt;
          p.flipPhase += 9 * dt;

          const t = p.life / p.maxLife;
          p.alpha = t < 0.7 ? 1 : Math.max(0, 1 - (t - 0.7) / 0.3);

          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x * dpr, p.y * dpr);

          if (p.kind === 'confetti') {
            ctx.rotate(p.rot);
            const scaleY = Math.max(0.22, Math.abs(Math.cos(p.flipPhase)));
            ctx.scale(1, scaleY);
            ctx.fillStyle = p.color;
            ctx.fillRect((-p.size * dpr) / 2, (-p.size * 0.55 * dpr) / 2, p.size * dpr, p.size * 0.55 * dpr);
          } else if (p.kind === 'coin') {
            ctx.fillStyle = p.color;
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 1.4 * dpr;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size * dpr, p.size * Math.max(0.3, Math.abs(Math.cos(p.flipPhase))) * dpr, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 8 * dpr;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * dpr, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
          nextList.push(p);
        }

        particlesRef.current = nextList;
        if (nextList.length > 0) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    }
  }, [events]);

  return (
    <div className="game-vfx-overlay" style={{ pointerEvents: 'none' }} aria-live="polite">
      <canvas ref={canvasRef} className="game-vfx-canvas" aria-hidden="true" />

      {events.map((ev) => {
        switch (ev.kind) {
          case 'cash-flow':
            return (
              <div
                key={ev.id}
                className={`vfx-cash-banner ${ev.isRent ? 'is-rent' : ''}`}
              >
                <span className="vfx-cash-party from">
                  {ev.fromColor && (
                    <span className="vfx-color-dot" style={{ background: ev.fromColor }} />
                  )}
                  <span className="vfx-party-name">{ev.fromName}</span>
                </span>
                <span className="vfx-cash-amount">-${ev.amount.toLocaleString()}</span>
                {ev.isRent && (ev.multiplier ?? 1) > 1 && (
                  <span className={`vfx-mult-pill mult-${ev.multiplier}`}>×{ev.multiplier}</span>
                )}
                <span
                  className="vfx-cash-arrow"
                  style={{ display: 'inline-flex', alignItems: 'center' }}
                >
                  <ArrowRightIcon size={14} />
                </span>
                <span className="vfx-cash-party to">
                  {ev.toColor && (
                    <span className="vfx-color-dot" style={{ background: ev.toColor }} />
                  )}
                  <span className="vfx-party-name">{ev.toName}</span>
                </span>
              </div>
            );

          case 'doubles':
            return (
              <div
                key={ev.id}
                className="vfx-doubles-banner"
                style={{ ['--vfx-player-color' as string]: ev.playerColor }}
              >
                <ZapIcon size={16} color="#fde047" />
                <DicesIcon size={16} color="#ffffff" />
                <span className="vfx-banner-headline">
                  DOUBLES! {ev.d1} + {ev.d2}
                </span>
                <span className="vfx-doubles-sub">{ev.playerName} rolls again</span>
              </div>
            );

          case 'color-monopoly':
            return (
              <div
                key={ev.id}
                className="vfx-monopoly-banner"
                style={{
                  ['--vfx-player-color' as string]: ev.playerColor,
                  ['--vfx-group-color' as string]: ev.colorHex,
                }}
              >
                <span
                  className="vfx-sparkle-cluster"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  aria-hidden="true"
                >
                  <SparklesIcon size={14} color="#fde047" />
                  <CrownIcon size={16} color="#fde047" />
                  <SparklesIcon size={14} color="#fde047" />
                </span>
                <div className="vfx-banner-headline">
                  {ev.colorLabel} Monopoly · ×2 Rent
                </div>
                <div className="vfx-banner-sub">{ev.playerName} completed the color set</div>
              </div>
            );

          case 'salary':
            return (
              <div
                key={ev.id}
                className="vfx-salary-banner"
                style={{ ['--vfx-player-color' as string]: ev.playerColor }}
              >
                <span className="vfx-salary-glow" />
                <span
                  className="vfx-salary-text"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <BanknoteIcon size={16} color="#fde047" />
                  <span>
                    {ev.playerName} +${ev.amount.toLocaleString()} Salary
                  </span>
                </span>
              </div>
            );

          case 'card-gain': {
            const meta = SPECIAL_CARD_META[ev.cardType];
            return (
              <div
                key={ev.id}
                className={`vfx-flying-special-card corner-${ev.targetCornerIndex} ${meta.badgeClass}`}
                style={{ ['--vfx-player-color' as string]: ev.playerColor }}
              >
                <div className="vfx-special-card-inner">
                  <div className="vfx-special-card-icon">
                    <MiniSpecialCardIcon type={ev.cardType} size={32} />
                  </div>
                  <div className="vfx-special-card-tag">+1 {meta.label}</div>
                  <div className="vfx-special-card-owner">{ev.playerName}</div>
                </div>
              </div>
            );
          }

          case 'angel-shield':
            return (
              <div key={ev.id} className={`vfx-angel-burst mode-${ev.mode}`}>
                <div className="vfx-angel-halo" />
                <svg className="vfx-angel-wings" viewBox="0 0 220 90" aria-hidden="true">
                  <path
                    d="M106 58 C84 56 64 46 46 28 C28 10 12 8 6 14 C16 24 22 32 34 38 C18 35 12 34 8 38 C22 46 32 49 48 51 C30 53 20 55 16 60 C34 64 58 66 86 64 Z"
                    fill="url(#vfxWingGrad)"
                  />
                  <path
                    d="M114 58 C136 56 156 46 174 28 C192 10 208 8 214 14 C204 24 198 32 186 38 C202 35 208 34 212 38 C198 46 188 49 172 51 C190 53 200 55 204 60 C186 64 162 66 134 64 Z"
                    fill="url(#vfxWingGrad)"
                  />
                  <defs>
                    <linearGradient id="vfxWingGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="55%" stopColor="#fef08a" />
                      <stop offset="100%" stopColor="#f59e0b" />
                    </linearGradient>
                  </defs>
                </svg>
                <div
                  className="vfx-angel-title"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  {ev.mode === 'rent' ? (
                    <>
                      <AngelIcon size={18} color="#fde047" />
                      <span>Rent Waived</span>
                    </>
                  ) : (
                    <>
                      <ShieldIcon size={18} color="#fde047" />
                      <span>Takeover Blocked</span>
                    </>
                  )}
                </div>
                <div className="vfx-angel-sub">
                  {ev.playerName}
                  {ev.tileName ? ` • ${ev.tileName}` : ''}
                </div>
              </div>
            );

          case 'landmark':
            return (
              <div
                key={ev.id}
                className="vfx-landmark-banner"
                style={{ ['--vfx-player-color' as string]: ev.playerColor }}
              >
                <span
                  className="vfx-sparkle-cluster"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  aria-hidden="true"
                >
                  <SparklesIcon size={14} color="#fde047" />
                  <LandmarkIcon size={16} color="#fde047" />
                  <SparklesIcon size={14} color="#fde047" />
                </span>
                <div className="vfx-banner-headline">
                  {ev.landmarkName} Built ({ev.cityName}) · ×2 Rent
                </div>
                <div className="vfx-banner-sub">{ev.playerName} locked this city permanently</div>
              </div>
            );

          case 'takeover':
            return (
              <div
                key={ev.id}
                className="vfx-takeover-banner"
                style={{ ['--vfx-player-color' as string]: ev.playerColor }}
              >
                <div
                  className="vfx-banner-headline"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <ZapIcon size={16} color="#fde047" />
                  <span>
                    {ev.toName} Acquired {ev.cityName} (${ev.amount.toLocaleString()})
                  </span>
                </div>
                <div className="vfx-banner-sub">Bought out from {ev.fromName}</div>
              </div>
            );

          case 'festival':
            return (
              <div
                key={ev.id}
                className="vfx-festival-banner"
                style={{ ['--vfx-player-color' as string]: ev.playerColor }}
              >
                <span
                  className="vfx-confetti-dots"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  aria-hidden="true"
                >
                  <SparklesIcon size={14} color="#fde047" />
                  <PartyIcon size={16} color="#fde047" />
                  <SparklesIcon size={14} color="#fde047" />
                </span>
                <div className="vfx-banner-headline">Festival: {ev.cityName} · ×2 Rent</div>
                <div className="vfx-banner-sub">Hosted by {ev.playerName} (3 turns)</div>
              </div>
            );
        }
      })}
    </div>
  );
});
