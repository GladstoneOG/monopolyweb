// src/components/board/BoardEffectsLayer.tsx
import React, { useMemo } from 'react';
import type { TileState } from '../../engine/types';
import { getTileLocalCoords } from '../../utils/boardGeometry';

export interface ActiveTileBurst {
  id: string;
  tileIndex: number;
  kind: 'landmark' | 'monopoly' | 'festival' | 'rent';
  color: string;
  delayMs?: number;
  multiplier?: number;
}

interface BoardEffectsLayerProps {
  board: readonly TileState[];
  bursts: readonly ActiveTileBurst[];
  hidden?: boolean;
}

const FIREWORK_RAYS_12 = Array.from({ length: 12 }, (_, idx) => {
  const angle = (idx * Math.PI * 2) / 12;
  const rInner = 5;
  const rOuter = idx % 2 === 0 ? 22 : 16;
  return {
    x1: 32 + Math.cos(angle) * rInner,
    y1: 32 + Math.sin(angle) * rInner,
    x2: 32 + Math.cos(angle) * rOuter,
    y2: 32 + Math.sin(angle) * rOuter,
    tipX: 32 + Math.cos(angle) * (rOuter + 2.5),
    tipY: 32 + Math.sin(angle) * (rOuter + 2.5),
  };
});

const FireworkBurstSVG: React.FC<{
  primary: string;
  secondary: string;
  size?: number;
}> = React.memo(({ primary, secondary, size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="24" fill={primary} fillOpacity="0.16" />
    {FIREWORK_RAYS_12.map((ray, i) => (
      <g key={i}>
        <line
          x1={ray.x1}
          y1={ray.y1}
          x2={ray.x2}
          y2={ray.y2}
          stroke={i % 2 === 0 ? primary : secondary}
          strokeWidth={i % 2 === 0 ? 2.4 : 1.8}
          strokeLinecap="round"
        />
        <circle
          cx={ray.tipX}
          cy={ray.tipY}
          r={i % 2 === 0 ? 2.2 : 1.6}
          fill={i % 2 === 0 ? secondary : '#ffffff'}
        />
      </g>
    ))}
    <circle cx="32" cy="32" r="4.5" fill="#ffffff" />
  </svg>
));

export const BoardEffectsLayer: React.FC<BoardEffectsLayerProps> = React.memo(
  ({ board, bursts, hidden = false }) => {
    const festivalTiles = useMemo(
      () => board.filter((t) => t.festivalTurns > 0 && !t.mortgaged),
      [board]
    );

    if (hidden || (festivalTiles.length === 0 && bursts.length === 0)) {
      return null;
    }

    return (
      <div
        className="board-effects-layer"
        style={{ pointerEvents: 'none', transformStyle: 'preserve-3d' }}
        aria-hidden="true"
      >
        {/* Persistent Aerial Fireworks & Spotlights on Festival-Boosted Tiles */}
        {festivalTiles.map((tile) => {
          const coords = getTileLocalCoords(tile.index);
          return (
            <div
              key={`fest_stage_${tile.index}`}
              className="board-fx-anchor"
              style={{
                left: `calc(50% + ${coords.x}px)`,
                top: `calc(50% + ${coords.y}px)`,
              }}
            >
              <div className="festival-ground-carnival-ring" />
              <div className="board-fx-billboard festival-firework-stage">
                <div className="festival-beam-sweep left" />
                <div className="festival-beam-sweep right" />
                <div className="fw-shell-loop shell-1">
                  <FireworkBurstSVG primary="#fbbf24" secondary="#f43f5e" size={50} />
                </div>
                <div className="fw-shell-loop shell-2">
                  <FireworkBurstSVG primary="#38bdf8" secondary="#fde047" size={44} />
                </div>
                <div className="fw-shell-loop shell-3">
                  <FireworkBurstSVG primary="#34d399" secondary="#fbbf24" size={42} />
                </div>
              </div>
            </div>
          );
        })}

        {/* One-Shot Event Tile Bursts (Color Monopoly Surge, Landmark Build, Festival Host, Rent Clash) */}
        {bursts.map((burst) => {
          const coords = getTileLocalCoords(burst.tileIndex);
          const delayStyle = {
            ['--burst-delay' as string]: `${burst.delayMs ?? 0}ms`,
            ['--burst-color' as string]: burst.color,
          } as React.CSSProperties;

          return (
            <div
              key={burst.id}
              className={`board-fx-anchor tile-burst-effect burst-${burst.kind} ${
                (burst.multiplier ?? 1) >= 4 ? 'heavy-mult' : ''
              }`}
              style={{
                left: `calc(50% + ${coords.x}px)`,
                top: `calc(50% + ${coords.y}px)`,
                ...delayStyle,
              }}
            >
              <div className="tile-shockwave-ring primary" />
              {(burst.kind === 'landmark' ||
                burst.kind === 'monopoly' ||
                (burst.multiplier ?? 1) >= 4) && <div className="tile-shockwave-ring secondary" />}

              <div className="board-fx-billboard">
                {(burst.kind === 'landmark' || burst.kind === 'monopoly') && (
                  <div className="tile-light-pillar" />
                )}

                {burst.kind === 'monopoly' && (
                  <>
                    <div className="burst-fw-shell a">
                      <FireworkBurstSVG primary={burst.color} secondary="#fef08a" size={54} />
                    </div>
                    <div className="burst-fw-shell b">
                      <FireworkBurstSVG primary="#fbbf24" secondary="#ffffff" size={44} />
                    </div>
                  </>
                )}

                {burst.kind === 'landmark' && (
                  <>
                    <div className="burst-fw-shell a">
                      <FireworkBurstSVG primary="#fbbf24" secondary="#ffffff" size={64} />
                    </div>
                    <div className="burst-fw-shell b">
                      <FireworkBurstSVG primary={burst.color} secondary="#fef08a" size={52} />
                    </div>
                    <div className="burst-fw-shell c">
                      <FireworkBurstSVG primary="#34d399" secondary="#fde047" size={46} />
                    </div>
                  </>
                )}

                {burst.kind === 'festival' && (
                  <>
                    <div className="burst-fw-shell a">
                      <FireworkBurstSVG primary="#f43f5e" secondary="#fde047" size={60} />
                    </div>
                    <div className="burst-fw-shell b">
                      <FireworkBurstSVG primary="#38bdf8" secondary="#ffffff" size={50} />
                    </div>
                  </>
                )}

                {burst.kind === 'rent' && (
                  <div className="burst-rent-clash-sparks">
                    <FireworkBurstSVG
                      primary={(burst.multiplier ?? 1) >= 4 ? '#fbbf24' : '#ef4444'}
                      secondary="#fde047"
                      size={(burst.multiplier ?? 1) >= 4 ? 56 : 42}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);
