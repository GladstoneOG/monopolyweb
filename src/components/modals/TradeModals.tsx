// src/components/modals/TradeModals.tsx
import React, { useMemo } from 'react';
import { PROPERTY_COLORS } from '../../engine/boardData';
import {
  calculatePropertyWorth,
  calculateTileRent,
  isLandmarkTier,
  ownsMonopoly,
} from '../../engine/rent';
import type {
  MonopolyActionType,
  PlayerState,
  PropertyColor,
  Ruleset,
  TileState,
  TradeOffer,
} from '../../engine/types';
import { getVictoryProgress } from '../../engine/winConditions';
import { sfx } from '../../utils/audio';
import { getLandmarkName } from '../board/CityLandmarks';
import { AvatarSVG } from '../shared/AvatarCreator';
import {
  ArrowRightIcon,
  BanknoteIcon,
  CheckIcon,
  CloseIcon,
  CrownIcon,
  EyeIcon,
  HandshakeIcon,
  MapPinIcon,
  PaletteIcon,
  PalmIcon,
  PlusIcon,
  RulerIcon,
  ScaleIcon,
  SendIcon,
  SwapIcon,
  TrainIcon,
  TrendDownIcon,
  TrendUpIcon,
  UnlockIcon,
  ZapIcon,
} from '../shared/GameIcons';

export interface TradeDraftState {
  targetId: string;
  offeredProperties: number[];
  offeredMoney: number;
  offeredJailCards: number;
  demandedProperties: number[];
  demandedMoney: number;
  demandedJailCards: number;
}

interface TradeEditorModalProps {
  draft: TradeDraftState;
  onUpdateDraft: (updater: (prev: TradeDraftState) => TradeDraftState) => void;
  me: PlayerState;
  target: PlayerState;
  board: readonly TileState[];
  ruleset: Ruleset;
  isCounterOffer: boolean;
  onPickFromBoard: (side: 'me' | 'them') => void;
  onSend: () => void;
  onCancel: () => void;
}

export function isTileTradable(
  tile: TileState,
  board: readonly TileState[],
  ruleset: Ruleset
): boolean {
  if (tile.type !== 'property' && tile.type !== 'railroad' && tile.type !== 'utility') {
    return false;
  }
  if (ruleset === 'Get Rich') return true;
  if (tile.type !== 'property' || !tile.color) return true;
  return !board.some((t) => t.type === 'property' && t.color === tile.color && t.houses > 0);
}

const COLOR_HEX: Record<PropertyColor, string> = {
  brown: '#8b4513',
  lightblue: '#38bdf8',
  pink: '#ec4899',
  orange: '#f97316',
  red: '#ef4444',
  yellow: '#facc15',
  green: '#16a34a',
  darkblue: '#1d4ed8',
};

const QUICK_CASH_CHIPS = [50, 100, 250, 500] as const;

function formatBuildingBadge(tile: TileState, ruleset: Ruleset): string | null {
  if (tile.type !== 'property' || tile.houses === 0) return null;
  if (isLandmarkTier(tile.houses, ruleset)) {
    return ruleset === 'Get Rich' ? getLandmarkName(tile.index) : 'Hotel';
  }
  if (ruleset === 'Get Rich') {
    return tile.houses === 1 ? 'Villa' : tile.houses === 2 ? 'Building' : 'Hotel';
  }
  return `×${tile.houses}`;
}

interface StrategicImpactAlert {
  side: 'me' | 'them';
  label: string;
  tone: 'gold' | 'sky' | 'emerald';
  kind: 'crown' | 'train' | 'line' | 'set';
}

const ImpactIcon: React.FC<{ kind: StrategicImpactAlert['kind'] }> = ({ kind }) => {
  switch (kind) {
    case 'crown':
      return <CrownIcon size={12} />;
    case 'train':
      return <TrainIcon size={12} />;
    case 'line':
      return <RulerIcon size={12} />;
    case 'set':
      return <PaletteIcon size={12} />;
  }
};

