// src/components/shared/GameIcons.tsx
import React from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowLeftRight,
  ArrowRight,
  Award,
  Ban,
  Banknote,
  Bot,
  Briefcase,
  Building2,
  Camera,
  Check,
  ChevronDown,
  Clock,
  Cloud,
  Coins,
  Compass,
  Copy,
  Crosshair,
  Crown,
  Dices,
  Eye,
  Flame,
  Gavel,
  Glasses,
  Globe,
  Hammer,
  Handshake,
  Headphones,
  HelpCircle,
  Home,
  Hotel,
  KeyRound,
  Landmark,
  Lock,
  LogOut,
  Map as MapIcon,
  Medal,
  MessageSquare,
  Palette,
  PartyPopper,
  Plane,
  Play,
  Plus,
  RefreshCw,
  Ruler,
  Scale,
  Scissors,
  Send,
  Settings,
  Shield,
  Shirt,
  Siren,
  Skull,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Star,
  Sun,
  Timer,
  TrainFront,
  TreePalm,
  TrendingDown,
  TrendingUp,
  Trophy,
  Unlock,
  User,
  Users,
  Volume2,
  VolumeX,
  Waves,
  WifiOff,
  Wrench,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export interface GameIconProps {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  color?: string;
  strokeWidth?: number;
}

function wrapLucide(Icon: LucideIcon, defaultStroke = 2.2): React.FC<GameIconProps> {
  return ({ size = 16, className, style, color, strokeWidth = defaultStroke }) => (
    <Icon
      size={size}
      color={color}
      strokeWidth={strokeWidth}
      className={className ? `game-svg-icon ${className}` : 'game-svg-icon'}
      style={{
        display: 'inline-block',
        verticalAlign: '-0.16em',
        flexShrink: 0,
        ...style,
      }}
      aria-hidden="true"
    />
  );
}

