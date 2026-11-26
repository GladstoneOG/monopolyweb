// src/components/board/PlayerTokensLayer.tsx
import React from 'react';
import type { PlayerState } from '../../engine/types';
import { getPlayerColor, getTileLocalCoords } from '../../utils/boardGeometry';
import { AvatarSVG } from '../shared/AvatarCreator';
import {
  CoinsIcon,
  CrownIcon,
  DicesIcon,
  HandshakeIcon,
  LandmarkIcon,
  PartyIcon,
  SparklesIcon,
  WrenchIcon,
  ZapIcon,
} from '../shared/GameIcons';

export interface ActiveTokenHeadEffect {
  id: string;
  kind:
    | 'doubles'
    | 'rent-paid'
    | 'rent-received'
    | 'landmark'
    | 'monopoly'
    | 'festival'
    | 'celebrate';
  text?: string;
  color?: string;
}

interface PlayerTokensLayerProps {
  players: readonly PlayerState[];
  visualPositions: Record<string, number>;
  movingSteps: Record<string, number>;
  activePlayerId: string | null;
  hidden: boolean;
  tokenEffects?: Record<string, readonly ActiveTokenHeadEffect[]>;
}

const HEAD_PARTICLE_VECTORS: ReadonlyArray<{
  dx: number;
  dy: number;
  rot: number;
  shape: 'ribbon' | 'star' | 'coin';
}> = [
  { dx: -44, dy: -46, rot: -140, shape: 'ribbon' },
  { dx: -30, dy: -64, rot: 110, shape: 'star' },
  { dx: -14, dy: -72, rot: -95, shape: 'ribbon' },
  { dx: 0, dy: -76, rot: 180, shape: 'coin' },
  { dx: 16, dy: -70, rot: 120, shape: 'ribbon' },
  { dx: 32, dy: -62, rot: -135, shape: 'star' },
  { dx: 44, dy: -44, rot: 155, shape: 'ribbon' },
  { dx: -36, dy: -32, rot: 85, shape: 'coin' },
  { dx: 38, dy: -30, rot: -105, shape: 'coin' },
  { dx: -22, dy: -52, rot: 210, shape: 'ribbon' },
  { dx: 24, dy: -50, rot: -200, shape: 'ribbon' },
  { dx: 4, dy: -58, rot: 65, shape: 'star' },
];

const CELEBRATION_PALETTE = ['#fbbf24', '#38bdf8', '#f43f5e', '#34d399', '#a78bfa', '#ffffff'];

function getPaletteForEffect(kind: ActiveTokenHeadEffect['kind'], accent?: string): string[] {
  if (kind === 'rent-paid') return ['#ef4444', '#f97316', '#fca5a5', '#fbbf24'];
  if (kind === 'rent-received') return ['#10b981', '#fbbf24', '#fef08a', '#34d399'];
  if (kind === 'doubles') return ['#fbbf24', '#38bdf8', '#fde047', '#ffffff'];
  if (kind === 'landmark') return ['#fbbf24', '#fef08a', '#f59e0b', '#ffffff'];
  if (kind === 'monopoly' && accent) return [accent, '#fbbf24', '#fef08a', '#ffffff'];
  return CELEBRATION_PALETTE;
}

function renderEffectPillIcon(kind: ActiveTokenHeadEffect['kind']) {
  switch (kind) {
    case 'doubles':
      return <DicesIcon size={11} />;
    case 'rent-received':
    case 'rent-paid':
      return <CoinsIcon size={11} />;
    case 'landmark':
      return <LandmarkIcon size={11} />;
    case 'monopoly':
      return <CrownIcon size={11} />;
    case 'festival':
      return <PartyIcon size={11} />;
    default:
      return <SparklesIcon size={11} />;
  }
}

