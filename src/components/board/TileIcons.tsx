// src/components/board/TileIcons.tsx
import React, { useId } from 'react';
import type { Ruleset, TileState } from '../../engine/types';

interface SpecialTileContentProps {
  tile: TileState;
  ruleset: Ruleset;
}

export const SpecialTileContent: React.FC<SpecialTileContentProps> = React.memo(
  ({ tile, ruleset }) => {
    const rawId = useId();
    const uid = `ti-${tile.index}-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
    const isGetRich = ruleset === 'Get Rich';

    if (tile.type === 'go') {
      return (
        <div className="special-tile-content">
          <svg className="tile-svg-icon go-icon" viewBox="0 0 40 40" aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}-go`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f87171" />
                <stop offset="100%" stopColor="#dc2626" />
              </linearGradient>
              <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            <circle cx="20" cy="20" r="17" fill={`url(#${uid}-go)`} stroke="#0f172a" strokeWidth="2.2" />
            <circle cx="20" cy="20" r="13.5" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="1.4" opacity="0.85" />
            <path
              d="M11 20h15m0 0l-5.5-5.5M26 20l-5.5 5.5"
              stroke="#ffffff"
              strokeWidth="3.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
          <span className="special-title dark">GO</span>
          <span className="special-sub">+$200{isGetRich ? ' · BUILD' : ''}</span>
        </div>
      );
    }

    if (tile.type === 'jail') {
      return (
        <div className="special-tile-content">
          <svg className="tile-svg-icon" viewBox="0 0 40 40" aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}-jail`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fb923c" />
                <stop offset="100%" stopColor="#ea580c" />
              </linearGradient>
              <linearGradient id={`${uid}-bars`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>
            </defs>
            <rect x="6" y="7" width="28" height="26" rx="4" fill={`url(#${uid}-jail)`} stroke="#0f172a" strokeWidth="2.2" />
            <rect x="9" y="10" width="22" height="20" rx="2" fill="#1e293b" />
            <path d="M14 10v20M20 10v20M26 10v20" stroke={`url(#${uid}-bars)`} strokeWidth="2.6" />
            <path d="M9 17h22" stroke="#94a3b8" strokeWidth="2" />
          </svg>
          <span className="special-title dark">JAIL</span>
          <span className="special-sub">JUST VISITING</span>
        </div>
      );
    }

    // Tile 20: Free Parking (Classic) / Airport (Get Rich)
    if (tile.type === 'parking') {
      if (isGetRich) {
        return (
          <div className="special-tile-content">
            <svg className="tile-svg-icon" viewBox="0 0 40 40" aria-hidden="true">
              <defs>
                <linearGradient id={`${uid}-sky`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#0369a1" />
                </linearGradient>
              </defs>
              <circle cx="20" cy="20" r="17" fill={`url(#${uid}-sky)`} stroke="#0c4a6e" strokeWidth="2" />
              <path d="M8 26 Q20 18 32 26" fill="none" stroke="#bae6fd" strokeWidth="1.2" strokeDasharray="2 2" />
              <path
                d="M10 24l8-4-2-9 3-2 6 8 7-3c1.5-.6 2.8.8 2 2.2l-5 5 2 9-3 1.5-5-7-8 4-3 3-2-1 2-4-4-2 2-1.7z"
                fill="#ffffff"
                stroke="#0c4a6e"
                strokeWidth="0.7"
              />
            </svg>
            <span className="special-title sky">AIRPORT</span>
            <span className="special-sub">$100 TO FLY</span>
          </div>
        );
      }
      return (
        <div className="special-tile-content">
          <svg className="tile-svg-icon" viewBox="0 0 40 40" aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}-car`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f87171" />
                <stop offset="100%" stopColor="#b91c1c" />
              </linearGradient>
            </defs>
            <path d="M11 16l4-7h10l4 7" fill="#bae6fd" stroke="#0f172a" strokeWidth="2" />
            <rect x="6" y="16" width="28" height="12" rx="4" fill={`url(#${uid}-car)`} stroke="#0f172a" strokeWidth="2" />
            <circle cx="10" cy="22" r="1.7" fill="#fef08a" />
            <circle cx="30" cy="22" r="1.7" fill="#fef08a" />
            <circle cx="13" cy="28" r="3.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1" />
            <circle cx="27" cy="28" r="3.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1" />
          </svg>
          <span className="special-title dark">FREE</span>
          <span className="special-sub">PARKING</span>
        </div>
      );
    }

    // Tile 30: Go To Jail (Classic) / Festival (Get Rich)
    if (tile.type === 'gotojail') {
      if (isGetRich) {
        return (
          <div className="special-tile-content">
            <svg className="tile-svg-icon" viewBox="0 0 40 40" aria-hidden="true">
              <defs>
                <radialGradient id={`${uid}-fest`} cx="50%" cy="40%" r="60%">
                  <stop offset="0%" stopColor="#fde047" />
                  <stop offset="100%" stopColor="#d97706" />
                </radialGradient>
              </defs>
              <circle cx="20" cy="20" r="17" fill={`url(#${uid}-fest)`} stroke="#92400e" strokeWidth="2" />
              <path
                d="M10 27l3-12 7 5 7-5 3 12H10z"
                fill="#fef9c3"
                stroke="#78350f"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <circle cx="13" cy="13" r="1.8" fill="#ffffff" />
              <circle cx="20" cy="11" r="2.2" fill="#f43f5e" />
              <circle cx="27" cy="13" r="1.8" fill="#ffffff" />
            </svg>
            <span className="special-title amber">FESTIVAL</span>
            <span className="special-sub">x2 RENT · 3T</span>
          </div>
        );
      }
      return (
        <div className="special-tile-content">
          <svg className="tile-svg-icon" viewBox="0 0 40 40" aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}-gtj`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#991b1b" />
              </linearGradient>
            </defs>
            <circle cx="20" cy="20" r="17" fill={`url(#${uid}-gtj)`} stroke="#0f172a" strokeWidth="2" />
            <path d="M13 13l14 14M27 13L13 27" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
          <span className="special-title danger">GO TO</span>
          <span className="special-title danger">JAIL</span>
        </div>
      );
    }

    if (tile.type === 'chance') {
      return (
        <div className="special-tile-content">
          <svg className="tile-svg-icon premium-emoji-shake" viewBox="0 0 40 40" aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}-ch`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef2f2" />
                <stop offset="100%" stopColor="#fecaca" />
              </linearGradient>
            </defs>
            <rect x="6" y="6" width="28" height="28" rx="6" fill={`url(#${uid}-ch)`} stroke="#dc2626" strokeWidth="2.4" />
            <circle cx="11" cy="11" r="1.5" fill="#f59e0b" />
            <circle cx="29" cy="29" r="1.5" fill="#f59e0b" />
            <text x="20" y="28.5" textAnchor="middle" fontSize="23" fontWeight="900" fill="#dc2626">
              ?
            </text>
          </svg>
          <span className="special-title danger">CHANCE</span>
        </div>
      );
    }

    if (tile.type === 'chest') {
      return (
        <div className="special-tile-content">
          <svg className="tile-svg-icon premium-emoji-shake" viewBox="0 0 40 40" aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}-chest`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>
            </defs>
            <path d="M7 14 Q20 6 33 14 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2" />
            <rect x="6" y="14" width="28" height="18" rx="3" fill={`url(#${uid}-chest)`} stroke="#1e3a8a" strokeWidth="2" />
            <path d="M6 19h28" stroke="#fbbf24" strokeWidth="2.5" />
            <rect x="17" y="16" width="6" height="6.5" rx="1.2" fill="#fde047" stroke="#92400e" strokeWidth="1.4" />
          </svg>
          <span className="special-title blue">CHEST</span>
        </div>
      );
    }

    if (tile.type === 'railroad') {
      return (
        <div className="special-tile-content">
          <svg className="tile-svg-icon" viewBox="0 0 40 40" aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}-rr`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
            </defs>
            <rect x="9" y="9" width="22" height="20" rx="5" fill={`url(#${uid}-rr)`} stroke="#0f172a" strokeWidth="2" />
            <rect x="13" y="12.5" width="14" height="7" rx="2" fill="#7dd3fc" />
            <circle cx="15" cy="24" r="2.2" fill="#fde047" />
            <circle cx="25" cy="24" r="2.2" fill="#fde047" />
            <path d="M12 30l-4 5M28 30l4 5M10 33h20" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <span className="special-city">{tile.name}</span>
          {!tile.owner && tile.price && <span className="tile-price">${tile.price}</span>}
        </div>
      );
    }

    if (tile.type === 'utility') {
      const isBali = tile.name.toLowerCase().includes('bali');
      return (
        <div className="special-tile-content">
          <svg className="tile-svg-icon" viewBox="0 0 40 40" aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}-ut`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={isBali ? '#bbf7d0' : '#bae6fd'} />
                <stop offset="100%" stopColor={isBali ? '#4ade80' : '#38bdf8'} />
              </linearGradient>
            </defs>
            <circle
              cx="20"
              cy="20"
              r="16"
              fill={`url(#${uid}-ut)`}
              stroke={isBali ? '#15803d' : '#0369a1'}
              strokeWidth="2"
            />
            {isBali ? (
              <>
                <circle cx="28" cy="12" r="3" fill="#fde047" />
                <path d="M20 31V18" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
                <path
                  d="M20 18c-5-5-10-3-11 0 4-1 7 0 11 0zm0 0c5-5 10-3 11 0-4-1-7 0-11 0zm0 0c-2-6 2-10 5-10-2 3-3 6-5 10z"
                  fill="#15803d"
                />
              </>
            ) : (
              <>
                <circle cx="27" cy="13" r="3.5" fill="#fde047" />
                <path d="M8 24c3-4 6-4 9 0s6 4 9 0 4-3 6-3v7H8v-4z" fill="#0369a1" />
                <path d="M10 27c3-2 6-2 9 0s6 2 9 0" fill="none" stroke="#e0f2fe" strokeWidth="1.2" />
              </>
            )}
          </svg>
          <span className="special-city">{tile.name}</span>
          {!tile.owner && tile.price && <span className="tile-price">${tile.price}</span>}
        </div>
      );
    }

    if (tile.type === 'tax') {
      if (isGetRich) {
        return (
          <div className="special-tile-content">
            <svg className="tile-svg-icon" viewBox="0 0 40 40" aria-hidden="true">
              <defs>
                <radialGradient id={`${uid}-cas`} cx="50%" cy="50%" r="55%">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#4c1d95" />
                </radialGradient>
              </defs>
              <circle
                cx="20"
                cy="20"
                r="16"
                fill={`url(#${uid}-cas)`}
                stroke="#fbbf24"
                strokeWidth="2.5"
                strokeDasharray="5 3"
              />
              <circle cx="20" cy="20" r="9.5" fill="#fbbf24" stroke="#92400e" strokeWidth="1.2" />
              <text x="20" y="24" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1e1b4b">
                $
              </text>
            </svg>
            <span className="special-title gold">CASINO</span>
            <span className="special-sub gold-sub">COIN FLIP</span>
          </div>
        );
      }
      return (
        <div className="special-tile-content">
          <svg className="tile-svg-icon" viewBox="0 0 40 40" aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}-tax`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fee2e2" />
                <stop offset="100%" stopColor="#fca5a5" />
              </linearGradient>
            </defs>
            <polygon points="20,5 35,20 20,35 5,20" fill={`url(#${uid}-tax)`} stroke="#dc2626" strokeWidth="2.4" />
            <text x="20" y="25" textAnchor="middle" fontSize="15" fontWeight="900" fill="#b91c1c">
              $
            </text>
          </svg>
          <span className="special-city danger">{tile.name}</span>
          <span className="special-sub danger">Pay ${tile.price}</span>
        </div>
      );
    }

    return null;
  }
);