export const DicesIcon = wrapLucide(Dices);
export const CoinsIcon = wrapLucide(Coins);
export const BanknoteIcon = wrapLucide(Banknote);
export const LandmarkIcon = wrapLucide(Landmark);
export const BuildingIcon = wrapLucide(Building2);
export const HomeIcon = wrapLucide(Home);
export const HotelIcon = wrapLucide(Hotel);
export const CrownIcon = wrapLucide(Crown);
export const TrophyIcon = wrapLucide(Trophy);
export const MedalIcon = wrapLucide(Medal);
export const ShieldIcon = wrapLucide(Shield);
export const SparklesIcon = wrapLucide(Sparkles);
export const ZapIcon = wrapLucide(Zap);
export const PlaneIcon = wrapLucide(Plane);
export const PartyIcon = wrapLucide(PartyPopper);
export const LockIcon = wrapLucide(Lock);
export const UnlockIcon = wrapLucide(Unlock);
export const KeyIcon = wrapLucide(KeyRound);
export const HandshakeIcon = wrapLucide(Handshake);
export const SwapIcon = wrapLucide(ArrowLeftRight);
export const ArrowRightIcon = wrapLucide(ArrowRight);
export const RefreshIcon = wrapLucide(RefreshCw);
export const CheckIcon = wrapLucide(Check);
export const PlusIcon = wrapLucide(Plus);
export const CloseIcon = wrapLucide(X);
export const EyeIcon = wrapLucide(Eye);
export const MapPinIcon = wrapLucide(MapIcon);
export const CompassIcon = wrapLucide(Compass);
export const VolumeOnIcon = wrapLucide(Volume2);
export const VolumeOffIcon = wrapLucide(VolumeX);
export const ChatIcon = wrapLucide(MessageSquare);
export const WrenchIcon = wrapLucide(Wrench);
export const BotIcon = wrapLucide(Bot);
export const UserIcon = wrapLucide(User);
export const UsersIcon = wrapLucide(Users);
export const GlobeIcon = wrapLucide(Globe);
export const CloudIcon = wrapLucide(Cloud);
export const WifiOffIcon = wrapLucide(WifiOff);
export const AlertIcon = wrapLucide(AlertTriangle);
export const SkullIcon = wrapLucide(Skull);
export const SirenIcon = wrapLucide(Siren);
export const ClockIcon = wrapLucide(Clock);
export const GavelIcon = wrapLucide(Gavel);
export const ScaleIcon = wrapLucide(Scale);
export const TrendUpIcon = wrapLucide(TrendingUp);
export const TrendDownIcon = wrapLucide(TrendingDown);
export const SendIcon = wrapLucide(Send);
export const CopyIcon = wrapLucide(Copy);
export const CrosshairIcon = wrapLucide(Crosshair);
export const FlameIcon = wrapLucide(Flame);
export const TrainIcon = wrapLucide(TrainFront);
export const PalmIcon = wrapLucide(TreePalm);
export const WavesIcon = wrapLucide(Waves);
export const PaletteIcon = wrapLucide(Palette);
export const RulerIcon = wrapLucide(Ruler);
export const SmileIcon = wrapLucide(Smile);
export const SlidersIcon = wrapLucide(SlidersHorizontal);
export const ScissorsIcon = wrapLucide(Scissors);
export const HeadphonesIcon = wrapLucide(Headphones);
export const GlassesIcon = wrapLucide(Glasses);
export const BriefcaseIcon = wrapLucide(Briefcase);
export const ShirtIcon = wrapLucide(Shirt);
export const BanIcon = wrapLucide(Ban);
export const ChevronDownIcon = wrapLucide(ChevronDown);
export const CameraIcon = wrapLucide(Camera);
export const HelpIcon = wrapLucide(HelpCircle);
export const ChestBoxIcon = wrapLucide(Archive);
export const HammerIcon = wrapLucide(Hammer);
export const TimerIcon = wrapLucide(Timer);
export const PlayIcon = wrapLucide(Play);
export const SettingsIcon = wrapLucide(Settings);
export const LogoutIcon = wrapLucide(LogOut);
export const StarIcon = wrapLucide(Star);
export const AwardIcon = wrapLucide(Award);
export const SunIcon = wrapLucide(Sun);

/** Custom Halo + Feathered Wings SVG for Angel Cards & Shields */
export const AngelIcon: React.FC<GameIconProps> = ({
  size = 16,
  className,
  style,
  color = 'currentColor',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className ? `game-svg-icon ${className}` : 'game-svg-icon'}
    style={{ display: 'inline-block', verticalAlign: '-0.16em', flexShrink: 0, ...style }}
    aria-hidden="true"
  >
    <ellipse cx="12" cy="5.5" rx="5.5" ry="2" />
    <path d="M10 14.5 C6.5 14 3.5 11.5 2.5 8.5 C5 8.5 7 9.5 8.5 11 C6 11 4.5 12 3.8 13.5 C6 15.2 8.2 16 10.5 16" />
    <path d="M14 14.5 C17.5 14 20.5 11.5 21.5 8.5 C19 8.5 17 9.5 15.5 11 C18 11 19.5 12 20.2 13.5 C18 15.2 15.8 16 13.5 16" />
    <circle cx="12" cy="14" r="3" />
    <path d="M7.5 21 C8.5 18.2 10 17 12 17 C14 17 15.5 18.2 16.5 21" />
  </svg>
);

/** Classic Tycoon Top Hat SVG */
export const TopHatIcon: React.FC<GameIconProps> = ({
  size = 16,
  className,
  style,
  color = 'currentColor',
  strokeWidth = 2.1,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className ? `game-svg-icon ${className}` : 'game-svg-icon'}
    style={{ display: 'inline-block', verticalAlign: '-0.16em', flexShrink: 0, ...style }}
    aria-hidden="true"
  >
    <path d="M7 16 L8.2 5.5 C8.3 4.7 9 4 9.8 4 H14.2 C15 4 15.7 4.7 15.8 5.5 L17 16" />
    <path d="M7.5 13 H16.5" />
    <path d="M3 16.8 C7.5 18.4 16.5 18.4 21 16.8" />
  </svg>
);

