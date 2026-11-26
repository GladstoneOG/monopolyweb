// src/components/shared/AvatarCreator.tsx
import React, { useId, useState } from 'react';
import type { AvatarConfig } from '../../engine/types';
import {
  AvatarTraitIcon,
  DicesIcon,
  ScissorsIcon,
  ShirtIcon,
  SmileIcon,
  TopHatIcon,
} from './GameIcons';

export type { AvatarConfig };

export const SKIN_COLORS = [
  { name: 'Fair', value: '#FFDBAC' },
  { name: 'Peach', value: '#F1C27D' },
  { name: 'Olive', value: '#E0AC69' },
  { name: 'Bronze', value: '#C68642' },
  { name: 'Cocoa', value: '#8D5524' },
];

export const HAIR_STYLES: Array<{
  name: string;
  value: AvatarConfig['hairStyle'];
}> = [
  { name: 'Crop', value: 'short' },
  { name: 'Spiky', value: 'spiky' },
  { name: 'Long', value: 'long' },
  { name: 'Bob Cut', value: 'bob' },
  { name: 'Cap', value: 'cap' },
  { name: 'Bald', value: 'bald' },
  { name: 'Pompadour', value: 'pompadour' },
  { name: 'Twin Tails', value: 'twintails' },
  { name: 'Afro', value: 'curly' },
  { name: 'Ponytail', value: 'ponytail' },
];

export const HAIR_COLORS = [
  { name: 'Dark Jet', value: '#1A1A1A' },
  { name: 'Espresso', value: '#4A2F13' },
  { name: 'Gold Blonde', value: '#E5C158' },
  { name: 'Sunset Red', value: '#B83B1D' },
  { name: 'Electric Blue', value: '#1D72B8' },
  { name: 'Silver Frost', value: '#CBD5E1' },
  { name: 'Neon Rose', value: '#EC4899' },
];

export const EXPRESSIONS: Array<{
  name: string;
  value: AvatarConfig['expression'];
}> = [
  { name: 'Smile', value: 'smile' },
  { name: 'Excited', value: 'excited' },
  { name: 'Cool', value: 'cool' },
  { name: 'Wink', value: 'wink' },
  { name: 'Nervous', value: 'nervous' },
  { name: 'Smirk', value: 'smirk' },
  { name: 'Starry', value: 'starry' },
  { name: 'Confident', value: 'confident' },
];

export const CLOTHES_COLORS = [
  { name: 'Royal Purple', value: '#6B46C1' },
  { name: 'Deep Sea', value: '#2B6CB0' },
  { name: 'Crimson', value: '#C53030' },
  { name: 'Emerald', value: '#2F855A' },
  { name: 'Gold Amber', value: '#D69E2E' },
  { name: 'Midnight', value: '#1E293B' },
];

export const OUTFIT_STYLES: Array<{
  name: string;
  value: NonNullable<AvatarConfig['outfitStyle']>;
}> = [
  { name: 'Suit', value: 'suit' },
  { name: 'Hoodie', value: 'hoodie' },
  { name: 'Royal Cape', value: 'royal' },
  { name: 'Resort', value: 'resort' },
  { name: 'Blazer', value: 'blazer' },
  { name: 'Gala Tux', value: 'gala' },
];

export const ACCESSORIES: Array<{
  name: string;
  value: NonNullable<AvatarConfig['accessory']>;
}> = [
  { name: 'None', value: 'none' },
  { name: 'Top Hat', value: 'tophat' },
  { name: 'Crown', value: 'crown' },
  { name: 'Aviators', value: 'aviators' },
  { name: 'Monocle', value: 'monocle' },
  { name: 'Headphones', value: 'headphones' },
  { name: 'Halo', value: 'halo' },
  { name: 'Horns', value: 'horns' },
];

export const BG_STYLES: Array<{
  name: string;
  value: NonNullable<AvatarConfig['bgStyle']>;
  stops: [string, string];
}> = [
  { name: 'Sky', value: 'sky', stops: ['#1e3a8a', '#0284c7'] },
  { name: 'Sunset', value: 'sunset', stops: ['#7c2d12', '#f97316'] },
  { name: 'Emerald', value: 'emerald', stops: ['#064e3b', '#10b981'] },
  { name: 'Royal', value: 'royal', stops: ['#3b0764', '#9333ea'] },
  { name: 'Gold', value: 'gold', stops: ['#78350f', '#eab308'] },
  { name: 'Coral', value: 'coral', stops: ['#881337', '#f43f5e'] },
];

