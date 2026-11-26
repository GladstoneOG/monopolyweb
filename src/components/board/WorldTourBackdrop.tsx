// src/components/board/WorldTourBackdrop.tsx
import React from 'react';

interface WorldTourBackdropProps {
  variant?: 'game' | 'menu';
}

export const WorldTourBackdrop: React.FC<WorldTourBackdropProps> = React.memo(
  ({ variant = 'game' }) => {
    return (
      <div
        className={`tabletop-surface-backdrop variant-${variant}`}
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      >
        <div className="tabletop-wood-rim" />
        <div className="tabletop-felt-surface" />
        <svg
          className="tabletop-inlay-svg"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
        >
          <defs>
            <pattern id="feltWeave" width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.6" fill="rgba(255,255,255,0.035)" />
              <circle cx="8" cy="8" r="0.6" fill="rgba(0,0,0,0.08)" />
            </pattern>
            <linearGradient id="brassInlay" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="rgba(251, 191, 36, 0.34)" />
              <stop offset="50%" stopColor="rgba(253, 224, 71, 0.14)" />
              <stop offset="100%" stopColor="rgba(217, 119, 6, 0.34)" />
            </linearGradient>
          </defs>
          <rect width="1440" height="900" fill="url(#feltWeave)" />
          <rect
            x="28"
            y="24"
            width="1384"
            height="852"
            rx="24"
            fill="none"
            stroke="url(#brassInlay)"
            strokeWidth="2"
          />
          <rect
            x="40"
            y="36"
            width="1360"
            height="828"
            rx="18"
            fill="none"
            stroke="rgba(254, 240, 138, 0.12)"
            strokeWidth="1"
            strokeDasharray="10 8"
          />
          <polygon
            points="440,68 1000,68 1340,290 1340,610 1000,832 440,832 100,610 100,290"
            fill="none"
            stroke="rgba(251, 191, 36, 0.14)"
            strokeWidth="1.5"
          />
        </svg>
        <div className="tabletop-lamp-glow" />
      </div>
    );
  }
);