/** Milled Casino Chip SVG */
export const CasinoChipIcon: React.FC<GameIconProps> = ({
  size = 16,
  className,
  style,
  color = 'currentColor',
  strokeWidth = 2.1,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className ? `game-svg-icon ${className}` : 'game-svg-icon'}
    style={{ display: 'inline-block', verticalAlign: '-0.16em', flexShrink: 0, ...style }}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <path d="M12 3 V7 M12 17 V21 M3 12 H7 M17 12 H21" />
    <path d="M12 9.5 L13.8 12 L12 14.5 L10.2 12 Z" fill={color} stroke="none" />
  </svg>
);

/** Cohesive 1st/2nd/3rd Rank Medal SVG */
export const RankMedalIcon: React.FC<{
  rank: number;
  size?: number;
  className?: string;
}> = ({ rank, size = 14, className }) => {
  const fill =
    rank === 1 ? '#fbbf24' : rank === 2 ? '#e2e8f0' : rank === 3 ? '#f59e0b' : '#64748b';
  const stroke =
    rank === 1 ? '#92400e' : rank === 2 ? '#475569' : rank === 3 ? '#7c2d12' : '#1e293b';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className ? `game-svg-icon ${className}` : 'game-svg-icon'}
      style={{ display: 'inline-block', verticalAlign: '-0.16em', flexShrink: 0 }}
      aria-hidden="true"
    >
      <path d="M8 3 L10 9 H14 L16 3" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="12" cy="14" r="6.5" fill={fill} stroke={stroke} strokeWidth="2" />
      <circle cx="12" cy="14" r="3.2" stroke={stroke} strokeWidth="1.4" opacity="0.6" />
    </svg>
  );
};

/** Cohesive Vector Trait Icon for Avatar Studio tiles, tabs, and presets */
export const AvatarTraitIcon: React.FC<{
  category: 'hair' | 'face' | 'gear' | 'outfit' | 'preset';
  value: string;
  size?: number;
}> = ({ category, value, size = 16 }) => {
  if (category === 'hair') {
    switch (value) {
      case 'spiky':
        return <ZapIcon size={size} />;
      case 'long':
        return <WavesIcon size={size} />;
      case 'bald':
        return <SunIcon size={size} />;
      case 'curly':
        return <CloudIcon size={size} />;
      case 'cap':
        return <ShieldIcon size={size} />;
      case 'pompadour':
        return <FlameIcon size={size} />;
      case 'twintails':
        return <SparklesIcon size={size} />;
      default:
        return <ScissorsIcon size={size} />;
    }
  }
  if (category === 'face') {
    switch (value) {
      case 'cool':
        return <GlassesIcon size={size} />;
      case 'starry':
        return <StarIcon size={size} />;
      case 'confident':
        return <FlameIcon size={size} />;
      case 'excited':
        return <SparklesIcon size={size} />;
      default:
        return <SmileIcon size={size} />;
    }
  }
  if (category === 'outfit') {
    switch (value) {
      case 'royal':
        return <CrownIcon size={size} />;
      case 'resort':
        return <PalmIcon size={size} />;
      case 'blazer':
        return <BriefcaseIcon size={size} />;
      case 'gala':
        return <TopHatIcon size={size} />;
      default:
        return <ShirtIcon size={size} />;
    }
  }
  if (category === 'gear') {
    switch (value) {
      case 'none':
        return <BanIcon size={size} />;
      case 'tophat':
        return <TopHatIcon size={size} />;
      case 'crown':
        return <CrownIcon size={size} />;
      case 'aviators':
      case 'monocle':
        return <GlassesIcon size={size} />;
      case 'headphones':
        return <HeadphonesIcon size={size} />;
      case 'halo':
        return <AngelIcon size={size} />;
      case 'horns':
        return <FlameIcon size={size} />;
      default:
        return <SparklesIcon size={size} />;
    }
  }
  // preset
  switch (value) {
    case 'monarch':
      return <CrownIcon size={size} />;
    case 'street':
      return <GlassesIcon size={size} />;
    case 'popstar':
      return <HeadphonesIcon size={size} />;
    case 'mogul':
      return <PalmIcon size={size} />;
    default:
      return <StarIcon size={size} />;
  }
};

