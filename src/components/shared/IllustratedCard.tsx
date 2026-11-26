// src/components/shared/IllustratedCard.tsx
import React, { useId } from 'react';
import type { CardAction } from '../../engine/types';

export type IllustratedCardVariant =
  | 'chance'
  | 'chest'
  | 'angel'
  | 'odd_even'
  | 'jail_free';

interface MiniSpecialCardIconProps {
  type: 'angel' | 'odd_even' | 'jail_free';
  size?: number;
}

export const MiniSpecialCardIcon: React.FC<MiniSpecialCardIconProps> = React.memo(
  ({ type, size = 24 }) => {
    const rawId = useId();
    const uid = `mini-${type}-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

    if (type === 'angel') {
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-g`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="55%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <rect x="3" y="2" width="26" height="28" rx="4" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="1.6" />
          {/* Golden wings */}
          <path d="M5,14 Q9,8 15,13 L15,17 Q9,18 5,14 Z" fill="#fde047" />
          <path d="M27,14 Q23,8 17,13 L17,17 Q23,18 27,14 Z" fill="#fde047" />
          {/* Radiant shield */}
          <path
            d="M16,8 L22,11 V17 C22,21 16,24 16,24 C16,24 10,21 10,17 V11 Z"
            fill={`url(#${uid}-g)`}
            stroke="#fffbeb"
            strokeWidth="1"
          />
          <path d="M16,12 v7 M12.8,15.5 h6.4" stroke="#78350f" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    }

    if (type === 'odd_even') {
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-oe`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
          <rect x="3" y="2" width="26" height="28" rx="4" fill="#0f172a" stroke={`url(#${uid}-oe)`} strokeWidth="1.6" />
          {/* Split purple / cyan twin dice */}
          <rect x="6.5" y="10" width="9" height="9" rx="2" fill="#9333ea" stroke="#f3e8ff" strokeWidth="0.9" />
          <circle cx="11" cy="14.5" r="1.4" fill="#ffffff" />
          <rect x="16.5" y="13" width="9" height="9" rx="2" fill="#0891b2" stroke="#cffafe" strokeWidth="0.9" />
          <circle cx="19" cy="15.5" r="1.1" fill="#ffffff" />
          <circle cx="23" cy="19.5" r="1.1" fill="#ffffff" />
        </svg>
      );
    }

    // jail_free
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-jf`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <rect x="3" y="2" width="26" height="28" rx="4" fill="#292524" stroke="#f59e0b" strokeWidth="1.6" />
        {/* Brass Key */}
        <circle cx="12" cy="15" r="4.2" fill="none" stroke={`url(#${uid}-jf)`} strokeWidth="2.4" />
        <path
          d="M16,15 h9 v3.2 M21.5,15 v2.5"
          fill="none"
          stroke={`url(#${uid}-jf)`}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </svg>
    );
  }
);

interface IllustratedCardProps {
  variant: IllustratedCardVariant;
  cardAction?: CardAction;
  title: string;
  subtitle?: string;
  description: string;
  badgeText?: string;
  botHoldDurationMs?: number;
  footer?: React.ReactNode;
  compact?: boolean;
}