function computeStrategicImpacts(
  board: readonly TileState[],
  partyAId: string,
  partyAName: string,
  partyBId: string,
  partyBName: string,
  fromAToB: readonly number[],
  fromBToA: readonly number[],
  ruleset: Ruleset
): StrategicImpactAlert[] {
  if (fromAToB.length === 0 && fromBToA.length === 0) return [];

  const simulatedBoard: TileState[] = board.map((tile) => {
    if (fromAToB.includes(tile.index)) return { ...tile, owner: partyBId };
    if (fromBToA.includes(tile.index)) return { ...tile, owner: partyAId };
    return tile;
  });

  const alerts: StrategicImpactAlert[] = [];

  for (const color of PROPERTY_COLORS) {
    const aWas = ownsMonopoly(board, color, partyAId);
    const aNow = ownsMonopoly(simulatedBoard, color, partyAId);
    if (!aWas && aNow) {
      alerts.push({
        side: 'me',
        label: `${partyAName}: ${color.toUpperCase()} Monopoly`,
        tone: 'gold',
        kind: 'crown',
      });
    }
    const bWas = ownsMonopoly(board, color, partyBId);
    const bNow = ownsMonopoly(simulatedBoard, color, partyBId);
    if (!bWas && bNow) {
      alerts.push({
        side: 'them',
        label: `${partyBName}: ${color.toUpperCase()} Monopoly`,
        tone: 'gold',
        kind: 'crown',
      });
    }
  }

  if (ruleset === 'Get Rich') {
    const stubPlayers: PlayerState[] = [partyAId, partyBId].map((id) => ({
      id,
      name: id === partyAId ? partyAName : partyBName,
      avatar: {
        skinColor: '#F1C27D',
        hairStyle: 'short',
        hairColor: '#1A1A1A',
        expression: 'smile',
        clothesColor: '#6B46C1',
      },
      isHost: false,
      isReady: true,
      isBot: false,
      money: 0,
      position: 0,
      inJail: false,
      jailTurns: 0,
      getOutOfJailCards: 0,
      oddEvenCards: 0,
      angelCards: 0,
      bankrupt: false,
      lastRoll: [1, 1],
      rollCount: 0,
      doublesRolled: false,
      netWorth: 0,
      score: 0,
      status: null,
    }));

    const before = getVictoryProgress(stubPlayers, board);
    const after = getVictoryProgress(stubPlayers, simulatedBoard);

    const sides: Array<{ id: string; name: string; side: 'me' | 'them' }> = [
      { id: partyAId, name: partyAName, side: 'me' },
      { id: partyBId, name: partyBName, side: 'them' },
    ];

    for (const s of sides) {
      const b = before.find((v) => v.playerId === s.id);
      const a = after.find((v) => v.playerId === s.id);
      if (!b || !a) continue;

      if (a.tourismOwned > b.tourismOwned) {
        alerts.push({
          side: s.side,
          label: `${s.name}: Tourism ${a.tourismOwned}/${a.tourismTotal}`,
          tone: a.tourismOwned >= a.tourismTotal - 1 ? 'gold' : 'sky',
          kind: 'train',
        });
      }
      if (a.bestLineOwned > b.bestLineOwned || a.bestLineName !== b.bestLineName) {
        if (a.bestLineOwned >= a.bestLineTotal - 2) {
          alerts.push({
            side: s.side,
            label: `${s.name}: ${a.bestLineName} ${a.bestLineOwned}/${a.bestLineTotal}`,
            tone: a.bestLineOwned >= a.bestLineTotal - 1 ? 'gold' : 'sky',
            kind: 'line',
          });
        }
      }
      if (a.colorMonopoliesOwned > b.colorMonopoliesOwned) {
        alerts.push({
          side: s.side,
          label: `${s.name}: Sets ${a.colorMonopoliesOwned}/${a.colorMonopoliesTarget}`,
          tone: a.colorMonopoliesOwned >= 3 ? 'gold' : 'emerald',
          kind: 'set',
        });
      }
    }
  }

  return alerts;
}

