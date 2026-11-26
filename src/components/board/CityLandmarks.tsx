// src/components/board/CityLandmarks.tsx
import React, { useId } from 'react';
import { isLandmarkTier } from '../../engine/rent';
import type { Ruleset } from '../../engine/types';

export const LANDMARK_NAMES: Readonly<Record<number, string>> = {
  1: 'Gedung Sate',
  3: 'Monas',
  6: 'Basílica del Pilar',
  8: 'Hemisfèric',
  9: 'Sagrada Família',
  11: 'Adelaide Shells',
  13: 'Eureka Tower',
  14: 'Sydney Opera House',
  16: 'Cologne Cathedral',
  18: 'Main Tower',
  19: 'Brandenburg Gate',
  21: 'Wenshu Pagoda',
  23: 'Temple of Heaven',
  24: 'Oriental Pearl',
  26: 'Castel Nuovo',
  27: 'Florence Duomo',
  29: 'Colosseum',
  31: 'Fukuoka Tower',
  32: 'Osaka Castle',
  34: 'Tokyo Tower',
  37: 'Griffith Observatory',
  39: 'Statue of Liberty',
};

export function getLandmarkName(tileIndex: number): string {
  return LANDMARK_NAMES[tileIndex] ?? 'Grand Landmark';
}

interface CityLandmarkSVGProps {
  tileIndex: number;
  ownerColor: string;
  size?: number;
  className?: string;
}

/**
 * Legacy helper retained for optional vector previews; zero emojis.
 */
const CityLandmarkSVGComponent: React.FC<CityLandmarkSVGProps> = ({
  tileIndex,
  ownerColor,
  size = 40,
  className,
}) => {
  const rawId = useId();
  const uid = `lm-${tileIndex}-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const goldId = `${uid}-gold`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-label={getLandmarkName(tileIndex)}
    >
      <defs>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <rect x="14" y="48" width="36" height="8" rx="2" fill={`url(#${goldId})`} stroke="#78350f" strokeWidth="1.2" />
      <rect x="21" y="22" width="22" height="26" rx="1.5" fill={ownerColor} stroke="#0f172a" strokeWidth="1.2" />
      <rect x="25" y="14" width="14" height="8" rx="1" fill={`url(#${goldId})`} stroke="#78350f" strokeWidth="1" />
      <polygon points="29,14 32,4 35,14" fill="#fef08a" stroke="#b45309" strokeWidth="1" />
    </svg>
  );
};

export const CityLandmarkSVG = React.memo(CityLandmarkSVGComponent);

const CubeFaces: React.FC<{ withWindows?: boolean }> = React.memo(({ withWindows = false }) => (
  <>
    <div className="cube-face face-bottom" />
    <div className="cube-face face-front">
      {withWindows && <div className="cube-window-grid" />}
    </div>
    <div className="cube-face face-back">
      {withWindows && <div className="cube-window-grid" />}
    </div>
    <div className="cube-face face-left">
      {withWindows && <div className="cube-window-grid" />}
    </div>
    <div className="cube-face face-right">
      {withWindows && <div className="cube-window-grid" />}
    </div>
    <div className="cube-face face-top" />
  </>
));

interface BoardTileBuildingsProps {
  tileIndex: number;
  houses: number;
  ruleset: Ruleset;
  ownerColor: string;
}

export const BoardTileBuildings: React.FC<BoardTileBuildingsProps> = React.memo(
  ({ tileIndex, houses, ruleset, ownerColor }) => {
    if (houses <= 0) return null;

    if (isLandmarkTier(houses, ruleset)) {
      if (ruleset === 'Get Rich') {
        return (
          <div
            className="landmark-3d-tower"
            style={{ ['--building-color' as string]: ownerColor }}
            title={getLandmarkName(tileIndex)}
          >
            <div className="cube-3d lm-plinth">
              <CubeFaces />
            </div>
            <div className="cube-3d lm-shaft">
              <CubeFaces withWindows />
            </div>
            <div className="cube-3d lm-crown">
              <CubeFaces />
            </div>
            <div className="cube-3d lm-spire">
              <CubeFaces />
            </div>
          </div>
        );
      }

      // Classic ruleset: houses === 5 -> Grand Crimson Classic Hotel
      return (
        <div
          className="tile-buildings-container"
          title="Hotel"
          style={{ ['--building-color' as string]: '#dc2626' }}
        >
          <div className="cube-3d classic-hotel-3d">
            <div className="cube-face face-bottom" />
            <div className="cube-face face-front">
              <div className="cube-window-grid" />
            </div>
            <div className="cube-face face-back" />
            <div className="cube-face face-left" />
            <div className="cube-face face-right">
              <div className="cube-window-grid" />
            </div>
            <div className="cube-face face-top" />
            <div className="cube-roof-cap" />
          </div>
        </div>
      );
    }

    if (ruleset === 'Get Rich') {
      const tiers = Array.from({ length: houses }, (_, idx) =>
        idx === 0 ? 'short' : idx === 1 ? 'medium' : 'tall'
      );

      return (
        <div className="tile-buildings-container">
          {tiers.map((tier, idx) => (
            <div
              key={idx}
              className={`cube-3d gr-building tier-${tier}`}
              style={{ ['--building-color' as string]: ownerColor }}
            >
              <div className="cube-face face-bottom" />
              <div className="cube-face face-front">
                {tier !== 'short' && <div className="cube-window-grid" />}
              </div>
              <div className="cube-face face-back" />
              <div className="cube-face face-left" />
              <div className="cube-face face-right">
                {tier === 'tall' && <div className="cube-window-grid" />}
              </div>
              <div className="cube-face face-top" />
              <div className="cube-roof-cap" />
            </div>
          ))}
        </div>
      );
    }

    // Classic ruleset: 1..4 houses
    return (
      <div className={`tile-buildings-container ${houses === 4 ? 'grid-layout' : ''}`}>
        {Array.from({ length: houses }).map((_, hIdx) => (
          <div
            key={hIdx}
            className="cube-3d house"
            style={{ ['--building-color' as string]: ownerColor }}
          >
            <div className="cube-face face-bottom" />
            <div className="cube-face face-front" />
            <div className="cube-face face-back" />
            <div className="cube-face face-left" />
            <div className="cube-face face-right" />
            <div className="cube-face face-top" />
          </div>
        ))}
      </div>
    );
  }
);