export const PlayerTokensLayer: React.FC<PlayerTokensLayerProps> = React.memo(
  ({ players, visualPositions, movingSteps, activePlayerId, hidden, tokenEffects }) => {
    if (hidden) return null;

    const activeList = players.filter((p) => !p.bankrupt);

    return (
      <>
        {activeList.map((p) => {
          const tilePos = visualPositions[p.id] ?? p.position;
          const sameSpace = activeList.filter(
            (other) => (visualPositions[other.id] ?? other.position) === tilePos
          );
          const idxOnSpace = sameSpace.indexOf(p);
          const totalOnSpace = sameSpace.length;

          const coords = getTileLocalCoords(tilePos);
          let dx = 0;
          let dy = 0;
          if (totalOnSpace > 1) {
            const angle = (idxOnSpace / totalOnSpace) * Math.PI * 2;
            dx = Math.cos(angle) * 13;
            dy = Math.sin(angle) * 13;
          }

          const steps = movingSteps[p.id] ?? 0;
          const isHopping = steps > 0;
          const color = getPlayerColor(players, p.id);
          const myEffects = tokenEffects?.[p.id] ?? [];
          const hasRentHit = myEffects.some((ef) => ef.kind === 'rent-paid');

          return (
            <div
              key={p.id}
              className={`monopoly-player-token ${isHopping ? 'hopping' : ''}`}
              style={{
                left: `calc(50% + ${coords.x + dx}px)`,
                top: `calc(50% + ${coords.y + dy}px)`,
              }}
            >
              <div className="token-ground-shadow" />
              <div className="token-inner">
                {/* Overhead Player Head Confetti & Event Reactions */}
                {myEffects.length > 0 && (
                  <div className="token-head-vfx-stack" aria-hidden="true">
                    {myEffects.map((ef) => {
                      const palette = getPaletteForEffect(ef.kind, ef.color ?? color);
                      return (
                        <div key={ef.id} className={`token-head-burst kind-${ef.kind}`}>
                          <div className="token-head-halo" />
                          {HEAD_PARTICLE_VECTORS.map((vec, vIdx) => {
                            const fill = palette[vIdx % palette.length];
                            return (
                              <span
                                key={vIdx}
                                className={`token-confetti-bit shape-${vec.shape}`}
                                style={{
                                  ['--dx' as string]: `${vec.dx}px`,
                                  ['--dy' as string]: `${vec.dy}px`,
                                  ['--rot' as string]: `${vec.rot}deg`,
                                  ['--bit-color' as string]: fill,
                                  animationDelay: `${(vIdx % 4) * 35}ms`,
                                }}
                              />
                            );
                          })}
                          {ef.text && (
                            <div
                              className={`token-head-crest kind-${ef.kind}`}
                              style={
                                ef.color
                                  ? { ['--crest-accent' as string]: ef.color }
                                  : undefined
                              }
                            >
                              {ef.kind === 'doubles' ? <ZapIcon size={11} /> : renderEffectPillIcon(ef.kind)}
                              <span>{ef.text}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {p.id === activePlayerId && (
                  <div
                    className={`board-turn-arrow ${isHopping ? 'higher' : ''}`}
                    style={{ ['--player-color' as string]: color }}
                  >
                    <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
                      <path
                        d="M2 2 L8 10 L14 2 Z"
                        fill="currentColor"
                        stroke="#0f172a"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}

                {p.status && (
                  <div
                    className={`player-status-badge ${p.status}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
                  >
                    {p.status === 'managing' ? (
                      <>
                        <WrenchIcon size={10} />
                        <span>Managing</span>
                      </>
                    ) : (
                      <>
                        <HandshakeIcon size={10} />
                        <span>Trading</span>
                      </>
                    )}
                  </div>
                )}

                {steps > 0 && <div className="token-countdown-badge">{steps}</div>}

                <div
                  className={`token-avatar-wrapper ${hasRentHit ? 'token-rent-hit' : ''}`}
                  style={{
                    borderColor: color,
                    boxShadow: `0 0 0 1.5px rgba(255, 255, 255, 0.85), 0 0 5px ${color}80`,
                  }}
                >
                  <AvatarSVG config={p.avatar} size={36} />
                </div>
              </div>
            </div>
          );
        })}
      </>
    );
  }
);