interface MiniDeedCardProps {
  tile: TileState;
  board: readonly TileState[];
  ruleset: Ruleset;
  selected: boolean;
  disabled: boolean;
  onToggle: () => void;
}

const MiniDeedCard: React.FC<MiniDeedCardProps> = ({
  tile,
  board,
  ruleset,
  selected,
  disabled,
  onToggle,
}) => {
  const worth = calculatePropertyWorth(tile);
  const rent = calculateTileRent(tile, board, 7, false, ruleset);
  const building = formatBuildingBadge(tile, ruleset);
  const stripeBg = tile.color
    ? COLOR_HEX[tile.color]
    : tile.type === 'railroad'
    ? '#334155'
    : '#0ea5e9';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onToggle}
      style={{
        display: 'flex',
        flexDirection: 'column',
        textAlign: 'left',
        borderRadius: 10,
        border: selected ? '2px solid #10b981' : '1.5px solid #cbd5e1',
        background: selected ? '#ecfdf5' : '#ffffff',
        opacity: disabled ? 0.48 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        overflow: 'hidden',
        padding: 0,
        boxShadow: selected ? '0 3px 10px rgba(16, 185, 129, 0.22)' : 'none',
        transition: 'transform 0.12s ease, border-color 0.12s ease',
      }}
    >
      <div style={{ height: 7, width: '100%', background: stripeBg }} />
      <div style={{ padding: '6px 8px', width: '100%' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 4,
          }}
        >
          <strong
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.76rem',
              color: '#0f172a',
              lineHeight: 1.15,
            }}
          >
            {tile.type === 'railroad' ? (
              <TrainIcon size={12} color="#334155" />
            ) : tile.type === 'utility' ? (
              <PalmIcon size={12} color="#0284c7" />
            ) : null}
            <span>{tile.name}</span>
          </strong>
          <span
            style={{
              width: 16,
              height: 16,
              borderRadius: '50%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.65rem',
              fontWeight: 900,
              flexShrink: 0,
              background: selected ? '#10b981' : '#e2e8f0',
              color: selected ? '#ffffff' : '#64748b',
            }}
          >
            {selected ? <CheckIcon size={11} /> : <PlusIcon size={11} />}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 6,
            marginTop: 4,
            fontSize: '0.67rem',
            color: '#475569',
            flexWrap: 'wrap',
          }}
        >
          <span>
            Worth <strong>${worth}</strong> · Rent <strong>${rent}</strong>
          </span>
          {building && (
            <span
              style={{
                background: '#eff6ff',
                color: '#1d4ed8',
                padding: '1px 5px',
                borderRadius: 4,
                fontWeight: 800,
              }}
            >
              {building}
            </span>
          )}
          {tile.mortgaged && <span className="mortgaged-pill">MORT</span>}
        </div>
      </div>
    </button>
  );
};

interface TradeDeskColumnProps {
  side: 'me' | 'them';
  player: PlayerState;
  headerTitle: string;
  money: number;
  postTradeCash: number;
  jailCards: number;
  selectedProps: readonly number[];
  ownedProps: readonly TileState[];
  board: readonly TileState[];
  ruleset: Ruleset;
  onChangeMoney: (nextMoney: number) => void;
  onChangeJail: (nextJail: number) => void;
  onToggleProp: (idx: number) => void;
  onPickFromBoard: () => void;
}

