// src/components/board/BoardCenterDecor.tsx
import React from 'react';
import type { Ruleset } from '../../engine/types';
import { ChestBoxIcon, DicesIcon, HelpIcon, TimerIcon } from '../shared/GameIcons';

export interface FlyingCardAnim {
  x: number;
  y: number;
  z: number;
  rot: number;
  scale: number;
  type: 'chance' | 'chest';
}

interface BoardCenterDecorProps {
  ruleset: Ruleset;
  turnCount: number;
  turnLimit: number;
  isDimmed: boolean;
  flyingCard: FlyingCardAnim | null;
}

export const BoardCenterDecor: React.FC<BoardCenterDecorProps> = React.memo(
  ({ ruleset, turnCount, turnLimit, isDimmed, flyingCard }) => {
    const isGetRich = ruleset === 'Get Rich';

    return (
      <>
        <div
          className="monopoly-board-center"
          style={{ transformStyle: 'preserve-3d', overflow: 'visible' }}
        >
          {/* Clipped 2D decorative backdrop canvas — keeps .monopoly-board-center overflow: visible for 3D dice/cards */}
          <div
            className={`board-center-canvas ${isGetRich ? 'is-get-rich' : 'is-classic'}`}
            style={{ overflow: 'hidden' }}
          >
            {isGetRich ? (
              <>
                {/* Camera-aligned (-45deg) World-Tour Resort Diorama inside board center */}
                <div className="board-center-diorama-rotator" aria-hidden="true">
                  <div className="diorama-sky-layer" />
                  <div className="diorama-ocean-layer" />

                  <div className="diorama-sunflare">
                    <div className="diorama-sun-halo" />
                    <div className="diorama-sun-core" />
                  </div>

                  {/* Drifting Clouds */}
                  <div className="diorama-cloud-layer cloud-a">
                    <svg className="diorama-cloud-svg" viewBox="0 0 240 80" fill="none">
                      <path
                        d="M28 62H208C221 62 230 53 230 42C230 31 221 23 210 23C206 10 192 2 176 4C164 5 154 12 149 22C142 15 131 11 119 13C104 15 92 26 89 40C84 37 78 35 71 36C57 38 47 48 45 58H28C22 58 18 62 28 62Z"
                        fill="rgba(255,255,255,0.72)"
                      />
                    </svg>
                  </div>
                  <div className="diorama-cloud-layer cloud-b">
                    <svg className="diorama-cloud-svg" viewBox="0 0 220 74" fill="none">
                      <path
                        d="M18 58H196C209 58 216 50 216 40C216 30 207 23 196 24C190 12 176 5 161 7C149 9 139 17 134 28C125 22 113 20 102 23C88 26 78 36 76 47C66 44 55 46 47 52C36 52 25 54 18 58Z"
                        fill="rgba(255,255,255,0.52)"
                      />
                    </svg>
                  </div>

                  {/* Distant Islands, Palms, Lighthouse & Skyline */}
                  <svg
                    className="diorama-horizon-islands"
                    viewBox="0 0 720 220"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      <linearGradient id="dioramaIsland" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34d399" stopOpacity="0.72" />
                        <stop offset="100%" stopColor="#0f766e" stopOpacity="0.82" />
                      </linearGradient>
                      <linearGradient id="dioramaSkyline" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0284c7" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#0369a1" stopOpacity="0.46" />
                      </linearGradient>
                    </defs>

                    {/* Distant Resort Skyline */}
                    <path
                      d="M240 144 H268 V112 H284 V98 H304 V116 H322 V88 H342 V74 H356 V88 H374 V108 H394 V96 H414 V114 H436 V100 H456 V122 H482 V144 Z"
                      fill="url(#dioramaSkyline)"
                    />

                    {/* Left Tropical Palm Island */}
                    <path d="M24 148 Q94 114 176 134 Q224 124 268 148 Z" fill="url(#dioramaIsland)" />
                    <g fill="#065f46" opacity="0.78">
                      <path d="M84 134 Q90 112 96 96 L100 97 Q94 114 89 134 Z" />
                      <path d="M97 96 Q78 86 67 95 Q82 95 97 99 Z" />
                      <path d="M98 96 Q91 80 104 77 Q101 87 99 98 Z" />
                      <path d="M98 97 Q115 85 127 95 Q113 95 99 99 Z" />
                    </g>

                    {/* Right Lighthouse Cape */}
                    <path d="M470 148 Q544 116 624 132 Q674 120 710 148 Z" fill="url(#dioramaIsland)" />
                    <g>
                      <polygon points="628,130 631,88 637,88 640,130" fill="#f8fafc" />
                      <polygon points="629,117 639,117 638,108 630,108" fill="#ef4444" />
                      <polygon points="630,100 638,100 637,91 631,91" fill="#ef4444" />
                      <rect x="629" y="81" width="10" height="7" rx="1.5" fill="#fef08a" />
                      <polygon points="628,81 634,74 640,81" fill="#dc2626" />
                    </g>
                  </svg>

                  {/* Fixed Commercial Airliner Profile flying left-to-right */}
                  <div className="diorama-cruiser cruiser-plane">
                    <svg viewBox="0 0 96 36" width="76" height="28" fill="none">
                      {/* Contrail behind tail */}
                      <path
                        d="M2 21 H20"
                        stroke="rgba(255,255,255,0.62)"
                        strokeWidth="1.8"
                        strokeDasharray="4 4"
                        strokeLinecap="round"
                      />
                      {/* Upward rear vertical tail fin (left-rear) */}
                      <path d="M22 19 L24 7 L31 7 L34 17 Z" fill="#0284c7" />
                      {/* Horizontal tailplane */}
                      <path d="M21 21 L29 21 L27 23 L19 23 Z" fill="#cbd5e1" />
                      {/* Main fuselage pointing right (nose at x=88) */}
                      <path
                        d="M22 17 H76 C83 17 88 18.8 88 20.5 C88 22.2 83 23 76 23 H24 C21 23 20 21 22 17 Z"
                        fill="#ffffff"
                      />
                      {/* Blue cockpit windshield near nose */}
                      <path d="M77 18.2 H83 C84.5 18.2 85.2 19.2 84.5 20 H77 Z" fill="#0284c7" />
                      {/* Main wing angled backward toward the tail */}
                      <path d="M58 20.5 L42 28 L37 27.5 L49 20.5 Z" fill="#e2e8f0" />
                      {/* Under-wing engine nacelle */}
                      <rect x="46" y="24" width="8" height="3" rx="1.5" fill="#64748b" />
                    </svg>
                  </div>

                  {/* Hot-Air Balloon */}
                  <div className="diorama-cruiser cruiser-balloon">
                    <svg viewBox="0 0 48 64" width="32" height="44" fill="none">
                      <path
                        d="M24 4 C12 4 6 14 6 24 C6 35 16 42 19 48 H29 C32 42 42 35 42 24 C42 14 36 4 24 4 Z"
                        fill="#fb7185"
                      />
                      <path
                        d="M24 4 C18 4 15 14 15 24 C15 35 20 42 22 48 H26 C28 42 33 35 33 24 C33 14 30 4 24 4 Z"
                        fill="#fbbf24"
                      />
                      <line x1="20" y1="48" x2="21" y2="54" stroke="#78350f" strokeWidth="1.4" />
                      <line x1="28" y1="48" x2="27" y2="54" stroke="#78350f" strokeWidth="1.4" />
                      <rect x="19" y="54" width="10" height="6" rx="1.5" fill="#92400e" />
                    </svg>
                  </div>
                </div>

                {/* Rotating Compass & Globe Rings */}
                <svg
                  className="board-center-globe-rings"
                  viewBox="0 0 400 400"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="200"
                    cy="200"
                    r="164"
                    stroke="rgba(14, 116, 144, 0.18)"
                    strokeWidth="2"
                    strokeDasharray="8 8"
                  />
                  <circle
                    cx="200"
                    cy="200"
                    r="134"
                    stroke="rgba(2, 132, 199, 0.14)"
                    strokeWidth="1.5"
                  />
                  <ellipse
                    cx="200"
                    cy="200"
                    rx="134"
                    ry="54"
                    stroke="rgba(16, 185, 129, 0.16)"
                    strokeWidth="1.5"
                  />
                  <ellipse
                    cx="200"
                    cy="200"
                    rx="54"
                    ry="134"
                    stroke="rgba(16, 185, 129, 0.16)"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M200 22 L205 38 L195 38 Z M200 378 L205 362 L195 362 Z M22 200 L38 205 L38 195 Z M378 200 L362 205 L362 195 Z"
                    fill="rgba(217, 119, 6, 0.38)"
                  />
                </svg>

                {/* Top-down Dashed Flight Arc + Symmetrical Swept-Wing Jet */}
                <svg
                  className="board-center-jet-arc"
                  viewBox="0 0 400 400"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    id="centerJetRoute"
                    d="M58 286 Q 190 92 342 126"
                    stroke="rgba(255, 255, 255, 0.62)"
                    strokeWidth="2.2"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                  />
                  <g className="center-jet-craft">
                    {/* Top-down symmetrical jet: nose at +14, tail at -12 */}
                    <path
                      d="M14 0 C14 1.6 10 2.2 6 2.2 L-1 2.2 L-5 11 L-8 11 L-4.5 2.2 L-9 1.6 L-12 5.5 L-13.5 5.5 L-11.5 0 L-13.5 -5.5 L-12 -5.5 L-9 -1.6 L-4.5 -2.2 L-8 -11 L-5 -11 L-1 -2.2 L6 -2.2 C10 -2.2 14 -1.6 14 0 Z"
                      fill="#0284c7"
                      stroke="#ffffff"
                      strokeWidth="1.1"
                      strokeLinejoin="round"
                    />
                  </g>
                </svg>
              </>
            ) : (
              /* Classic Monopoly Emerald-Mint & Cream Engraved Board Surface */
              <svg
                className="board-center-classic-svg"
                viewBox="0 0 400 400"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="16"
                  y="16"
                  width="368"
                  height="368"
                  rx="10"
                  stroke="rgba(6, 95, 70, 0.24)"
                  strokeWidth="2"
                />
                <rect
                  x="26"
                  y="26"
                  width="348"
                  height="348"
                  rx="6"
                  stroke="rgba(6, 95, 70, 0.14)"
                  strokeWidth="1.2"
                  strokeDasharray="6 6"
                />
                <circle
                  cx="200"
                  cy="200"
                  r="138"
                  stroke="rgba(6, 95, 70, 0.15)"
                  strokeWidth="1.5"
                />
                <path
                  d="M200 42 L205 56 L195 56 Z M200 358 L205 344 L195 344 Z M42 200 L56 205 L56 195 Z M358 200 L344 205 L344 195 Z"
                  fill="rgba(6, 95, 70, 0.24)"
                />
              </svg>
            )}
          </div>

          {isDimmed && <div className="board-center-dim" />}

          {/* Upper-center camera-aligned (-45deg) Crest + Turn Pill */}
          <div className="board-center-crest">
            <div className={`monopoly-logo ${isGetRich ? 'is-get-rich' : 'is-classic'}`}>
              <span className="monopoly-logo-main">
                {isGetRich ? 'GET RICH!' : 'MONOPOLY'}
              </span>
              <span className="monopoly-logo-sub">
                {isGetRich ? 'WORLD TOUR' : 'CLASSIC'}
              </span>
            </div>

            <div className={`board-turn-pill ${turnLimit > 0 ? 'limited' : ''}`}>
              {turnLimit > 0 ? (
                <>
                  <TimerIcon size={12} /> Turn {turnCount} / {turnLimit}
                </>
              ) : (
                <>
                  <DicesIcon size={12} /> Turn {turnCount}
                </>
              )}
            </div>
          </div>

          {/* Open Center Dice Landing Pad */}
          <div className="board-center-dice-arena" aria-hidden="true" />

          {/* 3D Physical Chance Deck */}
          <div className="monopoly-deck-slot chance">
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="physical-deck-card chance-card-back"
                style={{
                  transform: `translate3d(0, 0, ${i * 2.4}px) rotateZ(${-45 + (i % 2 === 0 ? 0.5 : -0.5)}deg)`,
                }}
              >
                <div className="deck-foil-frame chance">
                  <div className="card-back-design">
                    <span className="deck-emboss-seal chance">
                      <HelpIcon size={16} color="#fef08a" />
                    </span>
                    <span className="card-back-text">CHANCE</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 3D Physical Community Chest Deck */}
          <div className="monopoly-deck-slot chest">
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="physical-deck-card chest-card-back"
                style={{
                  transform: `translate3d(0, 0, ${i * 2.4}px) rotateZ(${135 + (i % 2 === 0 ? 0.5 : -0.5)}deg)`,
                }}
              >
                <div className="deck-foil-frame chest">
                  <div className="card-back-design">
                    <span className="deck-emboss-seal chest">
                      <ChestBoxIcon size={16} color="#fef08a" />
                    </span>
                    <span className="card-back-text">CHEST</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {flyingCard && (
          <div
            className={`flying-3d-card ${flyingCard.type}-card`}
            style={{
              left: `calc(50% + ${flyingCard.x}px)`,
              top: `calc(50% + ${flyingCard.y}px)`,
              transform: `translate(-50%, -50%) translateZ(${flyingCard.z}px) rotateZ(${flyingCard.rot}deg) scale(${flyingCard.scale}) rotateX(20deg)`,
            }}
          >
            <div className={`deck-foil-frame ${flyingCard.type}`}>
              <div className="card-back-design">
                {flyingCard.type === 'chance' ? (
                  <HelpIcon size={18} color="#fef08a" />
                ) : (
                  <ChestBoxIcon size={18} color="#fef08a" />
                )}
                <span className="card-back-text">
                  {flyingCard.type === 'chance' ? 'CHANCE' : 'COMMUNITY CHEST'}
                </span>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }
);
