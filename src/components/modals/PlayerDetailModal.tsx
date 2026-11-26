// src/components/modals/PlayerDetailModal.tsx
import React, { useMemo } from 'react';
import { PROPERTY_COLORS } from '../../engine/boardData';
import {
  calculateTileRent,
  countPropertiesInColor,
  getGetRichRentMultiplier,
  getPropertyRentSchedule,
  isLandmarkTier,
  ownsMonopoly,
} from '../../engine/rent';
import type {
  MonopolyPhase,
  PlayerState,
  PropertyColor,
  Ruleset,
  TileState,
} from '../../engine/types';
import { getVictoryProgress } from '../../engine/winConditions';
import { getPlayerColor } from '../../utils/boardGeometry';
import { getLandmarkName } from '../board/CityLandmarks';
import { AvatarSVG } from '../shared/AvatarCreator';
import {
  BotIcon,
  CloseIcon,
  CrownIcon,
  HandshakeIcon,
  LandmarkIcon,
  PaletteIcon,
  PalmIcon,
  PartyIcon,
  RulerIcon,
  SirenIcon,
  TrainIcon,
  UserIcon,
} from '../shared/GameIcons';
import { MiniSpecialCardIcon } from '../shared/IllustratedCard';
import { isTileTradable } from './TradeModals';