const TradeDeskColumn: React.FC<TradeDeskColumnProps> = ({
  side,
  player,
  headerTitle,
  money,
  postTradeCash,
  jailCards,
  selectedProps,
  ownedProps,
  board,
  ruleset,
  onChangeMoney,
  onChangeJail,
  onToggleProp,
  onPickFromBoard,
}) => {
  const isOffer = side === 'me';
  const cashDelta = postTradeCash - player.money;

  return (
    <div
      className="trade-col"
      style={{
        borderTop: `4px solid ${isOffer ? '#10b981' : '#3b82f6'}`,
        background: '#f8fafc',
      }}
    >
      <div
        className={`trade-col-header ${isOffer ? 'offer' : 'demand'}`}
        style={{ justifyContent: 'space-between' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <AvatarSVG config={player.avatar} size={28} />
          <span>{headerTitle}</span>
        </div>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontSize: '0.68rem',
            fontWeight: 800,
            padding: '2px 7px',
            borderRadius: 999,
            background: cashDelta >= 0 ? '#dcfce7' : '#fee2e2',
            color: cashDelta >= 0 ? '#047857' : '#b91c1c',
          }}
        >
          ${player.money.toLocaleString()} <ArrowRightIcon size={11} /> $
          {postTradeCash.toLocaleString()}
        </span>
      </div>

      {/* Interactive Cash Slider + Quick Chips */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 10,
          padding: '8px 10px',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.72rem',
            fontWeight: 800,
            color: '#475569',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <BanknoteIcon size={13} /> Cash (Max ${player.money.toLocaleString()})
          </span>
          <input
            type="number"
            min={0}
            max={player.money}
            value={money}
            onChange={(e) =>
              onChangeMoney(
                Math.min(player.money, Math.max(0, Number.parseInt(e.target.value, 10) || 0))
              )
            }
            style={{
              width: 84,
              padding: '3px 6px',
              borderRadius: 6,
              border: '1px solid #cbd5e1',
              fontWeight: 800,
              textAlign: 'right',
            }}
          />
        </div>

        <input
          type="range"
          min={0}
          max={Math.max(0, player.money)}
          step={10}
          value={Math.min(money, Math.max(0, player.money))}
          onChange={(e) => onChangeMoney(Number.parseInt(e.target.value, 10) || 0)}
          style={{ width: '100%', accentColor: isOffer ? '#10b981' : '#3b82f6' }}
        />

        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {QUICK_CASH_CHIPS.map((amt) => (
            <button
              key={amt}
              type="button"
              disabled={player.money === 0 || money >= player.money}
              onClick={() => onChangeMoney(Math.min(player.money, money + amt))}
              style={{
                flex: 1,
                padding: '3px 5px',
                fontSize: '0.66rem',
                fontWeight: 800,
                borderRadius: 6,
                border: '1px solid #cbd5e1',
                background: '#f1f5f9',
                color: '#0f172a',
                cursor: 'pointer',
              }}
            >
              +${amt}
            </button>
          ))}
          <button
            type="button"
            disabled={money === 0}
            onClick={() => onChangeMoney(0)}
            style={{
              padding: '3px 7px',
              fontSize: '0.66rem',
              fontWeight: 800,
              borderRadius: 6,
              border: '1px solid #fecaca',
              background: '#fef2f2',
              color: '#b91c1c',
              cursor: 'pointer',
            }}
          >
            Reset
          </button>
        </div>
      </div>

      {/* Jail Card +/- Stepper */}
      {player.getOutOfJailCards > 0 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 10,
            padding: '6px 10px',
            fontSize: '0.74rem',
            fontWeight: 800,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <UnlockIcon size={13} /> Jail Free ({player.getOutOfJailCards})
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              disabled={jailCards <= 0}
              onClick={() => onChangeJail(Math.max(0, jailCards - 1))}
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                border: '1px solid #cbd5e1',
                background: '#f1f5f9',
                fontWeight: 900,
                cursor: 'pointer',
              }}
            >
              −
            </button>
            <strong style={{ minWidth: 16, textAlign: 'center' }}>{jailCards}</strong>
            <button
              type="button"
              disabled={jailCards >= player.getOutOfJailCards}
              onClick={() => onChangeJail(Math.min(player.getOutOfJailCards, jailCards + 1))}
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                border: '1px solid #cbd5e1',
                background: '#f1f5f9',
                fontWeight: 900,
                cursor: 'pointer',
              }}
            >
              +
            </button>
          </div>
        </div>
      )}

      {/* Properties Grid */}
      <div className="trade-props-header">
        <span>Properties ({selectedProps.length})</span>
        <button type="button" className="btn-gold mini" onClick={onPickFromBoard}>
          <MapPinIcon size={12} /> Board
        </button>
      </div>

      <div
        className="trade-props-list"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
          gap: 6,
          maxHeight: 200,
        }}
      >
        {ownedProps.length === 0 ? (
          <span className="muted-note">No properties</span>
        ) : (
          ownedProps.map((tile) => (
            <MiniDeedCard
              key={tile.index}
              tile={tile}
              board={board}
              ruleset={ruleset}
              selected={selectedProps.includes(tile.index)}
              disabled={!isTileTradable(tile, board, ruleset)}
              onToggle={() => onToggleProp(tile.index)}
            />
          ))
        )}
      </div>
    </div>
  );
};

