// src/components/modals/PhaseDecisionModals.tsx
import React from 'react';
import { getLandmarkLevel, isLandmarkTier } from '../../engine/rent';
import type {
  CardDefinition,
  DebtState,
  GameLifecycle,
  MonopolyActionType,
  MonopolyPhase,
  PendingForceAcquire,
  PendingRent,
  PlayerState,
  Ruleset,
  TileState,
  TurnBuildState,
} from '../../engine/types';
import { sfx } from '../../utils/audio';
import { getLandmarkName } from '../board/CityLandmarks';
import { AvatarSVG } from '../shared/AvatarCreator';
import {
  AngelIcon,
  BuildingIcon,
  CrosshairIcon,
  DicesIcon,
  LandmarkIcon,
  PartyIcon,
  PlaneIcon,
  RankMedalIcon,
  SettingsIcon,
  SirenIcon,
  SkullIcon,
  SparklesIcon,
  TrophyIcon,
  WrenchIcon,
  ZapIcon,
} from '../shared/GameIcons';
import { IllustratedCard } from '../shared/IllustratedCard';

interface PhaseDecisionModalsProps {
  gameState: GameLifecycle;
  phase: MonopolyPhase;
  ruleset: Ruleset;
  myPlayerId: string;
  isHost: boolean;
  isAnimating: boolean;
  players: readonly PlayerState[];
  activePlayer: PlayerState | null;
  board: readonly TileState[];
  currentCard: CardDefinition | null;
  cardType: 'chance' | 'chest' | null;
  activeDebt: DebtState | null;
  pendingRent: PendingRent | null;
  pendingForceAcquire: PendingForceAcquire | null;
  landedBuildMaxHouses: number;
  turnBuild: TurnBuildState | null;
  isManualBuildOpen: boolean;
  onCloseManualBuild: () => void;
  winReason: string | null;
  onAction: (action: MonopolyActionType, payload?: unknown) => void;
  onOpenBuildManager: () => void;
  onRestartGame: () => void;
  onReturnToLobby: () => void;
  onLeaveRoom: () => void;
}