interface PlayerDetailModalProps {
  player: PlayerState | null;
  players: readonly PlayerState[];
  board: readonly TileState[];
  dice: [number, number];
  myPlayerId: string;
  activePlayerId: string | null;
  phase: MonopolyPhase;
  ruleset: Ruleset;
  onClose: () => void;
  onStartTrade: (targetId: string, initialTileIndex?: number) => void;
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

const COLOR_LABELS: Record<PropertyColor, string> = {
  brown: 'Brown',
  lightblue: 'Sky Blue',
  pink: 'Pink',
  orange: 'Orange',
  red: 'Red',
  yellow: 'Yellow',
  green: 'Green',
  darkblue: 'Royal Blue',
};

function renderBuildingIndicator(tile: TileState, ruleset: Ruleset): string {
  if (tile.type !== 'property' || tile.houses === 0) return '';
  if (isLandmarkTier(tile.houses, ruleset)) {
    return ruleset === 'Get Rich' ? getLandmarkName(tile.index) : 'Hotel';
  }
  if (ruleset === 'Get Rich') {
    if (tile.houses === 1) return 'Villa';
    if (tile.houses === 2) return 'Building';
    return 'Hotel';
  }
  return `×${tile.houses}`;
}

export const PlayerDetailModal: React.FC<PlayerDetailModalProps> = React.memo(
  ({
    player,
    players,
    board,
    dice,
    myPlayerId,
    activePlayerId,
    phase,
    ruleset,
    onClose,
    onStartTrade,
  }) => {
    const rank = useMemo(() => {
      if (!player) return 1;
      const sorted = [...players].sort((a, b) => {
        if (a.bankrupt !== b.bankrupt) return a.bankrupt ? 1 : -1;
        return b.netWorth - a.netWorth;
      });
      const idx = sorted.findIndex((p) => p.id === player.id);
      return idx >= 0 ? idx + 1 : 1;
    }, [player, players]);

    const victoryProgress = useMemo(() => {
      if (!player || ruleset !== 'Get Rich' || player.bankrupt) return null;
      return getVictoryProgress(players, board).find((v) => v.playerId === player.id) ?? null;
    }, [player, players, board, ruleset]);

    const portfolioGroups = useMemo(() => {
      if (!player) return [];
      const groups: Array<{
        key: string;
        label: string;
        color?: PropertyColor;
        totalInGroup: number;
        tiles: TileState[];
        isMonopoly: boolean;
      }> = [];

      for (const c of PROPERTY_COLORS) {
        const tiles = board.filter(
          (t) => t.type === 'property' && t.color === c && t.owner === player.id
        );
        if (tiles.length > 0) {
          groups.push({
            key: c,
            label: COLOR_LABELS[c],
            color: c,
            totalInGroup: countPropertiesInColor(board, c),
            tiles,
            isMonopoly: ownsMonopoly(board, c, player.id),
          });
        }
      }

      const railroads = board.filter((t) => t.type === 'railroad' && t.owner === player.id);
      if (railroads.length > 0) {
        const totalRR = board.filter((t) => t.type === 'railroad').length;
        groups.push({
          key: 'railroad',
          label: 'Railways',
          totalInGroup: totalRR,
          tiles: railroads,
          isMonopoly: railroads.length === totalRR && totalRR > 0,
        });
      }

      const utilities = board.filter((t) => t.type === 'utility' && t.owner === player.id);
      if (utilities.length > 0) {
        const totalUtil = board.filter((t) => t.type === 'utility').length;
        groups.push({
          key: 'utility',
          label: 'Tourist Resorts',
          totalInGroup: totalUtil,
          tiles: utilities,
          isMonopoly: utilities.length === totalUtil && totalUtil > 0,
        });
      }

      return groups;
    }, [player, board]);

    if (!player) return null;

    const color = getPlayerColor(players, player.id);
    const owned = board.filter((t) => t.owner === player.id);
    const diceSum = dice[0] + dice[1];
    const canProposeTrade =
      player.id !== myPlayerId &&
      !player.bankrupt &&
      activePlayerId === myPlayerId &&
      ['roll', 'end_turn', 'action'].includes(phase);

    const specialCards: Array<{
      type: 'angel' | 'odd_even' | 'jail_free';
      count: number;
      title: string;
      effect: string;
      bg: string;
      border: string;
    }> = [];

    if (ruleset === 'Get Rich' && player.angelCards > 0) {
      specialCards.push({
        type: 'angel',
        count: player.angelCards,
        title: 'Angel Card',
        effect: 'Waive rent or block takeover',
        bg: 'rgba(16, 185, 129, 0.1)',
        border: 'rgba(16, 185, 129, 0.45)',
      });
    }
    if (ruleset === 'Get Rich' && player.oddEvenCards > 0) {
      specialCards.push({
        type: 'odd_even',
        count: player.oddEvenCards,
        title: 'Odd / Even',
        effect: 'Steer dice roll parity',
        bg: 'rgba(124, 58, 237, 0.1)',
        border: 'rgba(124, 58, 237, 0.45)',
      });
    }
    if (player.getOutOfJailCards > 0) {
      specialCards.push({
        type: 'jail_free',
        count: player.getOutOfJailCards,
        title: 'Jail Free',
        effect: 'Exit Jail with $0 fine',
        bg: 'rgba(245, 158, 11, 0.12)',
        border: 'rgba(245, 158, 11, 0.45)',
      });
    }

    return (
      <div className="modal-backdrop" onClick={onClose}>
        <div
          className="player-detail-modal tycoon-dossier-modal"
          style={{ borderColor: color, maxWidth: 560 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="player-detail-close"
            onClick={onClose}
            aria-label="Close dossier"
          >
            <CloseIcon size={16} />
          </button>

          {/* Identity Banner */}
          <div
            className="player-detail-header"
            style={{
              background: `linear-gradient(135deg, ${color}28 0%, ${color}10 100%)`,
              border: `1.5px solid ${color}55`,
              borderRadius: 16,
              padding: '14px 16px',
            }}
          >
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <AvatarSVG config={player.avatar} size={64} />
              <span
                style={{
                  position: 'absolute',
                  bottom: -4,
                  right: -4,
                  background: rank === 1 ? '#fbbf24' : '#0f172a',
                  color: rank === 1 ? '#0f172a' : '#ffffff',
                  fontSize: '0.68rem',
                  fontWeight: 900,
                  padding: '2px 7px',
                  borderRadius: 999,
                  border: '2px solid #ffffff',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
                }}
              >
                #{rank}
              </span>
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 900 }}>{player.name}</h3>
                {player.bankrupt && <span className="bankrupt-pill">BANKRUPT</span>}
                {player.inJail && (
                  <span className="jail-badge">
                    <SirenIcon size={12} /> JAIL
                  </span>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginTop: 4,
                  flexWrap: 'wrap',
                }}
              >
                <span
                  className="player-detail-role"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    background: 'rgba(15, 23, 42, 0.08)',
                    padding: '2px 8px',
                    borderRadius: 999,
                    fontSize: '0.72rem',
                    fontWeight: 800,
                  }}
                >
                  {player.isBot ? (
                    <>
                      <BotIcon size={12} /> Bot
                    </>
                  ) : player.id === myPlayerId ? (
                    <>
                      <UserIcon size={12} /> You
                    </>
                  ) : (
                    <>
                      <UserIcon size={12} /> Player
                    </>
                  )}
                </span>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#475569' }}>
                  Rank #{rank}/{players.length}
                </span>
              </div>

              {victoryProgress && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      padding: '3px 8px',
                      borderRadius: 999,
                      background:
                        victoryProgress.bestLineTotal - victoryProgress.bestLineOwned <= 2
                          ? '#fef3c7'
                          : '#e2e8f0',
                      color:
                        victoryProgress.bestLineTotal - victoryProgress.bestLineOwned <= 2
                          ? '#92400e'
                          : '#334155',
                    }}
                  >
                    <RulerIcon size={12} /> {victoryProgress.bestLineName}{' '}
                    {victoryProgress.bestLineOwned}/{victoryProgress.bestLineTotal}
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      padding: '3px 8px',
                      borderRadius: 999,
                      background:
                        victoryProgress.tourismTotal - victoryProgress.tourismOwned <= 2
                          ? '#fef3c7'
                          : '#e2e8f0',
                      color:
                        victoryProgress.tourismTotal - victoryProgress.tourismOwned <= 2
                          ? '#92400e'
                          : '#334155',
                    }}
                  >
                    <TrainIcon size={12} /> Tourism {victoryProgress.tourismOwned}/
                    {victoryProgress.tourismTotal}
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      padding: '3px 8px',
                      borderRadius: 999,
                      background:
                        victoryProgress.colorMonopoliesOwned >= 2 ? '#fef3c7' : '#e2e8f0',
                      color: victoryProgress.colorMonopoliesOwned >= 2 ? '#92400e' : '#334155',
                    }}
                  >
                    <PaletteIcon size={12} /> Sets {victoryProgress.colorMonopoliesOwned}/
                    {victoryProgress.colorMonopoliesTarget}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="player-detail-body">
            {/* Key Tycoon Stats */}
            <div
              className="player-detail-stats"
              style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}
            >
              <div className="stat-box">
                <span>Cash</span>
                <strong className="cash">${player.money.toLocaleString()}</strong>
              </div>
              <div className="stat-box">
                <span>Net Worth</span>
                <strong className="worth">${player.netWorth.toLocaleString()}</strong>
              </div>
              <div className="stat-box">
                <span>Properties</span>
                <strong style={{ color: '#0f172a' }}>{owned.length}</strong>
              </div>
            </div>

            {/* Special Cards Showcase */}
            <div className="detail-section">
              <h4>Special Cards</h4>
              {specialCards.length === 0 ? (
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px dashed #cbd5e1',
                    borderRadius: 10,
                    padding: '10px 12px',
                  }}
                >
                  <span className="muted-note">None held</span>
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: 8,
                  }}
                >
                  {specialCards.map((card) => (
                    <div
                      key={card.type}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '8px 10px',
                        borderRadius: 12,
                        background: card.bg,
                        border: `1.5px solid ${card.border}`,
                      }}
                    >
                      <MiniSpecialCardIcon type={card.type} />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <strong style={{ fontSize: '0.78rem', color: '#0f172a' }}>
                            {card.title}
                          </strong>
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 900,
                              background: '#0f172a',
                              color: '#ffffff',
                              padding: '1px 6px',
                              borderRadius: 999,
                            }}
                          >
                            ×{card.count}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.68rem', color: '#475569', lineHeight: 1.25 }}>
                          {card.effect}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Color-Group Portfolio Matrix */}
            <div className="detail-section">
              <h4>Properties ({owned.length})</h4>
              <div className="detail-props-scroll" style={{ maxHeight: 240, gap: 10 }}>
                {portfolioGroups.length === 0 ? (
                  <span className="muted-note">No properties owned</span>
                ) : (
                  portfolioGroups.map((grp) => (
                    <div
                      key={grp.key}
                      style={{
                        background: '#f8fafc',
                        border: grp.isMonopoly ? '1.5px solid #f59e0b' : '1px solid #e2e8f0',
                        borderRadius: 12,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '6px 10px',
                          background: grp.isMonopoly ? '#fef3c7' : '#f1f5f9',
                          borderBottom: '1px solid #e2e8f0',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          <span
                            style={{
                              width: 16,
                              height: 10,
                              borderRadius: 3,
                              border: '1px solid #0f172a',
                              background: grp.color
                                ? COLOR_HEX[grp.color]
                                : grp.key === 'railroad'
                                ? '#334155'
                                : '#0ea5e9',
                              display: 'inline-block',
                            }}
                          />
                          <strong style={{ fontSize: '0.78rem', color: '#0f172a' }}>
                            {grp.label}
                          </strong>
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 800,
                              color: '#475569',
                              background: '#ffffff',
                              padding: '1px 6px',
                              borderRadius: 999,
                              border: '1px solid #cbd5e1',
                            }}
                          >
                            {grp.tiles.length}/{grp.totalInGroup}
                          </span>
                        </div>

                        {grp.isMonopoly && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: '0.65rem',
                              fontWeight: 900,
                              background: '#fbbf24',
                              color: '#0f172a',
                              padding: '2px 7px',
                              borderRadius: 999,
                            }}
                          >
                            <CrownIcon size={11} /> Monopoly
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 6 }}>
                        {grp.tiles.map((tile) => {
                          const rent = calculateTileRent(tile, board, diceSum, false, ruleset);
                          const schedule =
                            tile.type === 'property' ? getPropertyRentSchedule(tile) : null;
                          const buildingText = renderBuildingIndicator(tile, ruleset);
                          const tradable = isTileTradable(tile, board, ruleset);
                          const landmarkHit = isLandmarkTier(tile.houses, ruleset);
                          const mult = getGetRichRentMultiplier(tile, board, ruleset);

                          return (
                            <div
                              key={tile.index}
                              className="detail-prop-row"
                              style={{ background: '#ffffff', padding: '6px 9px' }}
                            >
                              <div className="detail-prop-left" style={{ flexWrap: 'wrap' }}>
                                {tile.color ? (
                                  <span className={`dot tile-group-${tile.color}`} />
                                ) : tile.type === 'railroad' ? (
                                  <TrainIcon size={13} color="#334155" />
                                ) : (
                                  <PalmIcon size={13} color="#0284c7" />
                                )}
                                <strong>{tile.name}</strong>
                                {buildingText && (
                                  <span
                                    className="house-chip"
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 3,
                                      background: landmarkHit ? '#fef3c7' : '#eff6ff',
                                      color: landmarkHit ? '#92400e' : '#1d4ed8',
                                      padding: '1px 6px',
                                      borderRadius: 999,
                                      fontWeight: 800,
                                    }}
                                  >
                                    {landmarkHit && <LandmarkIcon size={11} />}
                                    {buildingText}
                                  </span>
                                )}
                                {tile.festivalTurns > 0 && !tile.mortgaged && (
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 3,
                                      fontSize: '0.65rem',
                                      fontWeight: 900,
                                      background: '#fef3c7',
                                      color: '#b45309',
                                      padding: '1px 5px',
                                      borderRadius: 4,
                                    }}
                                  >
                                    <PartyIcon size={11} /> ×2
                                  </span>
                                )}
                              </div>

                              <div
                                className="detail-prop-right"
                                style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                              >
                                {tile.mortgaged ? (
                                  <span className="mortgaged-pill">MORTGAGED</span>
                                ) : (
                                  <span style={{ fontSize: '0.76rem', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                                    <span>
                                      Rent <strong>${rent.toLocaleString()}</strong>
                                    </span>
                                    {mult.total > 1 && (
                                      <span
                                        style={{
                                          fontSize: '0.64rem',
                                          fontWeight: 900,
                                          padding: '1px 5px',
                                          borderRadius: 999,
                                          background: mult.total >= 4 ? '#f59e0b' : '#dbeafe',
                                          color: mult.total >= 4 ? '#0f172a' : '#1d4ed8',
                                        }}
                                      >
                                        ×{mult.total}
                                      </span>
                                    )}
                                    {schedule && landmarkHit && ruleset !== 'Get Rich' && (
                                      <span style={{ color: '#64748b' }}> (Max)</span>
                                    )}
                                  </span>
                                )}

                                {canProposeTrade && tradable && (
                                  <button
                                    type="button"
                                    className="btn-gold mini"
                                    onClick={() => onStartTrade(player.id, tile.index)}
                                    title={`Trade for ${tile.name}`}
                                  >
                                    <HandshakeIcon size={13} /> Trade
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {canProposeTrade && (
              <button
                type="button"
                className="btn-primary detail-trade-btn"
                onClick={() => onStartTrade(player.id)}
              >
                <HandshakeIcon size={15} /> Trade
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
);
