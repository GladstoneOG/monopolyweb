// src/components/board/MonopolyTable.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AIRPORT_TILE_INDEX, PROPERTY_COLORS } from '../../engine/boardData';
import { getGetRichRentMultiplier, getLandmarkLevel, isLandmarkTier } from '../../engine/rent';
import type { MonopolyActionType, PropertyColor, RoomState } from '../../engine/types';
import type { PeerLinkMode } from '../../net/protocol';
import { sfx } from '../../utils/audio';
import {
  getPlayerColor,
  getPlayerColorTint,
  getPlayerStackCoords,
  getTileLocalCoords,
} from '../../utils/boardGeometry';
import { BottomActionHUD } from '../hud/BottomActionHUD';
import { CornerPlayerCards } from '../hud/CornerPlayerCards';
import { GetRichVictoryTracker } from '../hud/GetRichVictoryTracker';
import { AuctionModal } from '../modals/AuctionModal';
import { BuildManagerModal } from '../modals/BuildManagerModal';
import { CasinoCoinModal } from '../modals/CasinoCoinModal';
import { DeedModal } from '../modals/DeedModal';
import { PhaseDecisionModals } from '../modals/PhaseDecisionModals';
import { PlayerDetailModal } from '../modals/PlayerDetailModal';
import {
  IncomingTradeModal,
  isTileTradable,
  TradeEditorModal,
  type TradeDraftState,
} from '../modals/TradeModals';
import { BoardCenterDecor, type FlyingCardAnim } from './BoardCenterDecor';
import { BoardCenterDice } from './BoardCenterDice';
import { BoardEffectsLayer, type ActiveTileBurst } from './BoardEffectsLayer';
import {
  BoardTile,
  type FloatingTileText,
  type TileHighlightState,
  type TilePointerMarker,
} from './BoardTile';
import { getLandmarkName } from './CityLandmarks';
import { FlyingBillsLayer, type FlyingBillParticle } from './FlyingBillsLayer';
import { GameVfxOverlay, type ActiveVfxEvent } from './GameVfxOverlay';
import { PlayerTokensLayer, type ActiveTokenHeadEffect } from './PlayerTokensLayer';
import { TableMoneyStacks } from './TableMoneyStacks';
import { WorldTourBackdrop } from './WorldTourBackdrop';
import {
  BotIcon,
  CameraIcon,
  ChatIcon,
  ClockIcon,
  CloseIcon,
  CloudIcon,
  EyeIcon,
  MapPinIcon,
  VolumeOffIcon,
  VolumeOnIcon,
  ZapIcon,
} from '../shared/GameIcons';

interface MonopolyTableProps {
  room: RoomState;
  myPlayerId: string;
  isHost: boolean;
  connectionMode: PeerLinkMode;
  unreadChat: number;
  tradeRejectedName: string | null;
  onAction: (action: MonopolyActionType, payload?: unknown) => void;
  onToggleChat: () => void;
  onTriggerHiddenDev?: () => void;
  onToggleMute: () => void;
  isMuted: boolean;
  onRestartGame: () => void;
  onReturnToLobby: () => void;
  onLeaveRoom: () => void;
}

const MAX_FLYING_BILLS = 18;
const MAX_VFX_EVENTS = 6;
const MAX_TILE_BURSTS = 12;

const PROPERTY_COLOR_META: Record<PropertyColor, { label: string; hex: string }> = {
  brown: { label: 'Brown', hex: '#92400e' },
  lightblue: { label: 'Sky Blue', hex: '#0284c7' },
  pink: { label: 'Pink', hex: '#db2777' },
  orange: { label: 'Orange', hex: '#ea580c' },
  red: { label: 'Red', hex: '#dc2626' },
  yellow: { label: 'Yellow', hex: '#eab308' },
  green: { label: 'Green', hex: '#16a34a' },
  darkblue: { label: 'Dark Blue', hex: '#1d4ed8' },
};