/** Small cohesive icon for floating tile popups */
export const FloatingEventIcon: React.FC<{
  type:
    | 'bought'
    | 'rent'
    | 'built'
    | 'sold'
    | 'mortgaged'
    | 'jailed'
    | 'monopoly'
    | 'salary'
    | 'traded'
    | 'acquired'
    | 'festival'
    | 'airport'
    | 'landmark'
    | 'angel'
    | 'card_gain';
  size?: number;
}> = ({ type, size = 12 }) => {
  switch (type) {
    case 'airport':
      return <PlaneIcon size={size} />;
    case 'landmark':
      return <LandmarkIcon size={size} />;
    case 'festival':
      return <PartyIcon size={size} />;
    case 'angel':
      return <AngelIcon size={size} />;
    case 'card_gain':
      return <SparklesIcon size={size} />;
    case 'acquired':
      return <ZapIcon size={size} />;
    case 'traded':
      return <HandshakeIcon size={size} />;
    case 'monopoly':
      return <CrownIcon size={size} />;
    case 'salary':
      return <BanknoteIcon size={size} />;
    case 'rent':
      return <CoinsIcon size={size} />;
    case 'built':
      return <BuildingIcon size={size} />;
    case 'bought':
      return <HomeIcon size={size} />;
    case 'jailed':
      return <SirenIcon size={size} />;
    default:
      return null;
  }
};

/** Classifies a plain-text system chat message to render an aligned SVG badge */
export const ChatSystemIcon: React.FC<{ text: string; size?: number }> = ({
  text,
  size = 13,
}) => {
  const t = text.toLowerCase();
  if (t.includes('angel')) return <AngelIcon size={size} color="#10b981" />;
  if (t.includes('landmark')) return <LandmarkIcon size={size} color="#f59e0b" />;
  if (t.includes('festival')) return <PartyIcon size={size} color="#f59e0b" />;
  if (t.includes('airport') || t.includes('flew')) return <PlaneIcon size={size} color="#38bdf8" />;
  if (t.includes('casino') || t.includes('coin') || t.includes('jackpot')) {
    return <CasinoChipIcon size={size} color="#fbbf24" />;
  }
  if (t.includes('auction') || t.includes('bid') || t.includes('folded')) {
    return <GavelIcon size={size} color="#fbbf24" />;
  }
  if (t.includes('trade') || t.includes('counter-offer')) {
    return <HandshakeIcon size={size} color="#a78bfa" />;
  }
  if (t.includes('force-acquired')) return <ZapIcon size={size} color="#f87171" />;
  if (t.includes('jail')) return <SirenIcon size={size} color="#f87171" />;
  if (t.includes('bankrupt')) return <SkullIcon size={size} color="#f87171" />;
  if (t.includes('wins') || t.includes('victory') || t.includes('standing')) {
    return <TrophyIcon size={size} color="#fbbf24" />;
  }
  if (t.includes('rolled') || t.includes('doubles')) {
    return <DicesIcon size={size} color="#7dd3fc" />;
  }
  if (t.includes('odd/even')) return <CrosshairIcon size={size} color="#c084fc" />;
  if (t.includes('bought') || t.includes('built') || t.includes('mortgaged')) {
    return <BuildingIcon size={size} color="#34d399" />;
  }
  return <SparklesIcon size={size} color="#94a3b8" />;
};