export const AVATAR_PRESETS: Array<{
  id: 'monarch' | 'street' | 'popstar' | 'mogul';
  label: string;
  config: AvatarConfig;
}> = [
  {
    id: 'monarch',
    label: 'Monarch',
    config: {
      skinColor: '#F1C27D',
      hairStyle: 'pompadour',
      hairColor: '#4A2F13',
      expression: 'confident',
      clothesColor: '#6B46C1',
      outfitStyle: 'royal',
      accessory: 'crown',
      bgStyle: 'gold',
    },
  },
  {
    id: 'street',
    label: 'Street Boss',
    config: {
      skinColor: '#C68642',
      hairStyle: 'spiky',
      hairColor: '#1A1A1A',
      expression: 'smirk',
      clothesColor: '#1E293B',
      outfitStyle: 'hoodie',
      accessory: 'aviators',
      bgStyle: 'sunset',
    },
  },
  {
    id: 'popstar',
    label: 'Pop Star',
    config: {
      skinColor: '#FFDBAC',
      hairStyle: 'twintails',
      hairColor: '#EC4899',
      expression: 'starry',
      clothesColor: '#2B6CB0',
      outfitStyle: 'blazer',
      accessory: 'headphones',
      bgStyle: 'royal',
    },
  },
  {
    id: 'mogul',
    label: 'Resort Mogul',
    config: {
      skinColor: '#E0AC69',
      hairStyle: 'curly',
      hairColor: '#1A1A1A',
      expression: 'excited',
      clothesColor: '#2F855A',
      outfitStyle: 'resort',
      accessory: 'none',
      bgStyle: 'emerald',
    },
  },
];

export const DEFAULT_AVATAR: AvatarConfig = {
  skinColor: '#F1C27D',
  hairStyle: 'short',
  hairColor: '#1A1A1A',
  expression: 'smile',
  clothesColor: '#6B46C1',
  outfitStyle: 'suit',
  accessory: 'none',
  bgStyle: 'sky',
};

export function getRandomAvatar(): AvatarConfig {
  const rand = <T,>(arr: readonly { value: T }[]): T =>
    arr[Math.floor(Math.random() * arr.length)].value;
  return {
    skinColor: rand(SKIN_COLORS),
    hairStyle: rand(HAIR_STYLES),
    hairColor: rand(HAIR_COLORS),
    expression: rand(EXPRESSIONS),
    clothesColor: rand(CLOTHES_COLORS),
    outfitStyle: rand(OUTFIT_STYLES),
    accessory: rand(ACCESSORIES),
    bgStyle: rand(BG_STYLES),
  };
}

interface AvatarSVGProps {
  config: AvatarConfig;
  size?: number;
  className?: string;
}