export const TradeEditorModal: React.FC<TradeEditorModalProps> = React.memo(
  ({
    draft,
    onUpdateDraft,
    me,
    target,
    board,
    ruleset,
    isCounterOffer,
    onPickFromBoard,
    onSend,
    onCancel,
  }) => {
    const myProps = useMemo(() => board.filter((t) => t.owner === me.id), [board, me.id]);
    const targetProps = useMemo(
      () => board.filter((t) => t.owner === target.id),
      [board, target.id]
    );

    const offeredWorth = draft.offeredProperties.reduce(
      (sum, idx) => sum + (board[idx] ? calculatePropertyWorth(board[idx]) : 0),
      0
    );
    const demandedWorth = draft.demandedProperties.reduce(
      (sum, idx) => sum + (board[idx] ? calculatePropertyWorth(board[idx]) : 0),
      0
    );
    const totalOffered = offeredWorth + draft.offeredMoney + draft.offeredJailCards * 50;
    const totalDemanded = demandedWorth + draft.demandedMoney + draft.demandedJailCards * 50;
    const diff = totalOffered - totalDemanded;
    const totalVolume = totalOffered + totalDemanded;
    const offerRatioPct =
      totalVolume > 0 ? Math.round((totalOffered / totalVolume) * 100) : 50;

    const myPostCash = me.money - draft.offeredMoney + draft.demandedMoney;
    const targetPostCash = target.money - draft.demandedMoney + draft.offeredMoney;

    const strategicImpacts = useMemo(
      () =>
        computeStrategicImpacts(
          board,
          me.id,
          'You',
          target.id,
          target.name,
          draft.offeredProperties,
          draft.demandedProperties,
          ruleset
        ),
      [board, me.id, target.id, target.name, draft.offeredProperties, draft.demandedProperties, ruleset]
    );

    const autoBalance = () => {
      const propDiff =
        demandedWorth +
        draft.demandedJailCards * 50 -
        (offeredWorth + draft.offeredJailCards * 50);
      if (propDiff > 0) {
        onUpdateDraft((d) => ({
          ...d,
          offeredMoney: Math.min(me.money, propDiff),
          demandedMoney: 0,
        }));
      } else if (propDiff < 0) {
        onUpdateDraft((d) => ({
          ...d,
          offeredMoney: 0,
          demandedMoney: Math.min(target.money, -propDiff),
        }));
      } else {
        onUpdateDraft((d) => ({ ...d, offeredMoney: 0, demandedMoney: 0 }));
      }
      sfx.playMoney();
    };

    const toggleProp = (side: 'me' | 'them', idx: number) => {
      onUpdateDraft((d) => {
        const key = side === 'me' ? 'offeredProperties' : 'demandedProperties';
        const exists = d[key].includes(idx);
        const next = exists ? d[key].filter((x) => x !== idx) : [...d[key], idx];
        return { ...d, [key]: next };
      });
    };

    const hasAnything =
      draft.offeredMoney > 0 ||
      draft.offeredJailCards > 0 ||
      draft.offeredProperties.length > 0 ||
      draft.demandedMoney > 0 ||
      draft.demandedJailCards > 0 ||
      draft.demandedProperties.length > 0;

    return (
      <div className="modal-backdrop" onClick={onCancel}>
        <div
          className="trade-editor-modal"
          style={{ maxWidth: 780 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="modal-top-bar"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <h3 style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              {isCounterOffer ? (
                <>
                  <SwapIcon size={18} /> Counter Offer
                </>
              ) : (
                <>
                  <HandshakeIcon size={18} /> Trade
                </>
              )}
            </h3>
            <button type="button" className="icon-close-btn small" onClick={onCancel}>
              <CloseIcon size={14} />
            </button>
          </div>

          <div className="trade-columns">
            <TradeDeskColumn
              side="me"
              player={me}
              headerTitle="Your Offer"
              money={draft.offeredMoney}
              postTradeCash={myPostCash}
              jailCards={draft.offeredJailCards}
              selectedProps={draft.offeredProperties}
              ownedProps={myProps}
              board={board}
              ruleset={ruleset}
              onChangeMoney={(val) => onUpdateDraft((d) => ({ ...d, offeredMoney: val }))}
              onChangeJail={(val) => onUpdateDraft((d) => ({ ...d, offeredJailCards: val }))}
              onToggleProp={(idx) => toggleProp('me', idx)}
              onPickFromBoard={() => onPickFromBoard('me')}
            />

            <TradeDeskColumn
              side="them"
              player={target}
              headerTitle={target.name}
              money={draft.demandedMoney}
              postTradeCash={targetPostCash}
              jailCards={draft.demandedJailCards}
              selectedProps={draft.demandedProperties}
              ownedProps={targetProps}
              board={board}
              ruleset={ruleset}
              onChangeMoney={(val) => onUpdateDraft((d) => ({ ...d, demandedMoney: val }))}
              onChangeJail={(val) => onUpdateDraft((d) => ({ ...d, demandedJailCards: val }))}
              onToggleProp={(idx) => toggleProp('them', idx)}
              onPickFromBoard={() => onPickFromBoard('them')}
            />
          </div>

          {/* Live Strategic Impact Banner */}
          {strategicImpacts.length > 0 && (
            <div
              style={{
                background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                color: '#ffffff',
                borderRadius: 12,
                padding: '8px 12px',
                marginBottom: 10,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '0.7rem',
                  fontWeight: 900,
                  color: '#fbbf24',
                  marginRight: 4,
                }}
              >
                <ZapIcon size={12} /> Impact:
              </span>
              {strategicImpacts.map((alert, i) => (
                <span
                  key={i}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    padding: '3px 8px',
                    borderRadius: 999,
                    background:
                      alert.tone === 'gold'
                        ? 'rgba(251, 191, 36, 0.22)'
                        : alert.tone === 'sky'
                        ? 'rgba(56, 189, 248, 0.22)'
                        : 'rgba(16, 185, 129, 0.22)',
                    color:
                      alert.tone === 'gold'
                        ? '#fde68a'
                        : alert.tone === 'sky'
                        ? '#7dd3fc'
                        : '#6ee7b7',
                    border: '1px solid rgba(255,255,255,0.14)',
                  }}
                >
                  <ImpactIcon kind={alert.kind} />
                  <span>{alert.label}</span>
                </span>
              ))}
            </div>
          )}

          {/* Deal Fairness Tug-of-War Bar */}
          <div className="trade-balance-box">
            <div className="trade-balance-totals">
              <span>
                Offer: <strong style={{ color: '#059669' }}>${totalOffered.toLocaleString()}</strong>
              </span>
              <span>
                Request: <strong style={{ color: '#2563eb' }}>${totalDemanded.toLocaleString()}</strong>
              </span>
            </div>

            <div
              style={{
                position: 'relative',
                height: 10,
                borderRadius: 999,
                background: '#3b82f6',
                overflow: 'hidden',
                border: '1px solid #cbd5e1',
              }}
              aria-label="Deal fairness tug of war bar"
            >
              <div
                style={{
                  width: `${offerRatioPct}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #10b981, #34d399)',
                  transition: 'width 0.2s ease',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 0,
                  bottom: 0,
                  width: 2,
                  background: '#0f172a',
                  transform: 'translateX(-50%)',
                }}
              />
            </div>

            <div className="trade-balance-bottom">
              <span
                className={diff === 0 ? 'balanced' : diff > 0 ? 'overpay' : 'underpay'}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                {diff === 0 ? (
                  <>
                    <ScaleIcon size={13} /> Balanced (50/50)
                  </>
                ) : diff > 0 ? (
                  <>
                    <TrendUpIcon size={13} /> +${diff.toLocaleString()} ({offerRatioPct}% /{' '}
                    {100 - offerRatioPct}%)
                  </>
                ) : (
                  <>
                    <TrendDownIcon size={13} /> -${(-diff).toLocaleString()} ({offerRatioPct}% /{' '}
                    {100 - offerRatioPct}%)
                  </>
                )}
              </span>
              <button type="button" className="btn-primary mini" onClick={autoBalance}>
                <ScaleIcon size={12} /> Balance
              </button>
            </div>
          </div>

          <div className="trade-footer-actions">
            <button
              type="button"
              className="btn-primary"
              disabled={!hasAnything}
              onClick={onSend}
            >
              <SendIcon size={14} /> Send
            </button>
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }
);

interface IncomingTradeModalProps {
  trade: TradeOffer;
  sender: PlayerState;
  board: readonly TileState[];
  ruleset?: Ruleset;
  onAction: (action: MonopolyActionType) => void;
  onCounterOffer: () => void;
  onViewBoard: () => void;
}

export const IncomingTradeModal: React.FC<IncomingTradeModalProps> = React.memo(
  ({ trade, sender, board, ruleset = 'Get Rich', onAction, onCounterOffer, onViewBoard }) => {
    const offerPropWorth = trade.senderProperties.reduce(
      (sum, idx) => sum + (board[idx] ? calculatePropertyWorth(board[idx]) : 0),
      0
    );
    const demandPropWorth = trade.receiverProperties.reduce(
      (sum, idx) => sum + (board[idx] ? calculatePropertyWorth(board[idx]) : 0),
      0
    );
    const totalGiveToMe = offerPropWorth + trade.senderMoney + trade.senderJailCards * 50;
    const totalTakenFromMe = demandPropWorth + trade.receiverMoney + trade.receiverJailCards * 50;
    const netCashDelta = trade.senderMoney - trade.receiverMoney;

    const strategicImpacts = useMemo(
      () =>
        computeStrategicImpacts(
          board,
          trade.receiverId,
          'You',
          sender.id,
          sender.name,
          trade.receiverProperties,
          trade.senderProperties,
          ruleset
        ),
      [board, trade, sender.id, sender.name, ruleset]
    );

    return (
      <div className="modal-backdrop">
        <div className="incoming-trade-card" style={{ maxWidth: 600 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <AvatarSVG config={sender.avatar} size={40} />
            <div>
              <h3 style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <HandshakeIcon size={18} /> Trade Offer
              </h3>
              <p className="trade-intro" style={{ margin: '2px 0 0' }}>
                <strong>{sender.name}</strong> · Get{' '}
                <strong style={{ color: '#059669' }}>${totalGiveToMe.toLocaleString()}</strong> vs
                Give{' '}
                <strong style={{ color: '#dc2626' }}>${totalTakenFromMe.toLocaleString()}</strong>
              </p>
            </div>
          </div>

          <div className="trade-incoming-grid">
            <div className="trade-side-box">
              <h4 className="offer">Receive (${totalGiveToMe.toLocaleString()})</h4>
              {trade.senderMoney > 0 && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '0.84rem',
                    marginBottom: 4,
                  }}
                >
                  <BanknoteIcon size={13} /> Cash:{' '}
                  <strong style={{ color: '#059669' }}>
                    +${trade.senderMoney.toLocaleString()}
                  </strong>
                </div>
              )}
              {trade.senderJailCards > 0 && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '0.82rem',
                    marginBottom: 4,
                  }}
                >
                  <UnlockIcon size={13} /> Jail Cards: <strong>×{trade.senderJailCards}</strong>
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                {trade.senderProperties.map((idx) => {
                  const tile = board[idx];
                  if (!tile) return null;
                  return (
                    <MiniDeedCard
                      key={idx}
                      tile={tile}
                      board={board}
                      ruleset={ruleset}
                      selected
                      disabled={false}
                      onToggle={() => {}}
                    />
                  );
                })}
              </div>
              {trade.senderMoney === 0 &&
                trade.senderJailCards === 0 &&
                trade.senderProperties.length === 0 && (
                  <span className="muted-note">Nothing</span>
                )}
            </div>

            <div className="trade-side-box">
              <h4 className="demand">Give (${totalTakenFromMe.toLocaleString()})</h4>
              {trade.receiverMoney > 0 && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '0.84rem',
                    marginBottom: 4,
                  }}
                >
                  <BanknoteIcon size={13} /> Cash:{' '}
                  <strong style={{ color: '#dc2626' }}>
                    −${trade.receiverMoney.toLocaleString()}
                  </strong>
                </div>
              )}
              {trade.receiverJailCards > 0 && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '0.82rem',
                    marginBottom: 4,
                  }}
                >
                  <UnlockIcon size={13} /> Jail Cards: <strong>×{trade.receiverJailCards}</strong>
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                {trade.receiverProperties.map((idx) => {
                  const tile = board[idx];
                  if (!tile) return null;
                  return (
                    <MiniDeedCard
                      key={idx}
                      tile={tile}
                      board={board}
                      ruleset={ruleset}
                      selected={false}
                      disabled={false}
                      onToggle={() => {}}
                    />
                  );
                })}
              </div>
              {trade.receiverMoney === 0 &&
                trade.receiverJailCards === 0 &&
                trade.receiverProperties.length === 0 && (
                  <span className="muted-note">Nothing</span>
                )}
            </div>
          </div>

          {netCashDelta !== 0 && (
            <div
              style={{
                fontSize: '0.78rem',
                fontWeight: 800,
                textAlign: 'center',
                marginBottom: 8,
                color: netCashDelta > 0 ? '#059669' : '#dc2626',
              }}
            >
              Net Cash:{' '}
              {netCashDelta > 0
                ? `+$${netCashDelta.toLocaleString()}`
                : `-$${(-netCashDelta).toLocaleString()}`}
            </div>
          )}

          {strategicImpacts.length > 0 && (
            <div
              style={{
                background: '#0f172a',
                color: '#ffffff',
                borderRadius: 10,
                padding: '8px 10px',
                marginBottom: 12,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '0.68rem',
                  fontWeight: 900,
                  color: '#fbbf24',
                }}
              >
                <ZapIcon size={12} /> Impact:
              </span>
              {strategicImpacts.map((alert, i) => (
                <span
                  key={i}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.1)',
                    color: alert.tone === 'gold' ? '#fde68a' : '#7dd3fc',
                  }}
                >
                  <ImpactIcon kind={alert.kind} />
                  <span>{alert.label}</span>
                </span>
              ))}
            </div>
          )}

          <div className="incoming-trade-actions">
            <button type="button" className="btn-primary" onClick={() => onAction('trade-accept')}>
              <CheckIcon size={14} /> Accept
            </button>
            <button type="button" className="btn-blue" onClick={onCounterOffer}>
              <SwapIcon size={14} /> Counter
            </button>
            <button type="button" className="btn-gold" onClick={onViewBoard}>
              <EyeIcon size={14} /> Board
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onAction('trade-decline')}
            >
              <CloseIcon size={14} /> Decline
            </button>
          </div>
        </div>
      </div>
    );
  }
);