export const IllustratedCard: React.FC<IllustratedCardProps> = ({
  variant,
  cardAction,
  title,
  subtitle,
  description,
  badgeText,
  botHoldDurationMs,
  footer,
  compact = false,
}) => {
  const rawId = useId();
  const uid = `ic-${variant}-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const renderCardArt = () => {
    // 1. Angel Card or Give Angel
    if (variant === 'angel' || cardAction === 'give_angel') {
      return (
        <svg viewBox="0 0 140 84" className="illustrated-card-svg" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-halo`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-shield`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <circle cx="70" cy="44" r="38" fill={`url(#${uid}-halo)`} />
          {/* Left & Right Wings */}
          <path d="M18,38 Q34,14 60,34 L58,48 Q34,54 18,38 Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
          <path d="M26,45 Q40,32 56,42" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
          <path d="M122,38 Q106,14 80,34 L82,48 Q106,54 122,38 Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
          <path d="M114,45 Q100,32 84,42" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
          {/* Halo ring */}
          <ellipse cx="70" cy="14" rx="14" ry="4" fill="none" stroke="#fde047" strokeWidth="2.5" />
          {/* Golden Shield */}
          <path
            d="M70,22 L88,30 V47 C88,60 70,70 70,70 C70,70 52,60 52,47 V30 Z"
            fill={`url(#${uid}-shield)`}
            stroke="#fffbeb"
            strokeWidth="2"
          />
          <path d="M70,33 v22 M60,44 h20" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    }

    // 2. Odd / Even Card
    if (variant === 'odd_even' || cardAction === 'give_odd_even') {
      return (
        <svg viewBox="0 0 140 84" className="illustrated-card-svg" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-p`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#6b21a8" />
            </linearGradient>
            <linearGradient id={`${uid}-c`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#0e7490" />
            </linearGradient>
          </defs>
          <path d="M70,8 L70,76" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeDasharray="4 3" />
          {/* Odd Die (Purple) */}
          <g transform="rotate(-10 46 42)">
            <rect x="28" y="24" width="34" height="34" rx="7" fill={`url(#${uid}-p)`} stroke="#f3e8ff" strokeWidth="2" />
            <circle cx="45" cy="41" r="4" fill="#ffffff" />
          </g>
          {/* Even Die (Cyan) */}
          <g transform="rotate(10 94 42)">
            <rect x="78" y="24" width="34" height="34" rx="7" fill={`url(#${uid}-c)`} stroke="#cffafe" strokeWidth="2" />
            <circle cx="88" cy="34" r="3.2" fill="#ffffff" />
            <circle cx="102" cy="48" r="3.2" fill="#ffffff" />
          </g>
          <circle cx="70" cy="42" r="5" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
        </svg>
      );
    }

    // 3. Jail Free Card
    if (variant === 'jail_free' || cardAction === 'jail_free') {
      return (
        <svg viewBox="0 0 140 84" className="illustrated-card-svg" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-brass`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          {/* Broken Prison Bars */}
          <rect x="24" y="14" width="92" height="56" rx="6" fill="#1c1917" stroke="#44403c" strokeWidth="2" />
          <path d="M44,14 v56 M62,14 v16 M62,56 v14 M80,14 v14 M80,56 v14 M98,14 v56" stroke="#78716c" strokeWidth="4" strokeLinecap="round" />
          {/* Gleaming Brass Key */}
          <g transform="rotate(-14 70 42)">
            <circle cx="48" cy="42" r="11" fill="none" stroke={`url(#${uid}-brass)`} strokeWidth="5" />
            <path d="M59,42 h44 v9 M91,42 v7" fill="none" stroke={`url(#${uid}-brass)`} strokeWidth="5" strokeLinecap="round" />
            <circle cx="48" cy="42" r="4" fill="#fef08a" />
          </g>
        </svg>
      );
    }

    // 4. Move / Back Spaces
    if (cardAction === 'move' || cardAction === 'back_spaces') {
      const isBack = cardAction === 'back_spaces';
      return (
        <svg viewBox="0 0 140 84" className="illustrated-card-svg" aria-hidden="true">
          <circle cx="30" cy="24" r="2" fill="#fde047" />
          <circle cx="112" cy="20" r="2.5" fill="#bae6fd" />
          <circle cx="105" cy="64" r="2" fill="#fde047" />
          {/* Motion trails */}
          <path d="M22,52 H55 M16,42 H48 M28,32 H54" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          {/* Rocket / Jet */}
          <g transform={isBack ? 'scale(-1, 1) translate(-140, 0) rotate(-18 74 42)' : 'rotate(-18 74 42)'}>
            <path d="M46,42 Q66,24 102,42 Q66,60 46,42 Z" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
            <path d="M86,34 Q96,38 102,42 Q96,46 86,50 Z" fill="#ef4444" />
            <polygon points="52,32 42,22 58,28" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.2" />
            <polygon points="52,52 42,62 58,56" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.2" />
            <circle cx="72" cy="42" r="5.5" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.5" />
            <path d="M44,38 L30,42 L44,46 Z" fill="#fbbf24" />
          </g>
        </svg>
      );
    }

    // 5. Give Money / Collect Each
    if (cardAction === 'give_money' || cardAction === 'collect_each') {
      return (
        <svg viewBox="0 0 140 84" className="illustrated-card-svg" aria-hidden="true">
          {/* Banknotes */}
          <rect x="28" y="38" width="44" height="24" rx="4" transform="rotate(-12 50 50)" fill="#22c55e" stroke="#14532d" strokeWidth="1.8" />
          <rect x="66" y="36" width="44" height="24" rx="4" transform="rotate(10 88 48)" fill="#16a34a" stroke="#14532d" strokeWidth="1.8" />
          {/* Money bag */}
          <path d="M55,26 L85,26 L78,34 C90,42 92,66 70,68 C48,66 50,42 62,34 Z" fill="#eab308" stroke="#854d0e" strokeWidth="2" />
          <rect x="61" y="31" width="18" height="4" rx="2" fill="#b45309" />
          <text x="70" y="57" textAnchor="middle" fontSize="18" fontWeight="900" fill="#713f12">$</text>
          {/* Floating coins */}
          <circle cx="34" cy="24" r="6" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />
          <circle cx="106" cy="26" r="5" fill="#fbbf24" stroke="#ca8a04" strokeWidth="1.5" />
        </svg>
      );
    }

    // 6. Take Money / Pay Each
    if (cardAction === 'take_money' || cardAction === 'pay_each') {
      return (
        <svg viewBox="0 0 140 84" className="illustrated-card-svg" aria-hidden="true">
          {/* Sound block */}
          <rect x="52" y="58" width="44" height="10" rx="3" fill="#92400e" stroke="#451a03" strokeWidth="1.8" />
          {/* Gavel */}
          <g transform="rotate(-28 70 36)">
            <rect x="54" y="20" width="32" height="16" rx="4" fill="#b45309" stroke="#451a03" strokeWidth="2" />
            <rect x="67" y="36" width="6" height="28" rx="2" fill="#d97706" stroke="#451a03" strokeWidth="1.5" />
          </g>
          {/* Flying tax coins */}
          <circle cx="36" cy="30" r="6" fill="#f87171" stroke="#991b1b" strokeWidth="1.5" />
          <text x="36" y="34" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fff">$</text>
          <circle cx="106" cy="40" r="6" fill="#fbbf24" stroke="#92400e" strokeWidth="1.5" />
          <text x="106" y="44" textAnchor="middle" fontSize="9" fontWeight="900" fill="#78350f">$</text>
        </svg>
      );
    }

    // 7. Go To Jail
    if (cardAction === 'goto_jail') {
      return (
        <svg viewBox="0 0 140 84" className="illustrated-card-svg" aria-hidden="true">
          {/* Red/Blue Siren Glow */}
          <circle cx="54" cy="24" r="14" fill="#ef4444" opacity="0.35" />
          <circle cx="86" cy="24" r="14" fill="#3b82f6" opacity="0.35" />
          {/* Iron Cage */}
          <rect x="38" y="30" width="64" height="42" rx="4" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
          {[50, 62, 74, 86].map((x) => (
            <line key={x} x1={x} y1="30" x2={x} y2="72" stroke="#cbd5e1" strokeWidth="3.5" />
          ))}
          {/* Top Siren Beacon */}
          <path d="M58,30 L62,16 H78 L82,30 Z" fill="#ef4444" stroke="#0f172a" strokeWidth="1.8" />
          <rect x="70" y="16" width="12" height="14" fill="#3b82f6" opacity="0.85" />
        </svg>
      );
    }

    // 8. Nearest Railroad
    if (cardAction === 'nearest_railroad') {
      return (
        <svg viewBox="0 0 140 84" className="illustrated-card-svg" aria-hidden="true">
          <path d="M18,68 L122,68 M28,62 L112,62" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
          {/* Express Train */}
          <rect x="30" y="22" width="72" height="36" rx="10" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
          <path d="M84,22 H102 C110,22 114,34 114,48 V58 H84 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
          <rect x="40" y="29" width="38" height="12" rx="3" fill="#38bdf8" />
          <circle cx="98" cy="48" r="4" fill="#fef08a" />
          <circle cx="46" cy="59" r="5" fill="#475569" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="66" cy="59" r="5" fill="#475569" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="92" cy="59" r="5" fill="#475569" stroke="#cbd5e1" strokeWidth="1.5" />
        </svg>
      );
    }

    // 9. Nearest Utility (Resort Island / Palm & Wave)
    if (cardAction === 'nearest_utility') {
      return (
        <svg viewBox="0 0 140 84" className="illustrated-card-svg" aria-hidden="true">
          <circle cx="96" cy="24" r="11" fill="#fde047" />
          {/* Ocean Wave */}
          <path d="M16,58 Q40,46 64,58 T112,58 T126,58 V74 H16 Z" fill="#0284c7" />
          {/* Island sand */}
          <ellipse cx="52" cy="58" rx="22" ry="7" fill="#fcd34d" />
          {/* Palm tree */}
          <path d="M50,56 Q48,38 56,26" fill="none" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
          <path d="M56,26 Q38,20 32,30 Q44,27 56,26 Z" fill="#16a34a" />
          <path d="M56,26 Q72,18 80,28 Q68,26 56,26 Z" fill="#22c55e" />
          <path d="M56,26 Q52,12 64,14 Q60,20 56,26 Z" fill="#15803d" />
        </svg>
      );
    }

    // 10. Repairs
    if (cardAction === 'repairs') {
      return (
        <svg viewBox="0 0 140 84" className="illustrated-card-svg" aria-hidden="true">
          {/* Blueprint sheet */}
          <rect x="26" y="16" width="88" height="54" rx="4" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1.8" />
          <path d="M36,30 H104 M36,44 H104 M54,22 V64 M84,22 V64" stroke="#60a5fa" strokeWidth="1" opacity="0.5" />
          {/* Golden Wrench */}
          <g transform="rotate(-32 70 42)">
            <rect x="44" y="38" width="52" height="8" rx="3" fill="#fbbf24" stroke="#78350f" strokeWidth="1.6" />
            <circle cx="42" cy="42" r="9" fill="#fbbf24" stroke="#78350f" strokeWidth="1.6" />
            <rect x="33" y="39" width="8" height="6" fill="#1d4ed8" />
          </g>
        </svg>
      );
    }

    // Default Chest
    if (variant === 'chest') {
      return (
        <svg viewBox="0 0 140 84" className="illustrated-card-svg" aria-hidden="true">
          <rect x="34" y="34" width="72" height="36" rx="5" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="2" />
          <path d="M34,34 Q70,12 106,34 Z" fill="#2563eb" stroke="#bfdbfe" strokeWidth="2" />
          <rect x="34" y="36" width="72" height="6" fill="#fbbf24" />
          <rect x="63" y="32" width="14" height="14" rx="3" fill="#fde047" stroke="#92400e" strokeWidth="1.8" />
          <circle cx="48" cy="20" r="3" fill="#fde047" />
          <circle cx="94" cy="18" r="2.5" fill="#fde047" />
        </svg>
      );
    }

    // Default Chance
    return (
      <svg viewBox="0 0 140 84" className="illustrated-card-svg" aria-hidden="true">
        <circle cx="70" cy="42" r="30" fill="#dc2626" stroke="#fde047" strokeWidth="2.5" />
        <text x="70" y="57" textAnchor="middle" fontSize="42" fontWeight="900" fill="#fef08a">
          ?
        </text>
        <circle cx="32" cy="22" r="3" fill="#fde047" />
        <circle cx="110" cy="60" r="3" fill="#fde047" />
      </svg>
    );
  };

  return (
    <div className={`illustrated-card variant-${variant}${compact ? ' compact' : ''}`}>
      <div className="illustrated-card-foil" aria-hidden="true" />
      {(['tl', 'tr', 'bl', 'br'] as const).map((corner) => (
        <span key={corner} className={`illustrated-card-corner ${corner}`} aria-hidden="true">
          <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true">
            <path
              d="M6 0 L7.6 4.4 L12 6 L7.6 7.6 L6 12 L4.4 7.6 L0 6 L4.4 4.4 Z"
              fill="currentColor"
            />
          </svg>
        </span>
      ))}

      <div className="illustrated-card-header">
        {badgeText && <span className="illustrated-card-badge">{badgeText}</span>}
        <h3 className="illustrated-card-title">{title}</h3>
        {subtitle && <p className="illustrated-card-subtitle">{subtitle}</p>}
      </div>

      <div className="illustrated-card-art">{renderCardArt()}</div>

      <p className="illustrated-card-desc">{description}</p>

      {typeof botHoldDurationMs === 'number' && botHoldDurationMs > 0 && (
        <div className="bot-card-timer-track" aria-hidden="true">
          <div
            className="bot-card-timer-fill"
            style={{ animationDuration: `${botHoldDurationMs}ms` }}
          />
        </div>
      )}

      {footer && <div className="illustrated-card-footer">{footer}</div>}
    </div>
  );
};