const AvatarSVGComponent: React.FC<AvatarSVGProps> = ({ config, size = 80, className }) => {
  const rawId = useId();
  const uid = `av-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const merged = config ?? DEFAULT_AVATAR;
  const skinColor = merged.skinColor ?? DEFAULT_AVATAR.skinColor;
  const hairStyle = merged.hairStyle ?? DEFAULT_AVATAR.hairStyle;
  const hairColor = merged.hairColor ?? DEFAULT_AVATAR.hairColor;
  const expression = merged.expression ?? DEFAULT_AVATAR.expression;
  const clothesColor = merged.clothesColor ?? DEFAULT_AVATAR.clothesColor;
  const outfitStyle = merged.outfitStyle ?? 'suit';
  const accessory = merged.accessory ?? 'none';
  const bgStyle = merged.bgStyle ?? 'sky';

  const bgPalette = BG_STYLES.find((b) => b.value === bgStyle) ?? BG_STYLES[0];
  const bgGradId = `${uid}-bg`;
  const shineGradId = `${uid}-shine`;
  const goldGradId = `${uid}-gold`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      style={{
        display: 'block',
        borderRadius: '50%',
        border: '2px solid rgba(255,255,255,0.22)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
      }}
    >
      <defs>
        <linearGradient id={bgGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={bgPalette.stops[0]} />
          <stop offset="100%" stopColor={bgPalette.stops[1]} />
        </linearGradient>
        <radialGradient id={shineGradId} cx="35%" cy="25%" r="65%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.16" />
        </radialGradient>
        <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>

      {/* Medallion Background */}
      <circle cx="50" cy="50" r="50" fill={`url(#${bgGradId})`} />
      <circle cx="50" cy="50" r="50" fill={`url(#${shineGradId})`} />
      <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />

      {/* Back Hair Layer (for long, twintails, ponytail) */}
      {hairStyle === 'long' && (
        <path
          d="M 24,44 C 24,22 76,22 76,44 C 78,62 80,76 74,83 L 26,83 C 20,76 22,62 24,44 Z"
          fill={hairColor}
        />
      )}
      {hairStyle === 'twintails' && (
        <>
          <path d="M 26,40 C 14,44 12,66 18,78 C 23,78 26,64 29,48 Z" fill={hairColor} />
          <path d="M 74,40 C 86,44 88,66 82,78 C 77,78 74,64 71,48 Z" fill={hairColor} />
          <circle cx="25" cy="40" r="3" fill="#f43f5e" />
          <circle cx="75" cy="40" r="3" fill="#f43f5e" />
        </>
      )}
      {hairStyle === 'ponytail' && (
        <path
          d="M 66,30 C 82,28 88,48 80,68 C 75,62 74,46 68,40 Z"
          fill={hairColor}
        />
      )}

      {/* Outfit Base */}
      <path d="M 18,98 C 18,78 30,68 50,68 C 70,68 82,78 82,98 Z" fill={clothesColor} />
      {outfitStyle === 'suit' && (
        <>
          <path d="M 41,69 L 50,86 L 59,69 Z" fill="#f8fafc" />
          <path d="M 48,74 L 52,74 L 53,92 L 50,96 L 47,92 Z" fill="#ef4444" />
          <path d="M 38,69 L 46,84 L 40,86 Z" fill="rgba(15,23,42,0.28)" />
          <path d="M 62,69 L 54,84 L 60,86 Z" fill="rgba(15,23,42,0.28)" />
        </>
      )}
      {outfitStyle === 'hoodie' && (
        <>
          <path d="M 32,72 Q 50,82 68,72 L 66,80 Q 50,88 34,80 Z" fill="rgba(0,0,0,0.22)" />
          <line x1="44" y1="78" x2="44" y2="91" stroke="#f8fafc" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="56" y1="78" x2="56" y2="91" stroke="#f8fafc" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {outfitStyle === 'royal' && (
        <>
          <path d="M 28,72 Q 50,80 72,72 L 76,84 Q 50,90 24,84 Z" fill="#f8fafc" />
          <circle cx="36" cy="79" r="1.4" fill="#0f172a" />
          <circle cx="50" cy="81" r="1.4" fill="#0f172a" />
          <circle cx="64" cy="79" r="1.4" fill="#0f172a" />
          <circle cx="50" cy="74" r="3" fill={`url(#${goldGradId})`} />
        </>
      )}
      {outfitStyle === 'resort' && (
        <>
          <path d="M 42,69 L 50,81 L 58,69 Z" fill={skinColor} />
          <path d="M 36,71 L 46,82 L 41,85 Z" fill="#fef08a" opacity="0.85" />
          <path d="M 64,71 L 54,82 L 59,85 Z" fill="#fef08a" opacity="0.85" />
          <circle cx="32" cy="86" r="2.2" fill="#fde047" opacity="0.65" />
          <circle cx="68" cy="87" r="2.2" fill="#fde047" opacity="0.65" />
        </>
      )}
      {outfitStyle === 'blazer' && (
        <>
          <path d="M 42,69 L 50,84 L 58,69 Z" fill="#e2e8f0" />
          <path d="M 36,70 L 47,89 L 40,92 Z" fill="rgba(255,255,255,0.16)" />
          <path d="M 64,70 L 53,89 L 60,92 Z" fill="rgba(255,255,255,0.16)" />
          <rect x="57" y="83" width="6" height="2" rx="1" fill="#fbbf24" />
        </>
      )}
      {outfitStyle === 'gala' && (
        <>
          <path d="M 41,69 L 50,88 L 59,69 Z" fill="#ffffff" />
          <polygon points="44,74 50,77 44,80" fill="#0f172a" />
          <polygon points="56,74 50,77 56,80" fill="#0f172a" />
          <circle cx="50" cy="77" r="1.7" fill="#fbbf24" />
        </>
      )}

      {/* Neck & Chin Shadow */}
      <rect x="44" y="60" width="12" height="12" rx="3" fill={skinColor} />
      <path d="M 44,63 Q 50,68 56,63 L 56,67 Q 50,70 44,67 Z" fill="rgba(0,0,0,0.14)" />

      {/* Ears */}
      <circle cx="26.5" cy="46" r="4.5" fill={skinColor} />
      <circle cx="73.5" cy="46" r="4.5" fill={skinColor} />

      {/* Head */}
      <circle cx="50" cy="45" r="22" fill={skinColor} />
      {/* Subtle face shading & cheek blush */}
      <path
        d="M 31,52 A 22,22 0 0 0 69,52 A 22,19 0 0 1 31,52 Z"
        fill="rgba(0,0,0,0.08)"
      />
      <ellipse cx="36.5" cy="49.5" rx="3.5" ry="2" fill="#fb7185" opacity="0.28" />
      <ellipse cx="63.5" cy="49.5" rx="3.5" ry="2" fill="#fb7185" opacity="0.28" />

      {/* Expressions */}
      {expression === 'smile' && (
        <>
          <circle cx="42" cy="42" r="2.6" fill="#1E293B" />
          <circle cx="58" cy="42" r="2.6" fill="#1E293B" />
          <circle cx="42.8" cy="41.2" r="0.8" fill="#fff" />
          <circle cx="58.8" cy="41.2" r="0.8" fill="#fff" />
          <path d="M 43,52 Q 50,59 57,52" fill="none" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}

      {expression === 'excited' && (
        <>
          <path d="M 39,43 Q 42,38 45,43" fill="none" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 55,43 Q 58,38 61,43" fill="none" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 42,50 Q 50,61 58,50 Z" fill="#881337" stroke="#1E293B" strokeWidth="1.5" />
          <path d="M 45,53 Q 50,58 55,53" fill="#FDA4AF" />
        </>
      )}

      {expression === 'cool' && (
        <>
          <path d="M 33,39 L 67,39 L 65,46 C 63,49 53,49 51,46 L 49,46 C 47,49 37,49 35,46 Z" fill="#0F172A" />
          <path d="M 33,39 L 27,42 M 67,39 L 73,42" stroke="#0F172A" strokeWidth="2" />
          <path d="M 36,41 L 43,45" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
          <path d="M 45,54 Q 50,52 56,55" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {expression === 'wink' && (
        <>
          <circle cx="42" cy="42" r="2.6" fill="#1E293B" />
          <circle cx="42.8" cy="41.2" r="0.8" fill="#fff" />
          <path d="M 54,42 Q 58,38.5 62,42" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 44,51 Q 51,58 57,51" fill="none" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}

      {expression === 'nervous' && (
        <>
          <circle cx="42" cy="42.5" r="2.2" fill="#1E293B" />
          <circle cx="58" cy="42.5" r="2.2" fill="#1E293B" />
          <path d="M 38,37 L 45,39 M 62,37 L 55,39" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M 44,54 Q 47,52 50,54 Q 53,56 56,53" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
          <path d="M 69,33 C 69,36 67,38 66,38 C 65,38 64,36 66,33 Z" fill="#60A5FA" />
        </>
      )}

      {expression === 'smirk' && (
        <>
          <path d="M 38,38 L 45,39.5 M 55,39.5 L 62,37.5" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="42" cy="43" r="2.4" fill="#1E293B" />
          <circle cx="58" cy="43" r="2.4" fill="#1E293B" />
          <path d="M 44,54 Q 52,55 58,50" fill="none" stroke="#1E293B" strokeWidth="2.3" strokeLinecap="round" />
        </>
      )}

      {expression === 'starry' && (
        <>
          <polygon points="42,37 43.4,40.5 47,40.8 44.2,43 45,46.5 42,44.5 39,46.5 39.8,43 37,40.8 40.6,40.5" fill="#f59e0b" stroke="#78350f" strokeWidth="0.6" />
          <polygon points="58,37 59.4,40.5 63,40.8 60.2,43 61,46.5 58,44.5 55,46.5 55.8,43 53,40.8 56.6,40.5" fill="#f59e0b" stroke="#78350f" strokeWidth="0.6" />
          <path d="M 43,51 Q 50,59 57,51" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}

      {expression === 'confident' && (
        <>
          <path d="M 38,37 L 45,40 M 62,37 L 55,40" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
          <circle cx="42" cy="43" r="2.5" fill="#1E293B" />
          <circle cx="58" cy="43" r="2.5" fill="#1E293B" />
          <path d="M 44,53 L 56,53" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}

      {/* Front Hair Styles (10 total) */}
      {hairStyle === 'short' && (
        <path d="M 28,38 C 28,20 40,16 50,16 C 60,16 72,20 72,38 C 68,32 60,26 50,26 C 40,26 32,32 28,38 Z" fill={hairColor} />
      )}
      {hairStyle === 'spiky' && (
        <path d="M 27,37 L 30,23 L 36,27 L 42,14 L 47,23 L 53,12 L 59,23 L 65,16 L 69,26 L 74,21 L 72,37 Z" fill={hairColor} />
      )}
      {hairStyle === 'long' && (
        <path d="M 28,36 C 30,25 40,21 50,23 C 60,21 70,25 72,36 C 67,30 59,28 50,30 C 41,28 33,30 28,36 Z" fill={hairColor} />
      )}
      {hairStyle === 'bob' && (
        <path d="M 26,46 C 25,28 32,19 50,19 C 68,19 75,28 74,46 C 74,52 72,56 75,60 C 72,61 69,57 69,50 C 69,26 31,26 31,50 C 31,57 28,61 25,60 C 28,56 26,52 26,46 Z" fill={hairColor} />
      )}
      {hairStyle === 'cap' && (
        <>
          <path d="M 28,38 C 28,22 40,20 50,20 C 60,20 72,22 72,38 Z" fill={clothesColor} />
          <path d="M 24,38 Q 50,30 76,38 Q 65,43 24,38" fill="#1E293B" stroke="rgba(255,255,255,0.18)" strokeWidth="0.6" />
          <circle cx="50" cy="28" r="3.5" fill="#E5C158" />
        </>
      )}
      {hairStyle === 'bald' && (
        <path d="M 33,30 C 35,27 42,25 45,25 C 41,27 35,32 35,35 Z" fill="rgba(255,255,255,0.28)" />
      )}
      {hairStyle === 'pompadour' && (
        <path
          d="M 28,38 C 26,24 34,12 52,12 C 66,12 76,18 72,34 C 67,27 56,25 46,27 C 37,29 31,32 28,38 Z"
          fill={hairColor}
        />
      )}
      {hairStyle === 'twintails' && (
        <path d="M 28,37 C 30,22 40,20 50,22 C 60,20 70,22 72,37 C 66,30 58,28 50,30 C 42,28 34,30 28,37 Z" fill={hairColor} />
      )}
      {hairStyle === 'curly' && (
        <g fill={hairColor}>
          <circle cx="31" cy="30" r="7.5" />
          <circle cx="40" cy="22" r="8" />
          <circle cx="51" cy="20" r="8.5" />
          <circle cx="62" cy="23" r="8" />
          <circle cx="69" cy="31" r="7" />
        </g>
      )}
      {hairStyle === 'ponytail' && (
        <path d="M 28,37 C 30,22 42,19 50,20 C 60,19 70,22 72,37 C 66,31 58,28 50,28 C 42,28 34,31 28,37 Z" fill={hairColor} />
      )}

      {/* Accessories (8 total) */}
      {accessory === 'tophat' && (
        <g>
          <rect x="26" y="21" width="48" height="4.5" rx="2" fill="#0f172a" stroke="#334155" strokeWidth="0.8" />
          <rect x="34" y="4" width="32" height="18" rx="2" fill="#1e293b" stroke="#0f172a" strokeWidth="0.8" />
          <rect x="34" y="17" width="32" height="4" fill="#fbbf24" />
        </g>
      )}
      {accessory === 'crown' && (
        <path
          d="M 33,24 L 36,10 L 44,17 L 50,8 L 56,17 L 64,10 L 67,24 Z"
          fill={`url(#${goldGradId})`}
          stroke="#78350f"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      )}
      {accessory === 'aviators' && expression !== 'cool' && (
        <g>
          <path d="M 33,39 H 48 L 46,47 C 44,49 36,49 34,46 Z" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.2" />
          <path d="M 52,39 H 67 L 66,46 C 64,49 56,49 54,47 Z" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.2" />
          <line x1="48" y1="40" x2="52" y2="40" stroke="#fbbf24" strokeWidth="1.4" />
        </g>
      )}
      {accessory === 'monocle' && (
        <g>
          <circle cx="58" cy="42" r="6.5" fill="rgba(186,230,253,0.28)" stroke="#fbbf24" strokeWidth="1.6" />
          <path d="M 64,44 Q 68,54 66,64" fill="none" stroke="#fbbf24" strokeWidth="1.1" strokeDasharray="2 1.5" />
        </g>
      )}
      {accessory === 'headphones' && (
        <g>
          <path d="M 24,45 C 24,18 76,18 76,45" fill="none" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
          <rect x="20" y="38" width="7" height="15" rx="3.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
          <rect x="73" y="38" width="7" height="15" rx="3.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
        </g>
      )}
      {accessory === 'halo' && (
        <ellipse
          cx="50"
          cy="11"
          rx="16"
          ry="4.2"
          fill="none"
          stroke="#fde047"
          strokeWidth="3"
        />
      )}
      {accessory === 'horns' && (
        <g>
          <path d="M 33,24 Q 26,11 35,10 Q 35,17 40,22 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1" />
          <path d="M 67,24 Q 74,11 65,10 Q 65,17 60,22 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
};

export const AvatarSVG = React.memo(AvatarSVGComponent, (prev, next) => {
  return (
    prev.size === next.size &&
    prev.className === next.className &&
    prev.config?.skinColor === next.config?.skinColor &&
    prev.config?.hairStyle === next.config?.hairStyle &&
    prev.config?.hairColor === next.config?.hairColor &&
    prev.config?.expression === next.config?.expression &&
    prev.config?.clothesColor === next.config?.clothesColor &&
    prev.config?.outfitStyle === next.config?.outfitStyle &&
    prev.config?.accessory === next.config?.accessory &&
    prev.config?.bgStyle === next.config?.bgStyle
  );
});

interface AvatarCreatorProps {
  config: AvatarConfig;
  onChange: (config: AvatarConfig) => void;
}

type StudioTab = 'hair' | 'face' | 'gear' | 'outfit';

export const AvatarCreator: React.FC<AvatarCreatorProps> = ({ config, onChange }) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('hair');

  const currentOutfit = config.outfitStyle ?? 'suit';
  const currentAccessory = config.accessory ?? 'none';
  const currentBg = config.bgStyle ?? 'sky';

  const updateProp = <K extends keyof AvatarConfig>(key: K, val: AvatarConfig[K]) => {
    onChange({ ...config, [key]: val });
  };

  const tabs: Array<{ id: StudioTab; label: string; icon: React.ReactNode }> = [
    { id: 'hair', label: 'Hair', icon: <ScissorsIcon size={14} /> },
    { id: 'face', label: 'Face', icon: <SmileIcon size={14} /> },
    { id: 'gear', label: 'Gear', icon: <TopHatIcon size={14} /> },
    { id: 'outfit', label: 'Outfit', icon: <ShirtIcon size={14} /> },
  ];

  return (
    <div className="avatar-creator avatar-studio">
      <div className="avatar-preview-box avatar-studio-left">
        <div className="avatar-preview-frame">
          <AvatarSVG config={config} size={116} />
        </div>

        <div className="avatar-preset-chips">
          {AVATAR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="avatar-preset-chip"
              onClick={() => onChange(preset.config)}
            >
              <AvatarTraitIcon category="preset" value={preset.id} size={14} /> {preset.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="random-avatar-btn"
          onClick={() => onChange(getRandomAvatar())}
        >
          <DicesIcon size={15} /> Random
        </button>
      </div>

      <div className="avatar-studio-right">
        <div className="avatar-studio-tabs" role="tablist">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`avatar-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        <div className="avatar-studio-panel">
          {activeTab === 'hair' && (
            <>
              <div className="control-group">
                <label>Hair Style</label>
                <div className="avatar-tile-grid">
                  {HAIR_STYLES.map((h) => (
                    <button
                      key={h.value}
                      type="button"
                      className={`avatar-option-tile ${config.hairStyle === h.value ? 'selected' : ''}`}
                      onClick={() => updateProp('hairStyle', h.value)}
                    >
                      <span className="tile-emoji">
                        <AvatarTraitIcon category="hair" value={h.value} size={18} />
                      </span>
                      <span className="tile-label">{h.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={`control-group ${config.hairStyle === 'bald' ? 'disabled' : ''}`}>
                <label>Hair Color</label>
                <div className="color-options">
                  {HAIR_COLORS.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      className={`color-dot ${config.hairColor === c.value ? 'selected' : ''}`}
                      style={{ backgroundColor: c.value }}
                      title={c.name}
                      disabled={config.hairStyle === 'bald'}
                      onClick={() => updateProp('hairColor', c.value)}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'face' && (
            <>
              <div className="control-group">
                <label>Skin Tone</label>
                <div className="color-options">
                  {SKIN_COLORS.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      className={`color-dot ${config.skinColor === c.value ? 'selected' : ''}`}
                      style={{ backgroundColor: c.value }}
                      title={c.name}
                      onClick={() => updateProp('skinColor', c.value)}
                    />
                  ))}
                </div>
              </div>

              <div className="control-group">
                <label>Expression</label>
                <div className="avatar-tile-grid">
                  {EXPRESSIONS.map((ex) => (
                    <button
                      key={ex.value}
                      type="button"
                      className={`avatar-option-tile ${config.expression === ex.value ? 'selected' : ''}`}
                      onClick={() => updateProp('expression', ex.value)}
                    >
                      <span className="tile-emoji">
                        <AvatarTraitIcon category="face" value={ex.value} size={18} />
                      </span>
                      <span className="tile-label">{ex.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'gear' && (
            <>
              <div className="control-group">
                <label>Accessory</label>
                <div className="avatar-tile-grid">
                  {ACCESSORIES.map((acc) => (
                    <button
                      key={acc.value}
                      type="button"
                      className={`avatar-option-tile ${currentAccessory === acc.value ? 'selected' : ''}`}
                      onClick={() => updateProp('accessory', acc.value)}
                    >
                      <span className="tile-emoji">
                        <AvatarTraitIcon category="gear" value={acc.value} size={18} />
                      </span>
                      <span className="tile-label">{acc.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-group">
                <label>Aura</label>
                <div className="color-options">
                  {BG_STYLES.map((bg) => (
                    <button
                      key={bg.value}
                      type="button"
                      className={`color-dot ${currentBg === bg.value ? 'selected' : ''}`}
                      style={{
                        background: `linear-gradient(135deg, ${bg.stops[0]}, ${bg.stops[1]})`,
                      }}
                      title={bg.name}
                      onClick={() => updateProp('bgStyle', bg.value)}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'outfit' && (
            <>
              <div className="control-group">
                <label>Outfit</label>
                <div className="avatar-tile-grid">
                  {OUTFIT_STYLES.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      className={`avatar-option-tile ${currentOutfit === o.value ? 'selected' : ''}`}
                      onClick={() => updateProp('outfitStyle', o.value)}
                    >
                      <span className="tile-emoji">
                        <AvatarTraitIcon category="outfit" value={o.value} size={18} />
                      </span>
                      <span className="tile-label">{o.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-group">
                <label>Outfit Color</label>
                <div className="color-options">
                  {CLOTHES_COLORS.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      className={`color-dot ${config.clothesColor === c.value ? 'selected' : ''}`}
                      style={{ backgroundColor: c.value }}
                      title={c.name}
                      onClick={() => updateProp('clothesColor', c.value)}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