export const PhaseDecisionModals: React.FC<PhaseDecisionModalsProps> = React.memo(
  ({
    gameState,
    phase,
    ruleset,
    myPlayerId,
    isHost,
    isAnimating,
    players,
    activePlayer,
    board,
    currentCard,
    cardType,
    activeDebt,
    pendingRent,
    pendingForceAcquire,
    landedBuildMaxHouses,
    turnBuild,
    isManualBuildOpen,
    onCloseManualBuild,
    winReason,
    onAction,
    onOpenBuildManager,
    onRestartGame,
    onReturnToLobby,
    onLeaveRoom,
  }) => {
    const isMyTurn = activePlayer?.id === myPlayerId;
    const landedTile = activePlayer ? board[activePlayer.position] : null;
    const isGetRich = ruleset === 'Get Rich';

    return (
      <>
        {/* 1. Buy / Pass Unowned Property */}
        {!isAnimating &&
          phase === 'action' &&
          isMyTurn &&
          activePlayer &&
          landedTile &&
          landedTile.owner === null &&
          landedTile.price && (
            <div className="drawn-card-popup action-buy">
              {landedTile.color && (
                <div className={`popup-color-banner tile-group-${landedTile.color}`} />
              )}
              <div className="card-title-text">{landedTile.name}</div>
              {landedTile.type === 'property' && isGetRich && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: '0.72rem',
                    color: '#64748b',
                    fontWeight: 700,
                    marginBottom: 4,
                  }}
                >
                  <LandmarkIcon size={13} color="#d97706" />
                  <span>{getLandmarkName(landedTile.index)}</span>
                </div>
              )}
              <div className="popup-price-big">${landedTile.price}</div>
              <div className="popup-sub-note">
                Cash: <strong>${activePlayer.money.toLocaleString()}</strong>
              </div>
              <div className="popup-btn-row">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={activePlayer.money < landedTile.price}
                  onClick={() => onAction('buy-property')}
                >
                  Buy (${landedTile.price})
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onAction('pass-property')}
                >
                  {ruleset === 'Classic' ? 'Auction' : 'Pass'}
                </button>
              </div>
            </div>
          )}

        {/* 2. Chance / Community Chest Card */}
        {!isAnimating && phase === 'card_drawn' && currentCard && (
          <div
            className="drawn-card-popup"
            style={{ padding: 0, border: 'none', background: 'transparent', boxShadow: 'none' }}
          >
            <IllustratedCard
              variant={cardType === 'chest' ? 'chest' : 'chance'}
              cardAction={currentCard.action}
              title={cardType === 'chest' ? 'Community Chest' : 'Chance'}
              subtitle={activePlayer ? `Drawn by ${activePlayer.name}` : undefined}
              description={currentCard.text}
              botHoldDurationMs={activePlayer?.isBot ? 3000 : undefined}
              footer={
                isMyTurn ? (
                  <button
                    type="button"
                    className="btn-primary popup-full-btn"
                    onClick={() => onAction('ok-card')}
                  >
                    OK
                  </button>
                ) : (
                  <div className="popup-waiting">Waiting for {activePlayer?.name}...</div>
                )
              }
            />
          </div>
        )}

        {/* 3. Debt / Bankruptcy */}
        {!isAnimating && phase === 'bankrupt_decision' && isMyTurn && activePlayer && activeDebt && (
          <div className="drawn-card-popup danger">
            <div className="card-header-icon">
              <SirenIcon size={28} color="#dc2626" />
            </div>
            <div className="card-title-text">Insufficient Funds</div>
            <div className="popup-sub-note">
              Owed to{' '}
              <strong>
                {activeDebt.to === 'bank'
                  ? 'the Bank'
                  : players.find((p) => p.id === activeDebt.to)?.name ?? 'Opponent'}
              </strong>
              :
            </div>
            <div className="popup-price-big danger">${activeDebt.amountValue}</div>
            <div className="popup-sub-note">
              Cash: <strong>${activePlayer.money}</strong> · Raise{' '}
              <strong>${Math.max(0, activeDebt.amountValue - activePlayer.money)}</strong>
            </div>
            <div className="popup-btn-col">
              <button type="button" className="btn-primary" onClick={onOpenBuildManager}>
                <WrenchIcon size={15} /> Manage Properties
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  onAction('declare-bankruptcy');
                  sfx.playBankruptcy();
                }}
              >
                <SkullIcon size={15} /> Bankrupt
              </button>
            </div>
          </div>
        )}

        {/* 4. Get Rich: Festival Selector Top Banner */}
        {!isAnimating && phase === 'festival_selection' && isMyTurn && (
          <div className="floating-selector-banner amber">
            <div className="fsb-title">
              <PartyIcon size={16} /> Festival (×2 Rent)
            </div>
            <div className="fsb-desc">
              Pick an unmortgaged property to <strong>double rent for 3 turns</strong>.
            </div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onAction('festival-skip')}
            >
              Skip
            </button>
          </div>
        )}
        {!isAnimating && phase === 'festival_selection' && !isMyTurn && (
          <div className="drawn-card-popup amber">
            <div className="card-header-icon">
              <PartyIcon size={28} color="#f59e0b" />
            </div>
            <div className="card-title-text">Festival</div>
            <div className="popup-waiting">{activePlayer?.name} is picking a property...</div>
          </div>
        )}

        {/* 5. Get Rich: Airport Selector Top Banner */}
        {!isAnimating && phase === 'airport_selection' && isMyTurn && activePlayer && (
          <div className="floating-selector-banner sky">
            <div className="fsb-title">
              <PlaneIcon size={16} /> Airport ($100)
            </div>
            <div className="fsb-desc">
              Pick any tile to fly there for <strong>$100</strong>. (Cash: $
              {activePlayer.money.toLocaleString()})
            </div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onAction('airport-skip')}
            >
              Stay
            </button>
          </div>
        )}
        {!isAnimating && phase === 'airport_selection' && !isMyTurn && (
          <div className="drawn-card-popup sky">
            <div className="card-header-icon">
              <PlaneIcon size={28} color="#0284c7" />
            </div>
            <div className="card-title-text">Airport</div>
            <div className="popup-waiting">{activePlayer?.name} is picking a destination...</div>
          </div>
        )}

        {/* 6. Get Rich: Angel Card — Skip Rent */}
        {!isAnimating && phase === 'use_angel_rent' && isMyTurn && pendingRent && (
          <div
            className="drawn-card-popup"
            style={{ padding: 0, border: 'none', background: 'transparent', boxShadow: 'none' }}
          >
            <IllustratedCard
              variant="angel"
              title="Angel Card"
              subtitle="Waive Rent"
              description={`Skip paying $${pendingRent.amount} rent?`}
              footer={
                <div className="popup-btn-row">
                  <button
                    type="button"
                    className="btn-purple"
                    onClick={() => onAction('use-angel-rent')}
                  >
                    <AngelIcon size={15} /> Use Angel
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => onAction('decline-angel-rent')}
                  >
                    Pay ${pendingRent.amount}
                  </button>
                </div>
              }
            />
          </div>
        )}

        {/* 7. Get Rich: Angel Card — Block Force Acquisition (shown to OWNER!) */}
        {!isAnimating &&
          phase === 'use_angel_force' &&
          pendingForceAcquire &&
          (() => {
            const tile = board[pendingForceAcquire.tileIndex];
            if (!tile) return null;
            const isOwner = tile.owner === myPlayerId;
            const acquirerName =
              players.find((p) => p.id === pendingForceAcquire.byId)?.name ?? 'Opponent';
            const ownerName = players.find((p) => p.id === tile.owner)?.name ?? 'Owner';

            if (isOwner) {
              return (
                <div
                  className="drawn-card-popup"
                  style={{ padding: 0, border: 'none', background: 'transparent', boxShadow: 'none' }}
                >
                  <IllustratedCard
                    variant="angel"
                    title="Angel Defense"
                    subtitle={`Protect ${tile.name}`}
                    description={`${acquirerName} can acquire ${tile.name} for $${pendingForceAcquire.worth}. Block with Angel Card?`}
                    footer={
                      <div className="popup-btn-row">
                        <button
                          type="button"
                          className="btn-purple"
                          onClick={() => onAction('use-angel-force')}
                        >
                          <AngelIcon size={15} /> Block
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => onAction('decline-angel-force')}
                        >
                          Allow
                        </button>
                      </div>
                    }
                  />
                </div>
              );
            }
            return (
              <div className="drawn-card-popup purple">
                <div className="card-header-icon">
                  <AngelIcon size={28} color="#8b5cf6" />
                </div>
                <div className="card-title-text">Angel Defense</div>
                <div className="popup-waiting">
                  Waiting for <strong>{ownerName}</strong>...
                </div>
              </div>
            );
          })()}

        {/* 8. Get Rich: Force Acquire Decision (Hostile Takeover Card) */}
        {!isAnimating &&
          phase === 'force_acquire_decision' &&
          pendingForceAcquire &&
          (() => {
            const tile = board[pendingForceAcquire.tileIndex];
            if (!tile) return null;
            const isAcquirer = pendingForceAcquire.byId === myPlayerId;
            const prevOwner = players.find((p) => p.id === tile.owner) ?? null;
            const prevOwnerName = prevOwner?.name ?? 'Owner';
            const cashAfter = (activePlayer?.money ?? 0) - pendingForceAcquire.worth;
            const landmarkName = tile.type === 'property' ? getLandmarkName(tile.index) : '';

            if (isAcquirer) {
              return (
                <div
                  className="drawn-card-popup danger"
                  style={{
                    width: 360,
                    borderWidth: 3,
                    background: 'linear-gradient(180deg, #fff1f2 0%, #ffffff 34%)',
                  }}
                >
                  {tile.color && (
                    <div className={`popup-color-banner tile-group-${tile.color}`} />
                  )}
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      background: '#dc2626',
                      color: '#ffffff',
                      fontSize: '0.66rem',
                      fontWeight: 900,
                      letterSpacing: '0.8px',
                      padding: '3px 10px',
                      borderRadius: 999,
                      marginBottom: 8,
                    }}
                  >
                    <ZapIcon size={12} /> Takeover · 2×
                  </div>

                  <div className="card-title-text" style={{ marginBottom: 4 }}>
                    Acquire {tile.name}?
                  </div>

                  {tile.type === 'property' && (
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        fontSize: '0.72rem',
                        color: '#64748b',
                        fontWeight: 700,
                        marginBottom: 6,
                      }}
                    >
                      <LandmarkIcon size={13} color="#d97706" />
                      <span>{landmarkName}</span>
                    </div>
                  )}

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: 10,
                      padding: '6px 10px',
                      marginBottom: 8,
                      fontSize: '0.78rem',
                    }}
                  >
                    {prevOwner && <AvatarSVG config={prevOwner.avatar} size={24} />}
                    <span>
                      Owner: <strong>{prevOwnerName}</strong>
                    </span>
                  </div>

                  <div className="popup-price-big danger" style={{ margin: '4px 0' }}>
                    ${pendingForceAcquire.worth.toLocaleString()}
                  </div>

                  <div className="popup-sub-note" style={{ marginBottom: 10 }}>
                    Cash After:{' '}
                    <strong style={{ color: cashAfter >= 0 ? '#059669' : '#dc2626' }}>
                      ${cashAfter.toLocaleString()}
                    </strong>
                  </div>

                  {tile.type === 'property' && tile.houses === 3 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
                        border: '1.5px solid #f59e0b',
                        color: '#92400e',
                        borderRadius: 10,
                        padding: '7px 10px',
                        fontSize: '0.74rem',
                        fontWeight: 900,
                        marginBottom: 12,
                        boxShadow: '0 0 14px rgba(245, 158, 11, 0.35)',
                      }}
                    >
                      <SparklesIcon size={14} /> Landmark Unlocked Next
                    </div>
                  )}

                  <div className="popup-btn-row">
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={cashAfter < 0}
                      onClick={() => onAction('force-acquire')}
                    >
                      Acquire
                    </button>
                    <button
                      type="button"
                      className="btn-blue"
                      onClick={() => onAction('decline-force-acquire')}
                    >
                      Pass
                    </button>
                  </div>
                </div>
              );
            }
            return (
              <div className="drawn-card-popup danger">
                <div className="card-header-icon">
                  <ZapIcon size={28} color="#dc2626" />
                </div>
                <div className="card-title-text">Takeover</div>
                <div className="popup-waiting">
                  {activePlayer?.name} is deciding on {tile.name}...
                </div>
              </div>
            );
          })()}

        {/* 9. Get Rich: Landed Instant Build */}
        {!isAnimating &&
          isMyTurn &&
          activePlayer &&
          landedTile?.type === 'property' &&
          !landedTile.mortgaged &&
          landedTile.owner === myPlayerId &&
          (phase === 'landed_build' ||
            (isManualBuildOpen &&
              turnBuild?.kind === 'landed' &&
              activePlayer.position === turnBuild.tileIndex)) &&
          (() => {
            const tiers = isGetRich ? [1, 2, 3, 4] : [1, 2, 3, 4, 5];
            const landmarkTarget = getLandmarkLevel(ruleset);
            const effectiveMaxHouses =
              turnBuild?.kind === 'landed' ? turnBuild.maxHouses : landedBuildMaxHouses;
            const landmarkName = getLandmarkName(landedTile.index);
            const currentTierText = isLandmarkTier(landedTile.houses, ruleset)
              ? isGetRich
                ? `${landmarkName} Landmark`
                : 'Hotel'
              : isGetRich
              ? landedTile.houses === 0
                ? 'Vacant'
                : landedTile.houses === 1
                ? 'Villa (1/3)'
                : landedTile.houses === 2
                ? 'Building (2/3)'
                : 'Hotel (3/3)'
              : `${landedTile.houses} House(s)`;

            return (
              <div className="drawn-card-popup sky" style={{ width: 365 }}>
                <div className="card-title-text">
                  <BuildingIcon size={18} /> Upgrade
                </div>
                {isGetRich && (
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: '0.72rem',
                      color: '#64748b',
                      fontWeight: 700,
                      marginBottom: 4,
                    }}
                  >
                    <LandmarkIcon size={13} color="#d97706" />
                    <span>{landmarkName}</span>
                  </div>
                )}
                <div className="popup-sub-note">
                  <strong>{landedTile.name}</strong> · <strong>{currentTierText}</strong> · $
                  {landedTile.housePrice}/tier · Cash:{' '}
                  <strong>${activePlayer.money.toLocaleString()}</strong>
                </div>

                <div className="landed-build-list">
                  {tiers.map((target) => {
                    const isLandmark = target === landmarkTarget;
                    const already = landedTile.houses >= target;
                    const allowed = target <= effectiveMaxHouses;
                    const countNeeded = target - landedTile.houses;
                    const cost = countNeeded * (landedTile.housePrice ?? 0);
                    const prevTierReq = landmarkTarget - 1;
                    const canClick =
                      !isAnimating &&
                      !already &&
                      allowed &&
                      activePlayer.money >= cost &&
                      (!isLandmark ||
                        (landedTile.houses === prevTierReq &&
                          effectiveMaxHouses === landmarkTarget));

                    const reason = already
                      ? 'Built'
                      : isLandmark && effectiveMaxHouses < landmarkTarget
                      ? 'Revisit to unlock'
                      : !allowed
                      ? 'Revisit to unlock'
                      : activePlayer.money < cost
                      ? `Need $${cost}`
                      : isLandmark && landedTile.houses < prevTierReq
                      ? 'Build Hotel first'
                      : '';

                    const label = isGetRich
                      ? target === 1
                        ? 'Villa'
                        : target === 2
                        ? 'Building'
                        : target === 3
                        ? 'Hotel'
                        : `${landmarkName} Landmark`
                      : isLandmark
                      ? 'Hotel'
                      : `${target} House${target > 1 ? 's' : ''}`;

                    return (
                      <button
                        key={target}
                        type="button"
                        disabled={!canClick}
                        className={`landed-build-option ${isLandmark ? 'hotel' : ''}`}
                        onClick={() => {
                          onAction('landed-build', {
                            tileIndex: landedTile.index,
                            count: countNeeded,
                          });
                          sfx.playUpgrade();
                        }}
                      >
                        <span>{label}</span>
                        <strong>{canClick ? `+$${cost}` : reason}</strong>
                      </button>
                    );
                  })}
                </div>

                <div className="popup-btn-row" style={{ marginTop: 8 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={isAnimating}
                    onClick={() => {
                      onCloseManualBuild();
                      if (phase === 'landed_build') onAction('landed-build-done');
                      onOpenBuildManager();
                    }}
                  >
                    <BuildingIcon size={14} /> Properties
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={isAnimating}
                    onClick={() => {
                      onCloseManualBuild();
                      if (phase === 'landed_build') onAction('landed-build-done');
                    }}
                  >
                    Done
                  </button>
                </div>
              </div>
            );
          })()}

        {/* 10. Get Rich: Exact GO Landing Free Build Select */}
        {!isAnimating &&
          isMyTurn &&
          activePlayer &&
          (phase === 'go_build_select' ||
            (isManualBuildOpen && turnBuild?.kind === 'go' && !turnBuild.usedGoBuild)) &&
          (() => {
            const landmarkLevel = getLandmarkLevel(ruleset);
            const buildable = board.filter(
              (t) =>
                t.type === 'property' &&
                t.owner === myPlayerId &&
                t.houses < landmarkLevel &&
                !t.mortgaged
            );
            return (
              <div className="modal-backdrop">
                <div className="go-bonus-card">
                  <h3>
                    <CrosshairIcon size={18} /> GO Bonus
                  </h3>
                  <p>
                    Upgrade one property at standard cost. (Cash: $
                    {activePlayer.money.toLocaleString()})
                  </p>
                  <div className="go-bonus-list">
                    {buildable.length === 0 ? (
                      <div className="muted-note" style={{ padding: 12 }}>
                        No eligible properties.
                      </div>
                    ) : (
                      buildable.map((prop) => {
                        const cost = prop.housePrice ?? 50;
                        const afford = activePlayer.money >= cost;
                        const nextIsLandmark = prop.houses === landmarkLevel - 1;
                        const curStatus = isGetRich
                          ? prop.houses === 0
                            ? 'Vacant'
                            : prop.houses === 1
                            ? 'Villa (1/3)'
                            : prop.houses === 2
                            ? 'Building (2/3)'
                            : 'Hotel (3/3)'
                          : `${prop.houses} Houses`;
                        return (
                          <div key={prop.index} className="go-bonus-row">
                            <div>
                              <strong>{prop.name}</strong>
                              <span>
                                {curStatus} · ${cost}
                              </span>
                            </div>
                            <button
                              type="button"
                              className="btn-primary mini"
                              disabled={!afford}
                              onClick={() => {
                                onCloseManualBuild();
                                onAction('go-build', prop.index);
                                sfx.playUpgrade();
                              }}
                            >
                              {nextIsLandmark
                                ? isGetRich
                                  ? 'Landmark'
                                  : 'Hotel'
                                : isGetRich
                                ? '+1 Tier'
                                : '+1 House'}
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                  <div className="popup-btn-row" style={{ marginTop: 8 }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        onCloseManualBuild();
                        if (phase === 'go_build_select') onAction('go-build-skip');
                        onOpenBuildManager();
                      }}
                    >
                      <BuildingIcon size={14} /> Properties
                    </button>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => {
                        onCloseManualBuild();
                        if (phase === 'go_build_select') onAction('go-build-skip');
                      }}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

        {/* 11. Game Over Podium */}
        {gameState === 'gameover' && (
          <div className="modal-backdrop gameover">
            <div
              className="gameover-podium-card"
              style={{
                border: '3px solid #fbbf24',
                background: 'linear-gradient(180deg, #fffbeb 0%, #ffffff 28%)',
              }}
            >
              <div style={{ lineHeight: 1, marginBottom: 4 }}>
                <TrophyIcon size={34} color="#f59e0b" />
              </div>
              <h2 style={{ margin: '0 0 8px', fontWeight: 900 }}>Game Over</h2>
              {winReason && <div className="gameover-reason">{winReason}</div>}

              <div className="gameover-rankings">
                {[...players]
                  .sort((a, b) => (a.finishRank ?? 99) - (b.finishRank ?? 99))
                  .map((p) => (
                    <div
                      key={p.id}
                      className={`podium-row ${p.finishRank === 1 ? 'winner' : ''}`}
                      style={
                        p.finishRank === 1
                          ? { boxShadow: '0 6px 18px rgba(234, 179, 8, 0.25)' }
                          : undefined
                      }
                    >
                      <span className="podium-rank">
                        <RankMedalIcon rank={p.finishRank ?? 4} size={18} />
                      </span>
                      <AvatarSVG config={p.avatar} size={36} />
                      <div className="podium-info">
                        <strong>
                          {p.name} {p.id === myPlayerId ? '(You)' : ''}
                        </strong>
                        <span>
                          Cash ${p.money.toLocaleString()} · Worth $
                          {p.netWorth.toLocaleString()}
                        </span>
                      </div>
                      {p.bankrupt && <span className="bankrupt-pill">Bankrupt</span>}
                    </div>
                  ))}
              </div>

              <div className="gameover-actions">
                {isHost && (
                  <>
                    <button type="button" className="btn-primary" onClick={onRestartGame}>
                      <DicesIcon size={15} /> Play Again
                    </button>
                    <button type="button" className="btn-blue" onClick={onReturnToLobby}>
                      <SettingsIcon size={15} /> Lobby
                    </button>
                  </>
                )}
                <button type="button" className="btn-secondary" onClick={onLeaveRoom}>
                  Leave
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }
);