export const MonopolyTable: React.FC<MonopolyTableProps> = ({
  room,
  myPlayerId,
  isHost,
  connectionMode,
  unreadChat,
  tradeRejectedName,
  onAction,
  onToggleChat,
  onTriggerHiddenDev,
  onToggleMute,
  isMuted,
  onRestartGame,
  onReturnToLobby,
  onLeaveRoom,
}) => {
  const { players, board, turnIndex, dice, rollId, phase, rules } = room;
  const activePlayer = players[turnIndex] ?? null;
  const me = players.find((p) => p.id === myPlayerId) ?? null;
  const isMyTurn = activePlayer?.id === myPlayerId;

  // Modals & Trade UI state
  const [selectedDeedIndex, setSelectedDeedIndex] = useState<number | null>(null);
  const [detailedPlayerId, setDetailedPlayerId] = useState<string | null>(null);
  const [isBuildManagerOpen, setIsBuildManagerOpen] = useState(false);
  const [isManualBuildOpen, setIsManualBuildOpen] = useState(false);
  const [tradeDraft, setTradeDraft] = useState<TradeDraftState | null>(null);
  const [tradePickMode, setTradePickMode] = useState<'me' | 'them' | null>(null);
  const [viewingIncomingBoard, setViewingIncomingBoard] = useState(false);
  const hiddenDevClickRef = useRef<{ count: number; resetAt: number }>({ count: 0, resetAt: 0 });

  const canOpenGetRichBuild = useMemo(() => {
    if (
      room.gameState !== 'playing' ||
      rules.ruleset !== 'Get Rich' ||
      !isMyTurn ||
      !activePlayer ||
      activePlayer.bankrupt ||
      !room.turnBuild
    ) {
      return false;
    }
    if (!['landed_build', 'go_build_select', 'end_turn', 'roll'].includes(phase)) {
      return false;
    }
    if (room.turnBuild.kind === 'landed') {
      const tile = board[room.turnBuild.tileIndex];
      return Boolean(
        activePlayer.position === room.turnBuild.tileIndex &&
          tile &&
          tile.type === 'property' &&
          tile.owner === myPlayerId &&
          !tile.mortgaged &&
          tile.houses < room.turnBuild.maxHouses
      );
    }
    const landmarkLevel = getLandmarkLevel(rules.ruleset);
    return Boolean(
      !room.turnBuild.usedGoBuild &&
        activePlayer.position === 0 &&
        board.some(
          (t) =>
            t.type === 'property' &&
            t.owner === myPlayerId &&
            !t.mortgaged &&
            t.houses < landmarkLevel
        )
    );
  }, [room.gameState, room.turnBuild, rules.ruleset, isMyTurn, activePlayer, phase, board, myPlayerId]);

  useEffect(() => {
    if (!canOpenGetRichBuild || phase === 'rolling_animation' || room.gameState !== 'playing') {
      setIsManualBuildOpen(false);
    }
  }, [canOpenGetRichBuild, phase, room.gameState]);

  // Board Animation State
  const [isDiceRolling, setIsDiceRolling] = useState(false);
  const [visualPositions, setVisualPositions] = useState<Record<string, number>>({});
  const [movingSteps, setMovingSteps] = useState<Record<string, number>>({});
  const [isSettlingLanding, setIsSettlingLanding] = useState(false);
  const [jailAnimActive, setJailAnimActive] = useState(false);
  const [flyingCard, setFlyingCard] = useState<FlyingCardAnim | null>(null);
  const [cardAnimDoneKey, setCardAnimDoneKey] = useState<string | null>(null);
  const [flyingBills, setFlyingBills] = useState<FlyingBillParticle[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingTileText[]>([]);
  const [vfxEvents, setVfxEvents] = useState<ActiveVfxEvent[]>([]);
  const [tokenEffects, setTokenEffects] = useState<Record<string, ActiveTokenHeadEffect[]>>({});
  const [tileBursts, setTileBursts] = useState<ActiveTileBurst[]>([]);
  const [cameraShake, setCameraShake] = useState(false);
  const [isCameraManual, setIsCameraManual] = useState(false);
  const [introState, setIntroState] = useState<{
    active: boolean;
    curtainOpen: boolean;
    text: '3' | '2' | '1' | 'Roll!' | null;
  }>({ active: false, curtainOpen: true, text: null });

  const settleLandingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Zero-re-render camera refs
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const baseScaleRef = useRef(0.95);
  const camRef = useRef({ x: 0, y: 0, scale: 0.95, manual: false });
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    initX: number;
    initY: number;
  }>({ active: false, pointerId: -1, startX: 0, startY: 0, initX: 0, initY: 0 });
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{ dist: number; initScale: number } | null>(null);

  const hopTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const hopTargetsRef = useRef<Record<string, number>>({});
  const prevBoardRef = useRef(board);
  const prevPlayersRef = useRef(players);
  const prevTurnPlayerRef = useRef<string | null>(null);
  const prevMonopolyGroupsRef = useRef<Record<string, string | null> | null>(null);
  const lastCelebratedRollRef = useRef<string | null>(null);

  const applyCameraVars = useCallback(
    (x: number, y: number, scale: number, transition: string) => {
      camRef.current.x = x;
      camRef.current.y = y;
      camRef.current.scale = scale;
      const el = wrapperRef.current;
      if (!el) return;
      el.style.setProperty('--board-x', `${x}px`);
      el.style.setProperty('--board-y', `${y}px`);
      el.style.setProperty('--board-scale', String(scale));
      el.style.setProperty('--camera-transition', transition);
    },
    []
  );

  // Responsive viewport auto-fit via ResizeObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const minDim = Math.min(rect.width, rect.height);
      const fit = Math.max(0.55, Math.min(1.12, (minDim / 860) * 0.96));
      baseScaleRef.current = fit;
      if (!camRef.current.manual) {
        applyCameraVars(camRef.current.x, camRef.current.y, fit, '0.4s');
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [applyCameraVars]);

  // Intro curtain & countdown on round start
  useEffect(() => {
    if (room.gameState !== 'playing') return;
    const timers: Array<ReturnType<typeof setTimeout>> = [];
    setVisualPositions(
      Object.fromEntries(players.map((p) => [p.id, p.position]))
    );
    setIntroState({ active: true, curtainOpen: false, text: null });
    applyCameraVars(0, 340, 0.18, '0s');

    timers.push(
      setTimeout(() => {
        applyCameraVars(0, 0, baseScaleRef.current, '2.2s cubic-bezier(0.1, 0.85, 0.2, 1)');
        setIntroState({ active: true, curtainOpen: false, text: '3' });
        sfx.playCountdownBeep(false);
      }, 250)
    );
    timers.push(
      setTimeout(() => {
        setIntroState({ active: true, curtainOpen: false, text: '2' });
        sfx.playCountdownBeep(false);
      }, 850)
    );
    timers.push(
      setTimeout(() => {
        setIntroState({ active: true, curtainOpen: false, text: '1' });
        sfx.playCountdownBeep(false);
      }, 1450)
    );
    timers.push(
      setTimeout(() => {
        setIntroState({ active: true, curtainOpen: true, text: 'Roll!' });
        sfx.playCountdownBeep(true);
      }, 2050)
    );
    timers.push(
      setTimeout(() => {
        setIntroState({ active: false, curtainOpen: true, text: null });
      }, 2750)
    );

    return () => {
      timers.forEach(clearTimeout);
    };
    // Run only when a new round starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.roundNumber, room.gameState]);

  // Turn ping notification
  useEffect(() => {
    if (room.gameState === 'playing' && activePlayer) {
      if (activePlayer.id === myPlayerId && prevTurnPlayerRef.current !== myPlayerId) {
        sfx.playPing();
      }
      prevTurnPlayerRef.current = activePlayer.id;
    } else {
      prevTurnPlayerRef.current = null;
    }
  }, [activePlayer, myPlayerId, room.gameState]);

  // Sync player managing/trading status badge
  const lastStatusRef = useRef<'managing' | 'trading' | null>(null);
  useEffect(() => {
    if (room.gameState !== 'playing') return;
    const status = isBuildManagerOpen ? 'managing' : tradeDraft ? 'trading' : null;
    if (status !== lastStatusRef.current) {
      lastStatusRef.current = status;
      onAction('set-player-status', status);
    }
  }, [isBuildManagerOpen, tradeDraft, room.gameState, onAction]);

  // Floating text & VFX helpers
  const pushFloatingText = useCallback(
    (tileIndex: number, text: string, type: FloatingTileText['type']) => {
      const id = `${type}_${tileIndex}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setFloatingTexts((prev) => [...prev, { id, tileIndex, text, type }]);
      setTimeout(() => {
        setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
      }, 2200);
    },
    []
  );

  const pushVfxEvent = useCallback((event: ActiveVfxEvent, durationMs = 2500) => {
    setVfxEvents((prev) => [...prev.slice(-(MAX_VFX_EVENTS - 1)), event]);
    setTimeout(() => {
      setVfxEvents((prev) => prev.filter((item) => item.id !== event.id));
    }, durationMs);
  }, []);

  const pushTokenEffect = useCallback(
    (
      playerId: string,
      effect: Omit<ActiveTokenHeadEffect, 'id'>,
      durationMs = 2300
    ) => {
      const id = `th_${effect.kind}_${playerId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const full: ActiveTokenHeadEffect = { id, ...effect };
      setTokenEffects((prev) => ({
        ...prev,
        [playerId]: [...(prev[playerId] ?? []).slice(-2), full],
      }));
      setTimeout(() => {
        setTokenEffects((prev) => {
          const cur = prev[playerId];
          if (!cur) return prev;
          const next = cur.filter((item) => item.id !== id);
          if (next.length === 0) {
            const copy = { ...prev };
            delete copy[playerId];
            return copy;
          }
          return { ...prev, [playerId]: next };
        });
      }, durationMs);
    },
    []
  );

  const pushTileBurst = useCallback(
    (burst: Omit<ActiveTileBurst, 'id'>, durationMs = 2400) => {
      const id = `tb_${burst.kind}_${burst.tileIndex}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const full: ActiveTileBurst = { id, ...burst };
      setTileBursts((prev) => [...prev.slice(-(MAX_TILE_BURSTS - 1)), full]);
      setTimeout(() => {
        setTileBursts((prev) => prev.filter((item) => item.id !== id));
      }, durationMs + (burst.delayMs ?? 0));
    },
    []
  );

  // Sync baseline refs when a new round starts
  useEffect(() => {
    prevMonopolyGroupsRef.current = null;
    lastCelebratedRollRef.current = null;
  }, [room.roundNumber]);

  // Doubles Roll Celebration & Overhead Confetti
  useEffect(() => {
    if (room.gameState !== 'playing' || !rollId) {
      lastCelebratedRollRef.current = null;
      return;
    }
    if (dice[0] !== dice[1] || lastCelebratedRollRef.current === rollId || !activePlayer) {
      return;
    }
    const timer = setTimeout(() => {
      lastCelebratedRollRef.current = rollId;
      const pColor = getPlayerColor(players, activePlayer.id);
      sfx.playDoublesFanfare();
      pushTokenEffect(
        activePlayer.id,
        { kind: 'doubles', text: 'DOUBLES!', color: pColor },
        2400
      );
      pushVfxEvent(
        {
          id: `dbl_${rollId}`,
          kind: 'doubles',
          playerName: activePlayer.name,
          d1: dice[0],
          d2: dice[1],
          playerColor: pColor,
        },
        2600
      );
    }, 1150);

    return () => clearTimeout(timer);
  }, [rollId, dice, activePlayer, players, room.gameState, pushTokenEffect, pushVfxEvent]);

  // Token tile-by-tile hop coordinator
  const stepHop = useCallback(
    (pId: string, current: number, target: number, isBackward: boolean, isJail: boolean) => {
      if (isJail) {
        setVisualPositions((prev) => ({ ...prev, [pId]: 10 }));
        setJailAnimActive(true);
        sfx.playJail();
        setCameraShake(true);
        setTimeout(() => setCameraShake(false), 400);
        setTimeout(() => setJailAnimActive(false), 2200);
        setMovingSteps((prev) => {
          const next = { ...prev };
          delete next[pId];
          return next;
        });
        delete hopTimersRef.current[pId];
        delete hopTargetsRef.current[pId];
        return;
      }

      if (current === target) {
        sfx.playCard();
        const coords = getTileLocalCoords(target);
        if (!camRef.current.manual && !dragRef.current.active) {
          applyCameraVars(-coords.x * 1.15, -coords.y * 1.15, baseScaleRef.current * 1.2, '0.45s');
        }
        // Hold briefly so the final 200ms slide + camera zoom settle visibly BEFORE popups appear
        setIsSettlingLanding(true);
        if (settleLandingTimerRef.current) clearTimeout(settleLandingTimerRef.current);
        settleLandingTimerRef.current = setTimeout(() => {
          setIsSettlingLanding(false);
          settleLandingTimerRef.current = null;
        }, 360);

        setMovingSteps((prev) => {
          const next = { ...prev };
          delete next[pId];
          return next;
        });
        delete hopTimersRef.current[pId];
        delete hopTargetsRef.current[pId];
        return;
      }

      const stepsLeft = isBackward
        ? (current - target + 40) % 40
        : (target - current + 40) % 40;
      const nextPos = isBackward ? (current - 1 + 40) % 40 : (current + 1) % 40;

      setMovingSteps((prev) => ({ ...prev, [pId]: stepsLeft }));
      setVisualPositions((prev) => ({ ...prev, [pId]: nextPos }));
      if (nextPos === 0 && !isBackward) {
        pushFloatingText(0, 'Salary +$200!', 'salary');
        const pObj = players.find((pl) => pl.id === pId);
        if (pObj) {
          pushVfxEvent({
            id: `sal_${pId}_${Date.now()}`,
            kind: 'salary',
            playerName: pObj.name,
            amount: 200,
            playerColor: getPlayerColor(players, pId),
          });
          sfx.playSalaryBonus();
        }
      }
      sfx.playTick();

      hopTimersRef.current[pId] = setTimeout(() => {
        stepHop(pId, nextPos, target, isBackward, false);
      }, 220);
    },
    [applyCameraVars, players, pushFloatingText, pushVfxEvent]
  );

  // Trigger hops when player positions advance (after dice modal closes)
  useEffect(() => {
    if (room.gameState !== 'playing' || isDiceRolling) return;

    for (const p of players) {
      const vis = visualPositions[p.id];
      if (vis === undefined) {
        setVisualPositions((prev) => ({ ...prev, [p.id]: p.position }));
        continue;
      }

      if (hopTimersRef.current[p.id] && hopTargetsRef.current[p.id] !== p.position) {
        clearTimeout(hopTimersRef.current[p.id]);
        delete hopTimersRef.current[p.id];
      }

      if (vis !== p.position && !hopTimersRef.current[p.id]) {
        const isJailTeleport = p.inJail && p.position === 10;
        const isAirportFly =
          room.lastActionDetail?.type === 'airport' &&
          room.lastActionDetail.tileIndex === p.position &&
          p.id === activePlayer?.id;

        if (isAirportFly) {
          sfx.playAirportWhoosh();
          setVisualPositions((prev) => ({ ...prev, [p.id]: p.position }));
          pushFloatingText(p.position, 'Arrived!', 'airport');
          setIsSettlingLanding(true);
          if (settleLandingTimerRef.current) clearTimeout(settleLandingTimerRef.current);
          settleLandingTimerRef.current = setTimeout(() => {
            setIsSettlingLanding(false);
            settleLandingTimerRef.current = null;
          }, 480);
          continue;
        }

        const isBackward = (vis - p.position + 40) % 40 === 3;
        hopTargetsRef.current[p.id] = p.position;
        stepHop(p.id, vis, p.position, isBackward, isJailTeleport);
      }
    }
  }, [
    players,
    room.gameState,
    room.lastActionDetail,
    isDiceRolling,
    visualPositions,
    activePlayer?.id,
    stepHop,
    pushFloatingText,
  ]);

  // Clean up hop & settle timers on unmount
  useEffect(() => {
    return () => {
      Object.values(hopTimersRef.current).forEach(clearTimeout);
      if (settleLandingTimerRef.current) clearTimeout(settleLandingTimerRef.current);
    };
  }, []);

  const isAnyoneMoving = players.some(
    (p) => visualPositions[p.id] !== undefined && visualPositions[p.id] !== p.position
  );
  const isTokenMoving =
    isAnyoneMoving || Object.keys(movingSteps).length > 0 || isSettlingLanding;

  const currentCardKey =
    phase === 'card_drawn' && room.currentCard
      ? `${room.roundNumber}_${room.turnCount}_${room.rollId ?? 'x'}_${room.currentCard.id}`
      : null;
  const isCardFlightPending = Boolean(currentCardKey && cardAnimDoneKey !== currentCardKey);

  const isAnimating =
    isDiceRolling ||
    isTokenMoving ||
    jailAnimActive ||
    introState.active ||
    Boolean(flyingCard) ||
    isCardFlightPending;

  // Deadlock-proof watchdog: if a backgrounded tab drops a hop timer, snap visualPositions cleanly
  useEffect(() => {
    if (!isAnyoneMoving || isDiceRolling) return;
    const watchdog = setTimeout(() => {
      setVisualPositions((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const p of players) {
          if (next[p.id] !== p.position && !hopTimersRef.current[p.id]) {
            next[p.id] = p.position;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 3500);
    return () => clearTimeout(watchdog);
  }, [isAnyoneMoving, isDiceRolling, players]);

  // Dynamic camera focus based on game phase (when not in manual pan)
  useEffect(() => {
    if (introState.active || camRef.current.manual || dragRef.current.active) return;

    if (
      phase === 'roll' ||
      phase === 'rolling_animation' ||
      phase === 'airport_selection' ||
      phase === 'festival_selection' ||
      tradePickMode ||
      viewingIncomingBoard
    ) {
      applyCameraVars(0, 0, baseScaleRef.current, '0.9s');
    } else if (activePlayer) {
      const pos = visualPositions[activePlayer.id] ?? activePlayer.position;
      const coords = getTileLocalCoords(pos);
      applyCameraVars(-coords.x * 1.15, -coords.y * 1.15, baseScaleRef.current * 1.18, '0.8s');
    }
  }, [
    phase,
    activePlayer,
    visualPositions,
    introState.active,
    tradePickMode,
    viewingIncomingBoard,
    applyCameraVars,
  ]);

  // Card flying animation from deck — strictly waits until token has landed & settled!
  const activePlayerPosition = activePlayer ? activePlayer.position : 0;
  useEffect(() => {
    if (!currentCardKey || !room.cardType) {
      setFlyingCard(null);
      return;
    }
    if (cardAnimDoneKey === currentCardKey) return;
    if (isDiceRolling || isTokenMoving || jailAnimActive || introState.active) return;

    const cardTypeNow = room.cardType;
    const isChance = cardTypeNow === 'chance';
    const startX = isChance ? 110 : -110;
    const startY = isChance ? -120 : 120;
    const startRot = isChance ? -45 : 135;
    const end = getTileLocalCoords(activePlayerPosition);

    setFlyingCard({
      x: startX,
      y: startY,
      z: 6,
      rot: startRot,
      scale: 0.8,
      type: cardTypeNow,
    });
    sfx.playDraw();

    const t1 = setTimeout(() => {
      setFlyingCard({
        x: end.x,
        y: end.y,
        z: 52,
        rot: startRot + 360,
        scale: 1.18,
        type: cardTypeNow,
      });
    }, 45);

    const t2 = setTimeout(() => {
      setFlyingCard(null);
      setCardAnimDoneKey(currentCardKey);
    }, 650);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [
    currentCardKey,
    cardAnimDoneKey,
    room.cardType,
    isDiceRolling,
    isTokenMoving,
    jailAnimActive,
    introState.active,
    activePlayerPosition,
  ]);

  // Capped flying bills & floating action text diff watcher
  const spawnFlyingBills = useCallback(
    (fromIdx: number, toIdx: number, fromBank: boolean, toBank: boolean, amount: number) => {
      const startBase = fromBank ? { x: 319, y: 310, z: 75 } : getPlayerStackCoords(fromIdx);
      const endBase = toBank ? { x: 319, y: 310, z: 75 } : getPlayerStackCoords(toIdx);

      let rem = Math.abs(amount);
      const vals: number[] = [];
      for (const denom of [500, 100, 50, 10]) {
        const c = Math.floor(rem / denom);
        rem %= denom;
        for (let i = 0; i < c && vals.length < MAX_FLYING_BILLS; i++) {
          vals.push(denom);
        }
      }
      if (vals.length === 0) vals.push(10);

      const batch: FlyingBillParticle[] = vals.map((val, i) => ({
        id: `bill_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
        val,
        startX: startBase.x + (Math.random() - 0.5) * 44,
        startY: startBase.y + (Math.random() - 0.5) * 28,
        startZ: startBase.z + i * 2,
        endX: endBase.x + (Math.random() - 0.5) * 44,
        endY: endBase.y + (Math.random() - 0.5) * 28,
        endZ: endBase.z + i * 2,
        rotStart: Math.random() * 360,
        rotEnd: (Math.random() - 0.5) * 45,
        delay: i * 55,
      }));

      setFlyingBills((prev) => [...prev, ...batch]);
      setTimeout(() => {
        const ids = new Set(batch.map((b) => b.id));
        setFlyingBills((prev) => prev.filter((b) => !ids.has(b.id)));
      }, 1450 + batch.length * 55);
    },
    []
  );

  useEffect(() => {
    if (room.gameState !== 'playing' || isAnyoneMoving) return;

    const prevBoard = prevBoardRef.current;
    const prevPlayers = prevPlayersRef.current;
    const mkId = (prefix: string) =>
      `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    let triggeredTakeover = false;

    if (prevBoard.length === board.length) {
      for (let i = 0; i < board.length; i++) {
        const tile = board[i];
        const prev = prevBoard[i];
        if (!prev) continue;
        const owner = tile.owner ? players.find((p) => p.id === tile.owner) : null;
        const ownerColor = getPlayerColor(players, tile.owner);

        if (tile.owner && !prev.owner) {
          pushFloatingText(tile.index, 'Bought!', 'bought');
        } else if (tile.owner && prev.owner && tile.owner !== prev.owner) {
          const isForce =
            room.lastActionDetail?.type === 'force-acquire' &&
            room.lastActionDetail.tileIndex === tile.index;
          if (isForce) {
            triggeredTakeover = true;
            const prevOwner = players.find((p) => p.id === prev.owner);
            const prevMoneyObj = prevPlayers.find((p) => p.id === prev.owner);
            const curMoneyObj = players.find((p) => p.id === prev.owner);
            const paidAmt =
              prevMoneyObj && curMoneyObj
                ? Math.max(0, curMoneyObj.money - prevMoneyObj.money)
                : 0;
            pushFloatingText(tile.index, 'Acquired!', 'acquired');
            sfx.playTakeoverStrike();
            pushVfxEvent({
              id: mkId('takeover'),
              kind: 'takeover',
              cityName: tile.name,
              fromName: prevOwner?.name ?? 'Opponent',
              toName: owner?.name ?? 'Player',
              amount: paidAmt,
              playerColor: ownerColor,
            });
          } else {
            pushFloatingText(tile.index, 'Traded!', 'traded');
          }
        }

        if (tile.houses > prev.houses) {
          if (isLandmarkTier(tile.houses, rules.ruleset)) {
            pushFloatingText(tile.index, 'Landmark!', 'landmark');
            sfx.playLandmarkBuilt();
            sfx.playFireworkBurst();
            setCameraShake(true);
            setTimeout(() => setCameraShake(false), 380);
            if (owner) {
              pushTokenEffect(
                owner.id,
                { kind: 'landmark', text: 'LANDMARK! ×2', color: '#fbbf24' },
                2500
              );
            }
            pushTileBurst(
              { tileIndex: tile.index, kind: 'landmark', color: '#fbbf24' },
              2700
            );
            pushVfxEvent({
              id: mkId('landmark'),
              kind: 'landmark',
              cityName: tile.name,
              landmarkName: getLandmarkName(tile.index),
              tileIndex: tile.index,
              playerName: owner?.name ?? 'Tycoon',
              playerColor: ownerColor,
            });
          } else {
            const builtLabel =
              rules.ruleset === 'Get Rich'
                ? tile.houses === 3
                  ? 'Hotel!'
                  : tile.houses === 2
                  ? 'Building!'
                  : 'Villa!'
                : 'Built!';
            pushFloatingText(tile.index, builtLabel, 'built');
            sfx.playUpgrade();
          }
        } else if (tile.houses < prev.houses) {
          pushFloatingText(tile.index, 'Sold!', 'sold');
        }

        if (tile.mortgaged && !prev.mortgaged) {
          pushFloatingText(tile.index, 'Mortgaged!', 'mortgaged');
        }

        if (tile.festivalTurns > 0 && prev.festivalTurns === 0) {
          pushFloatingText(tile.index, 'Festival!', 'festival');
          sfx.playFestivalFanfare();
          sfx.playFireworkBurst();
          if (owner) {
            pushTokenEffect(
              owner.id,
              { kind: 'festival', text: 'FESTIVAL! ×2', color: '#f59e0b' },
              2400
            );
          }
          pushTileBurst(
            { tileIndex: tile.index, kind: 'festival', color: '#f59e0b' },
            2500
          );
          pushVfxEvent({
            id: mkId('festival'),
            kind: 'festival',
            cityName: tile.name,
            playerName: owner?.name ?? 'Tycoon',
            playerColor: ownerColor,
          });
        }
      }

      // Color Monopoly completion surge across every tile in the set
      const currentMonopolies: Record<string, string | null> = {};
      for (const color of PROPERTY_COLORS) {
        const list = board.filter((t) => t.type === 'property' && t.color === color);
        const first = list[0]?.owner ?? null;
        currentMonopolies[color] =
          first && list.length > 0 && list.every((t) => t.owner === first) ? first : null;
      }

      const prevMonopolies = prevMonopolyGroupsRef.current;
      if (prevMonopolies) {
        for (const color of PROPERTY_COLORS) {
          const newOwnerId = currentMonopolies[color];
          if (newOwnerId && newOwnerId !== prevMonopolies[color]) {
            const monoOwner = players.find((p) => p.id === newOwnerId);
            const monoPlayerColor = getPlayerColor(players, newOwnerId);
            const meta = PROPERTY_COLOR_META[color];
            const groupTiles = board.filter((t) => t.type === 'property' && t.color === color);

            sfx.playMonopolyFanfare();
            sfx.playFireworkBurst();
            if (monoOwner) {
              pushTokenEffect(
                monoOwner.id,
                { kind: 'monopoly', text: `${meta.label.toUpperCase()} ×2!`, color: meta.hex },
                2500
              );
              pushVfxEvent(
                {
                  id: mkId(`mono_${color}`),
                  kind: 'color-monopoly',
                  playerName: monoOwner.name,
                  colorLabel: meta.label,
                  colorHex: meta.hex,
                  playerColor: monoPlayerColor,
                },
                2600
              );
            }
            groupTiles.forEach((gt, gIdx) => {
              pushFloatingText(gt.index, 'Monopoly ×2!', 'monopoly');
              pushTileBurst(
                {
                  tileIndex: gt.index,
                  kind: 'monopoly',
                  color: meta.hex,
                  delayMs: gIdx * 95,
                },
                2500
              );
            });
          }
        }
      }
      prevMonopolyGroupsRef.current = currentMonopolies;
    }

    if (prevPlayers.length === players.length) {
      const senders: Array<{ id: string; name: string; idx: number; amount: number; color: string }> = [];
      const receivers: Array<{ id: string; name: string; idx: number; amount: number; color: string }> = [];

      players.forEach((p, idx) => {
        const prev = prevPlayers.find((pp) => pp.id === p.id);
        if (!prev) return;
        const pColor = getPlayerColor(players, p.id);

        // Special card gain flying to HUD
        if (p.angelCards > prev.angelCards) {
          pushFloatingText(p.position, '+Angel', 'card_gain');
          sfx.playDraw();
          pushVfxEvent({
            id: mkId('card_angel'),
            kind: 'card-gain',
            cardType: 'angel',
            playerName: p.name,
            targetCornerIndex: idx % 4,
            playerColor: pColor,
          });
        }
        if (p.oddEvenCards > prev.oddEvenCards) {
          pushFloatingText(p.position, '+Odd/Even', 'card_gain');
          sfx.playDraw();
          pushVfxEvent({
            id: mkId('card_oe'),
            kind: 'card-gain',
            cardType: 'odd_even',
            playerName: p.name,
            targetCornerIndex: idx % 4,
            playerColor: pColor,
          });
        }
        if (p.getOutOfJailCards > prev.getOutOfJailCards) {
          pushFloatingText(p.position, '+Jail Free', 'card_gain');
          sfx.playDraw();
          pushVfxEvent({
            id: mkId('card_jf'),
            kind: 'card-gain',
            cardType: 'jail_free',
            playerName: p.name,
            targetCornerIndex: idx % 4,
            playerColor: pColor,
          });
        }

        // Angel Card activation burst
        if (p.angelCards < prev.angelCards) {
          const mode = room.lastActionDetail?.type === 'angel-defense' ? 'defense' : 'rent';
          const tileName =
            room.lastActionDetail?.tileIndex !== undefined
              ? board[room.lastActionDetail.tileIndex]?.name
              : undefined;
          pushFloatingText(p.position, 'Angel Shield!', 'angel');
          sfx.playAngelShield();
          pushVfxEvent({
            id: mkId('angel_shield'),
            kind: 'angel-shield',
            mode,
            playerName: p.name,
            tileName,
          });
        }

        if (prev.money !== p.money) {
          const diff = p.money - prev.money;
          if (diff < 0) senders.push({ id: p.id, name: p.name, idx, amount: -diff, color: pColor });
          else receivers.push({ id: p.id, name: p.name, idx, amount: diff, color: pColor });
        }
      });

      if (senders.length > 0 && receivers.length > 0) {
        const amt = Math.max(senders[0].amount, receivers[0].amount);
        spawnFlyingBills(senders[0].idx, receivers[0].idx, false, false, amt);
        if (amt >= 250) sfx.playHeavyRentHit();
        else sfx.playMoney();
        if (!triggeredTakeover) {
          const landedPos = activePlayer?.position ?? 0;
          const landedRentTile = board[landedPos];
          const rentMult = landedRentTile
            ? getGetRichRentMultiplier(landedRentTile, board, rules.ruleset).total
            : 1;
          pushFloatingText(landedPos, `-$${amt}`, 'rent');
          pushTokenEffect(
            senders[0].id,
            { kind: 'rent-paid', text: `-$${amt.toLocaleString()}`, color: '#ef4444' },
            2100
          );
          pushTokenEffect(
            receivers[0].id,
            { kind: 'rent-received', text: `+$${amt.toLocaleString()}`, color: '#10b981' },
            2300
          );
          pushTileBurst(
            {
              tileIndex: landedPos,
              kind: 'rent',
              color: receivers[0].color,
              multiplier: rentMult,
            },
            2100
          );
          pushVfxEvent({
            id: mkId('cash_p2p'),
            kind: 'cash-flow',
            fromName: senders[0].name,
            toName: receivers[0].name,
            amount: amt,
            isRent: true,
            multiplier: rentMult,
            fromColor: senders[0].color,
            toColor: receivers[0].color,
          });
        }
      } else if (senders.length > 0) {
        const amt = senders[0].amount;
        spawnFlyingBills(senders[0].idx, senders[0].idx, false, true, amt);
        sfx.playMoney();
        pushVfxEvent({
          id: mkId('cash_bank'),
          kind: 'cash-flow',
          fromName: senders[0].name,
          toName: 'Bank',
          amount: amt,
          fromColor: senders[0].color,
        });
      } else if (receivers.length > 0) {
        const amt = receivers[0].amount;
        spawnFlyingBills(receivers[0].idx, receivers[0].idx, true, false, amt);
        sfx.playMoney();
        pushVfxEvent({
          id: mkId('cash_recv'),
          kind: 'cash-flow',
          fromName: 'Bank',
          toName: receivers[0].name,
          amount: amt,
          toColor: receivers[0].color,
        });
      }
    }

    prevBoardRef.current = board;
    prevPlayersRef.current = players;
  }, [
    board,
    players,
    rules.ruleset,
    activePlayer?.position,
    room.gameState,
    room.lastActionDetail,
    isAnyoneMoving,
    pushFloatingText,
    pushVfxEvent,
    pushTokenEffect,
    pushTileBurst,
    spawnFlyingBills,
  ]);

  // Zero-re-render pointer drag & pinch zoom handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('.corner-card') ||
      target.closest('.monopoly-unified-hud-bottom') ||
      target.closest('.modal-backdrop') ||
      target.closest('.drawn-card-popup') ||
      target.closest('.floating-selector-banner') ||
      target.closest('.chat-drawer-panel')
    ) {
      return;
    }

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      dragRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        initX: camRef.current.x,
        initY: camRef.current.y,
      };
      pinchRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = [...pointersRef.current.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchRef.current = { dist, initScale: camRef.current.scale };
      dragRef.current.active = false;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchRef.current) {
      const pts = [...pointersRef.current.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const ratio = dist / Math.max(1, pinchRef.current.dist);
      const nextScale = Math.min(2.4, Math.max(0.45, pinchRef.current.initScale * ratio));
      camRef.current.manual = true;
      setIsCameraManual(true);
      applyCameraVars(camRef.current.x, camRef.current.y, nextScale, '0s');
      return;
    }

    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      if (!camRef.current.manual) {
        camRef.current.manual = true;
        setIsCameraManual(true);
      }
    }

    const angle = (-45 * Math.PI) / 180;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const adjDy = dy / 0.743;
    const localDx = (dx * cosA - adjDy * sinA) / camRef.current.scale;
    const localDy = (dx * sinA + adjDy * cosA) / camRef.current.scale;

    let nx = dragRef.current.initX + localDx;
    let ny = dragRef.current.initY + localDy;
    const dist = Math.hypot(nx, ny);
    const maxDist = 420;
    if (dist > maxDist) {
      const clamped = maxDist + Math.log(dist - maxDist + 1) * 24;
      nx = (nx / dist) * clamped;
      ny = (ny / dist) * clamped;
    }
    applyCameraVars(nx, ny, camRef.current.scale, '0s');
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (dragRef.current.pointerId === e.pointerId) {
      dragRef.current.active = false;
      const dist = Math.hypot(camRef.current.x, camRef.current.y);
      if (dist > 420) {
        applyCameraVars(
          (camRef.current.x / dist) * 420,
          (camRef.current.y / dist) * 420,
          camRef.current.scale,
          '0.35s'
        );
      }
    }
    if (pointersRef.current.size < 2) {
      pinchRef.current = null;
    }
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.closest('.modal-backdrop') ||
        target.closest('.chat-drawer-panel')
      ) {
        return;
      }
      e.preventDefault();
      const dir = e.deltaY < 0 ? 1 : -1;
      const nextScale = Math.min(2.4, Math.max(0.45, camRef.current.scale + dir * 0.06));
      camRef.current.manual = true;
      setIsCameraManual(true);
      applyCameraVars(camRef.current.x, camRef.current.y, nextScale, '0.1s');
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [applyCameraVars]);

  // Monopoly color groups memo & rent multipliers
  const monopolyGroups = useMemo(() => {
    const groups: Record<string, string | null> = {};
    for (const color of PROPERTY_COLORS) {
      const list = board.filter((t) => t.type === 'property' && t.color === color);
      const first = list[0]?.owner ?? null;
      groups[color] = first && list.every((t) => t.owner === first) ? first : null;
    }
    return groups;
  }, [board]);

  const rentMultipliers = useMemo(
    () => board.map((tile) => getGetRichRentMultiplier(tile, board, rules.ruleset).total),
    [board, rules.ruleset]
  );

  // Tile pointers map
  const pointersByTile = useMemo(() => {
    const map: Record<number, TilePointerMarker[]> = {};
    for (const p of players) {
      if (p.bankrupt) continue;
      const pos = visualPositions[p.id] ?? p.position;
      if (!map[pos]) map[pos] = [];
      map[pos].push({ playerId: p.id, color: getPlayerColor(players, p.id) });
    }
    return map;
  }, [players, visualPositions]);

  // Floating texts by tile
  const textsByTile = useMemo(() => {
    const map: Record<number, FloatingTileText[]> = {};
    for (const ft of floatingTexts) {
      if (!map[ft.tileIndex]) map[ft.tileIndex] = [];
      map[ft.tileIndex].push(ft);
    }
    return map;
  }, [floatingTexts]);

  const handleTileClick = useCallback(
    (idx: number) => {
      const tile = board[idx];
      if (!tile) return;

      if (tradePickMode && tradeDraft) {
        const tradable = isTileTradable(tile, board, rules.ruleset);
        if (!tradable) return;
        if (tradePickMode === 'me' && tile.owner === myPlayerId) {
          setTradeDraft((d) =>
            d
              ? {
                  ...d,
                  offeredProperties: d.offeredProperties.includes(idx)
                    ? d.offeredProperties.filter((x) => x !== idx)
                    : [...d.offeredProperties, idx],
                }
              : d
          );
          sfx.playTick();
        } else if (tradePickMode === 'them' && tile.owner === tradeDraft.targetId) {
          setTradeDraft((d) =>
            d
              ? {
                  ...d,
                  demandedProperties: d.demandedProperties.includes(idx)
                    ? d.demandedProperties.filter((x) => x !== idx)
                    : [...d.demandedProperties, idx],
                }
              : d
          );
          sfx.playTick();
        }
        return;
      }

      if (viewingIncomingBoard) return;

      if (!isAnimating && phase === 'airport_selection' && isMyTurn && activePlayer) {
        if (idx !== AIRPORT_TILE_INDEX && idx !== activePlayer.position) {
          onAction('airport-fly', { targetIndex: idx });
          sfx.playTick();
        }
        return;
      }

      if (!isAnimating && phase === 'festival_selection' && isMyTurn) {
        const valid =
          (tile.type === 'property' || tile.type === 'railroad' || tile.type === 'utility') &&
          tile.owner === myPlayerId &&
          !tile.mortgaged;
        if (valid) {
          onAction('festival-select', idx);
          sfx.playTick();
        }
        return;
      }

      if (tile.type === 'property' || tile.type === 'railroad' || tile.type === 'utility') {
        setSelectedDeedIndex(idx);
        sfx.playDraw();
      }
    },
    [
      board,
      tradePickMode,
      tradeDraft,
      rules.ruleset,
      myPlayerId,
      viewingIncomingBoard,
      isAnimating,
      phase,
      isMyTurn,
      activePlayer,
      onAction,
    ]
  );

  const openTradeWith = useCallback((targetId: string, initialDemandTile?: number) => {
    setSelectedDeedIndex(null);
    setDetailedPlayerId(null);
    setTradeDraft({
      targetId,
      offeredProperties: [],
      offeredMoney: 0,
      offeredJailCards: 0,
      demandedProperties: initialDemandTile !== undefined ? [initialDemandTile] : [],
      demandedMoney: 0,
      demandedJailCards: 0,
    });
  }, []);

  const handleCounterOffer = useCallback(() => {
    const t = room.activeTrade;
    if (!t) return;
    onAction('trade-counter');
    setTradeDraft({
      targetId: t.senderId,
      offeredProperties: [...t.receiverProperties],
      offeredMoney: t.receiverMoney,
      offeredJailCards: t.receiverJailCards,
      demandedProperties: [...t.senderProperties],
      demandedMoney: t.senderMoney,
      demandedJailCards: t.senderJailCards,
    });
  }, [room.activeTrade, onAction]);

  const handleSendTrade = useCallback(() => {
    if (!tradeDraft) return;
    onAction('trade-propose', {
      receiverId: tradeDraft.targetId,
      senderProperties: tradeDraft.offeredProperties,
      senderMoney: tradeDraft.offeredMoney,
      senderJailCards: tradeDraft.offeredJailCards,
      receiverProperties: tradeDraft.demandedProperties,
      receiverMoney: tradeDraft.demandedMoney,
      receiverJailCards: tradeDraft.demandedJailCards,
    });
    setTradeDraft(null);
    setTradePickMode(null);
  }, [tradeDraft, onAction]);

  const getHighlightForTile = (idx: number): TileHighlightState => {
    const tile = board[idx];
    if (tradePickMode && tradeDraft) {
      const tradable = isTileTradable(tile, board, rules.ruleset);
      if (tradePickMode === 'me') {
        if (tile.owner === myPlayerId && tradable) {
          const sel = tradeDraft.offeredProperties.includes(idx);
          return {
            mode: sel ? 'selected' : 'selectable',
            badge: sel ? 'check' : 'plus',
            accentColor: '#10b981',
          };
        }
        return { mode: 'dimmed' };
      }
      if (tile.owner === tradeDraft.targetId && tradable) {
        const sel = tradeDraft.demandedProperties.includes(idx);
        return {
          mode: sel ? 'selected' : 'selectable',
          badge: sel ? 'check' : 'plus',
          accentColor: '#3b82f6',
        };
      }
      return { mode: 'dimmed' };
    }

    if (viewingIncomingBoard && room.activeTrade) {
      if (room.activeTrade.senderProperties.includes(idx)) {
        return { mode: 'trade-get', badge: 'GET', accentColor: '#10b981' };
      }
      if (room.activeTrade.receiverProperties.includes(idx)) {
        return { mode: 'trade-give', badge: 'GIVE', accentColor: '#ef4444' };
      }
      return { mode: 'dimmed' };
    }

    if (!isAnimating && phase === 'airport_selection' && isMyTurn && activePlayer) {
      if (idx !== AIRPORT_TILE_INDEX && idx !== activePlayer.position) {
        return { mode: 'selectable', badge: 'plane', accentColor: '#0284c7' };
      }
      return { mode: 'dimmed' };
    }

    if (!isAnimating && phase === 'festival_selection' && isMyTurn) {
      const own =
        (tile.type === 'property' || tile.type === 'railroad' || tile.type === 'utility') &&
        tile.owner === myPlayerId &&
        !tile.mortgaged;
      return own
        ? { mode: 'selectable', badge: 'festival', accentColor: '#f59e0b' }
        : { mode: 'dimmed' };
    }

    return { mode: 'none' };
  };

  const activeLandedIdx = activePlayer
    ? visualPositions[activePlayer.id] ?? activePlayer.position
    : -1;

  return (
    <div
      ref={containerRef}
      className="monopoly-table-container"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Intro Curtain */}
      {introState.active && (
        <div className="monopoly-intro-overlay">
          <div className={`monopoly-intro-curtain-left ${introState.curtainOpen ? 'open' : ''}`} />
          <div className={`monopoly-intro-curtain-right ${introState.curtainOpen ? 'open' : ''}`} />
          {introState.text && (
            <div
              className={`monopoly-intro-countdown-text ${
                introState.text === 'Roll!' ? 'roll-text' : ''
              }`}
            >
              {introState.text}
            </div>
          )}
        </div>
      )}

      {/* World-Tour Resort Diorama Backdrop */}
      <WorldTourBackdrop variant="game" />

      {/* Isometric 3D Camera Rig */}
      <div ref={wrapperRef} className="monopoly-board-wrapper">
        <div className={`monopoly-board-tilt ${cameraShake ? 'camera-shake' : ''}`}>
          <TableMoneyStacks players={players} />
          <FlyingBillsLayer bills={flyingBills} />

          <div className="monopoly-board-grid">
            {board.map((tile) => {
              const monoOwner =
                tile.type === 'property' && tile.color ? monopolyGroups[tile.color] : null;
              return (
                <BoardTile
                  key={tile.index}
                  tile={tile}
                  ruleset={rules.ruleset}
                  ownerColor={getPlayerColor(players, tile.owner)}
                  ownerTint={getPlayerColorTint(players, tile.owner)}
                  monopolyGlowColor={monoOwner ? getPlayerColor(players, monoOwner) : null}
                  rentMultiplier={rentMultipliers[tile.index] ?? 1}
                  isHighlightedActive={activeLandedIdx === tile.index}
                  highlight={getHighlightForTile(tile.index)}
                  pointers={pointersByTile[tile.index] ?? []}
                  floatingTexts={textsByTile[tile.index] ?? []}
                  showJailBars={tile.index === 10 && jailAnimActive}
                  onTileClick={handleTileClick}
                />
              );
            })}

            <BoardCenterDecor
              ruleset={rules.ruleset}
              turnCount={room.turnCount}
              turnLimit={rules.turnLimit}
              isDimmed={Boolean(tradePickMode || viewingIncomingBoard)}
              flyingCard={flyingCard}
            />

            <BoardCenterDice
              rollId={rollId}
              die1={dice[0]}
              die2={dice[1]}
              activePlayerColor={getPlayerColor(players, activePlayer?.id ?? null)}
              activePlayerName={activePlayer?.name ?? 'Player'}
              onAnimationChange={setIsDiceRolling}
            />

            <BoardEffectsLayer
              board={board}
              bursts={tileBursts}
              hidden={Boolean(tradePickMode || viewingIncomingBoard)}
            />

            <PlayerTokensLayer
              players={players}
              visualPositions={visualPositions}
              movingSteps={movingSteps}
              activePlayerId={room.gameState === 'playing' ? activePlayer?.id ?? null : null}
              hidden={Boolean(tradePickMode || viewingIncomingBoard)}
              tokenEffects={tokenEffects}
            />
          </div>
        </div>
      </div>

      {/* Top Header Bar */}
      <div className="monopoly-top-middle-header">
        <span
          className="header-mode-pill"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, userSelect: 'none' }}
          onClick={() => {
            if (!isHost || !onTriggerHiddenDev) return;
            const now = Date.now();
            if (now > hiddenDevClickRef.current.resetAt) {
              hiddenDevClickRef.current = { count: 1, resetAt: now + 2200 };
            } else {
              hiddenDevClickRef.current.count += 1;
              if (hiddenDevClickRef.current.count >= 7) {
                hiddenDevClickRef.current = { count: 0, resetAt: 0 };
                onTriggerHiddenDev();
              }
            }
          }}
        >
          {connectionMode === 'p2p-webrtc' ? (
            <>
              <ZapIcon size={13} color="#34d399" />
              <span>P2P · {room.code}</span>
            </>
          ) : connectionMode === 'ws-relay' ? (
            <>
              <CloudIcon size={13} color="#38bdf8" />
              <span>Relay · {room.code}</span>
            </>
          ) : (
            <>
              <BotIcon size={13} color="#fbbf24" />
              <span>Solo</span>
            </>
          )}
        </span>
        <button
          type="button"
          className="top-header-btn"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
          onClick={onToggleChat}
        >
          <ChatIcon size={14} />
          <span>Chat{unreadChat > 0 ? ` (${unreadChat})` : ''}</span>
        </button>
        <button
          type="button"
          className="top-header-btn"
          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={onToggleMute}
          title="Toggle SFX"
          aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
        >
          {isMuted ? <VolumeOffIcon size={15} /> : <VolumeOnIcon size={15} />}
        </button>
        <button type="button" className="top-header-btn-leave" onClick={onLeaveRoom}>
          Leave
        </button>
      </div>

      {rules.ruleset === 'Get Rich' && room.gameState === 'playing' && (
        <GetRichVictoryTracker players={players} board={board} />
      )}

      {/* Corner Player Cards */}
      <CornerPlayerCards
        players={players}
        turnIndex={turnIndex}
        myPlayerId={myPlayerId}
        ruleset={rules.ruleset}
        isFrozen={isAnyoneMoving}
        onSelectPlayer={(id) => {
          setDetailedPlayerId(id);
          sfx.playDraw();
        }}
      />

      {/* Bottom Turn & Property HUD */}
      {room.gameState === 'playing' && (
        <BottomActionHUD
          myPlayerId={myPlayerId}
          activePlayer={activePlayer}
          phase={phase}
          ruleset={rules.ruleset}
          isAnimating={isAnimating}
          isDiceRolling={isDiceRolling}
          canBuild={canOpenGetRichBuild}
          onAction={onAction}
          onOpenBuild={() => {
            setIsBuildManagerOpen(false);
            setSelectedDeedIndex(null);
            setIsManualBuildOpen(true);
            sfx.playDraw();
          }}
          onOpenManage={() => {
            setIsManualBuildOpen(false);
            setIsBuildManagerOpen(true);
            sfx.playDraw();
          }}
        />
      )}

      {/* Reset Camera Floating Button */}
      {isCameraManual && (
        <button
          type="button"
          className="reset-camera-btn"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          onClick={() => {
            camRef.current.manual = false;
            setIsCameraManual(false);
            applyCameraVars(0, 0, baseScaleRef.current, '0.7s');
          }}
        >
          <CameraIcon size={14} />
          <span>Recenter</span>
        </button>
      )}

      {/* Trade Board Picker Banner */}
      {tradePickMode && tradeDraft && (
        <div className="floating-selector-banner gold">
          <div
            className="fsb-title"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <MapPinIcon size={15} />
            <span>Select ({tradePickMode === 'me' ? 'Offer' : 'Request'})</span>
          </div>
          <div className="fsb-desc">
            Click highlighted properties on the board to toggle.
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setTradePickMode(null)}
          >
            Done
          </button>
        </div>
      )}

      {viewingIncomingBoard && room.activeTrade && (
        <div className="floating-selector-banner gold">
          <div
            className="fsb-title"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <EyeIcon size={15} />
            <span>Trade Preview</span>
          </div>
          <div className="fsb-desc">
            Green = Receive · Red = Give
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setViewingIncomingBoard(false)}
          >
            Back
          </button>
        </div>
      )}

      {/* Non-blocking VFX Celebration Overlay */}
      <GameVfxOverlay events={vfxEvents} />

      {/* Casino 3D Coin Modal */}
      <CasinoCoinModal
        casinoState={room.casinoState}
        players={players}
        myPlayerId={myPlayerId}
        isAnimatingBoard={isAnimating}
        onAction={onAction}
      />

      {/* Phase Decision Popups & Game Over Podium */}
      <PhaseDecisionModals
        gameState={room.gameState}
        phase={phase}
        ruleset={rules.ruleset}
        myPlayerId={myPlayerId}
        isHost={isHost}
        isAnimating={isAnimating}
        players={players}
        activePlayer={activePlayer}
        board={board}
        currentCard={room.currentCard}
        cardType={room.cardType}
        activeDebt={room.activeDebt}
        pendingRent={room.pendingRent}
        pendingForceAcquire={room.pendingForceAcquire}
        landedBuildMaxHouses={room.landedBuildMaxHouses}
        turnBuild={room.turnBuild ?? null}
        isManualBuildOpen={isManualBuildOpen}
        onCloseManualBuild={() => setIsManualBuildOpen(false)}
        winReason={room.winReason}
        onAction={onAction}
        onOpenBuildManager={() => {
          setIsManualBuildOpen(false);
          setIsBuildManagerOpen(true);
          sfx.playDraw();
        }}
        onRestartGame={onRestartGame}
        onReturnToLobby={onReturnToLobby}
        onLeaveRoom={onLeaveRoom}
      />

      {/* Auction Modal */}
      {!isAnimating && phase === 'auction' && (
        <AuctionModal
          auctionState={room.auctionState}
          board={board}
          players={players}
          myPlayerId={myPlayerId}
          onAction={onAction}
        />
      )}

      {/* Title Deed Modal */}
      <DeedModal
        tile={selectedDeedIndex !== null ? board[selectedDeedIndex] ?? null : null}
        board={board}
        players={players}
        dice={dice}
        myPlayerId={myPlayerId}
        isMyTurn={isMyTurn}
        ruleset={rules.ruleset}
        canBuildNow={Boolean(
          canOpenGetRichBuild &&
            selectedDeedIndex !== null &&
            ((room.turnBuild?.kind === 'landed' &&
              room.turnBuild.tileIndex === selectedDeedIndex) ||
              room.turnBuild?.kind === 'go')
        )}
        onOpenBuild={() => {
          setSelectedDeedIndex(null);
          setIsManualBuildOpen(true);
          sfx.playDraw();
        }}
        onClose={() => setSelectedDeedIndex(null)}
        onProposeTrade={(ownerId, idx) => openTradeWith(ownerId, idx)}
      />

      {/* Property & Build Manager Modal */}
      <BuildManagerModal
        isOpen={isBuildManagerOpen}
        board={board}
        me={me}
        isMyTurn={isMyTurn}
        ruleset={rules.ruleset}
        turnBuild={isMyTurn ? room.turnBuild ?? null : null}
        onOpenGetRichBuild={() => {
          setIsBuildManagerOpen(false);
          setIsManualBuildOpen(true);
          sfx.playDraw();
        }}
        onAction={onAction}
        onClose={() => setIsBuildManagerOpen(false)}
      />

      {/* Player Detail Modal */}
      <PlayerDetailModal
        player={detailedPlayerId ? players.find((p) => p.id === detailedPlayerId) ?? null : null}
        players={players}
        board={board}
        dice={dice}
        myPlayerId={myPlayerId}
        activePlayerId={activePlayer?.id ?? null}
        phase={phase}
        ruleset={rules.ruleset}
        onClose={() => setDetailedPlayerId(null)}
        onStartTrade={(targetId, initialTileIndex) => openTradeWith(targetId, initialTileIndex)}
      />

      {/* Trade Editor Modal */}
      {tradeDraft && !tradePickMode && me && (() => {
        const target = players.find((p) => p.id === tradeDraft.targetId);
        if (!target) return null;
        return (
          <TradeEditorModal
            draft={tradeDraft}
            onUpdateDraft={(updater) =>
              setTradeDraft((prev) => (prev ? updater(prev) : prev))
            }
            me={me}
            target={target}
            board={board}
            ruleset={rules.ruleset}
            isCounterOffer={
              room.activeTrade?.status === 'countering' &&
              room.activeTrade.receiverId === myPlayerId
            }
            onPickFromBoard={(side) => setTradePickMode(side)}
            onSend={handleSendTrade}
            onCancel={() => {
              setTradeDraft(null);
              setTradePickMode(null);
              if (
                room.activeTrade?.status === 'countering' &&
                room.activeTrade.receiverId === myPlayerId
              ) {
                onAction('trade-decline');
              }
            }}
          />
        );
      })()}

      {/* Incoming Trade Modal */}
      {room.activeTrade &&
        room.activeTrade.receiverId === myPlayerId &&
        room.activeTrade.status === 'pending' &&
        !viewingIncomingBoard &&
        (() => {
          const sender = players.find((p) => p.id === room.activeTrade!.senderId);
          if (!sender) return null;
          return (
            <IncomingTradeModal
              trade={room.activeTrade}
              sender={sender}
              board={board}
              onAction={onAction}
              onCounterOffer={handleCounterOffer}
              onViewBoard={() => setViewingIncomingBoard(true)}
            />
          );
        })()}

      {/* Awaiting Trade Response Banner */}
      {room.activeTrade && room.activeTrade.senderId === myPlayerId && (
        <div className="modal-backdrop light">
          <div className="awaiting-trade-card">
            <div className="awaiting-icon">
              <ClockIcon size={28} color="#f59e0b" />
            </div>
            <h4>
              {room.activeTrade.status === 'countering'
                ? 'Countering'
                : 'Offer Sent'}
            </h4>
            <p>
              Waiting for{' '}
              <strong>
                {players.find((p) => p.id === room.activeTrade!.receiverId)?.name ?? 'opponent'}
              </strong>
              ...
            </p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onAction('trade-cancel')}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Trade Rejected Toast */}
      {tradeRejectedName && (
        <div
          className="floating-toast error"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <CloseIcon size={14} />
          <span>
            <strong>{tradeRejectedName}</strong> declined.
          </span>
        </div>
      )}
    </div>
  );
};
