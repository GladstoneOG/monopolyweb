// src/components/modals/DeedModal.tsx
import React from 'react';
import {
  calculateForceAcquireWorth,
  calculateTileRent,
  getGetRichRentMultiplier,
  getPropertyRentSchedule,
  isLandmarkTier,
  ownsMonopoly,
} from '../../engine/rent';
import type { PlayerState, Ruleset, TileState } from '../../engine/types';
import { getLandmarkName } from '../board/CityLandmarks';
import { AvatarSVG } from '../shared/AvatarCreator';
import {
  CrownIcon,
  HandshakeIcon,
  LandmarkIcon,
  PalmIcon,
  PartyIcon,
  ShieldIcon,
  TrainIcon,
  WavesIcon,
  ZapIcon,
} from '../shared/GameIcons';

interface DeedModalProps {
  tile: TileState | null;
  board: readonly TileState[];
  players: readonly PlayerState[];
  dice: [number, number];
  myPlayerId: string;
  isMyTurn: boolean;
  ruleset?: Ruleset;
  canBuildNow?: boolean;
  onOpenBuild?: () => void;
  onClose: () => void;
  onProposeTrade: (ownerId: string, tileIndex: number) => void;
}

export const DeedModal: React.FC<DeedModalProps> = React.memo(
  ({
    tile,
    board,
    players,
    dice,
    myPlayerId,
    isMyTurn,
    ruleset = 'Get Rich',
    canBuildNow,
    onOpenBuild,
    onClose,
    onProposeTrade,
  }) => {
    if (!tile) return null;

    const isGetRich = ruleset === 'Get Rich';
    const isProp = tile.type === 'property';
    const isRail = tile.type === 'railroad';
    const isUtil = tile.type === 'utility';
    const diceSum = dice[0] + dice[1];
    const currentRent = calculateTileRent(tile, board, diceSum, false, ruleset);
    const schedule = isProp ? getPropertyRentSchedule(tile) : null;
    const isMono = isProp && tile.owner ? ownsMonopoly(board, tile.color, tile.owner) : false;
    const owner = tile.owner ? players.find((p) => p.id === tile.owner) : null;
    const isLandmark = isLandmarkTier(tile.houses, ruleset);
    const landmarkName = isProp ? getLandmarkName(tile.index) : '';
    const forceAcquireCost = calculateForceAcquireWorth(tile);
    const mult = getGetRichRentMultiplier(tile, board, ruleset);

    const getRichTierLabels = ['Villa', 'Building', 'Hotel'] as const;

    return (
      <div className="modal-backdrop" onClick={onClose}>
        <div className="deed-card-modal" onClick={(e) => e.stopPropagation()}>
          <div className="deed-card-layout">
            {/* Left column: Title Deed */}
            <div className="deed-left-col">
              {isProp && (
                <div className="deed-header">
                  <div className={`deed-header-color tile-group-${tile.color}`} />
                  <span className="deed-title">{tile.name}</span>
                </div>
              )}
              {isRail && (
                <div className="deed-header special">
                  <span className="deed-special-emoji">
                    <TrainIcon size={22} />
                  </span>
                  <div className="deed-title">{tile.name}</div>
                </div>
              )}
              {isUtil && (
                <div className="deed-header special">
                  <span className="deed-special-emoji">
                    {tile.name.toLowerCase().includes('bali') ? (
                      <PalmIcon size={22} />
                    ) : (
                      <WavesIcon size={22} />
                    )}
                  </span>
                  <div className="deed-title">{tile.name}</div>
                </div>
              )}

              <div className="deed-rents">
                {isProp && schedule && (
                  <>
                    <div
                      className={
                        tile.owner && !tile.mortgaged && tile.houses === 0 && !isMono
                          ? 'active-row'
                          : ''
                      }
                    >
                      <span>Base Rent</span>
                      <strong>${schedule.base}</strong>
                    </div>
                    <div
                      className={
                        tile.owner && !tile.mortgaged && tile.houses === 0 && isMono
                          ? 'active-row'
                          : ''
                      }
                    >
                      <span>With Monopoly</span>
                      <strong>${schedule.monopoly}</strong>
                    </div>

                    {isGetRich ? (
                      <>
                        {[0, 1, 2].map((idx) => (
                          <div
                            key={idx}
                            className={
                              tile.owner && !tile.mortgaged && tile.houses === idx + 1
                                ? 'active-row'
                                : ''
                            }
                          >
                            <span>{getRichTierLabels[idx]}</span>
                            <strong>${schedule.houses[idx]}</strong>
                          </div>
                        ))}
                        <div
                          className={
                            tile.owner && !tile.mortgaged && isLandmark ? 'active-row' : ''
                          }
                        >
                          <span>
                            <LandmarkIcon size={13} /> Landmark ({landmarkName}) ×2
                          </span>
                          <strong>${schedule.houses[2] * 2}</strong>
                        </div>
                      </>
                    ) : (
                      <>
                        {schedule.houses.map((val, idx) => (
                          <div
                            key={idx}
                            className={
                              tile.owner && !tile.mortgaged && tile.houses === idx + 1
                                ? 'active-row'
                                : ''
                            }
                          >
                            <span>
                              With {idx + 1} House{idx > 0 ? 's' : ''}
                            </span>
                            <strong>${val}</strong>
                          </div>
                        ))}
                        <div
                          className={
                            tile.owner && !tile.mortgaged && isLandmark ? 'active-row' : ''
                          }
                        >
                          <span>With Hotel</span>
                          <strong>${schedule.hotel}</strong>
                        </div>
                      </>
                    )}

                    <div className="deed-divider" />
                    <div>
                      <span>Purchase Price</span>
                      <strong>${tile.price}</strong>
                    </div>
                    <div>
                      <span>{isGetRich ? 'Building Cost' : 'House Cost'}</span>
                      <strong>${tile.housePrice}</strong>
                    </div>
                    <div>
                      <span>Mortgage Value</span>
                      <strong>${tile.mortgageValue}</strong>
                    </div>
                  </>
                )}

                {isRail && (
                  <>
                    <div>
                      <span>1 Railroad</span>
                      <strong>$25</strong>
                    </div>
                    <div>
                      <span>2 Railroads</span>
                      <strong>$50</strong>
                    </div>
                    <div>
                      <span>3 Railroads</span>
                      <strong>$100</strong>
                    </div>
                    <div>
                      <span>4 Railroads</span>
                      <strong>$200</strong>
                    </div>
                    <div className="deed-divider" />
                    <div>
                      <span>Purchase Price</span>
                      <strong>${tile.price}</strong>
                    </div>
                    <div>
                      <span>Mortgage Value</span>
                      <strong>${tile.mortgageValue}</strong>
                    </div>
                  </>
                )}

                {isUtil && (
                  <>
                    <p className="deed-note">1 Tourist Spot: 4× dice sum.</p>
                    <p className="deed-note">2 Tourist Spots: 10× dice sum.</p>
                    <div className="deed-divider" />
                    <div>
                      <span>Purchase Price</span>
                      <strong>${tile.price}</strong>
                    </div>
                    <div>
                      <span>Mortgage Value</span>
                      <strong>${tile.mortgageValue}</strong>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Right column: Live Status */}
            <div className="deed-right-col">
              <div>
                <h3 className="deed-status-heading">Status</h3>

                {isProp && isGetRich && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      background: isLandmark
                        ? 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)'
                        : '#f8fafc',
                      border: isLandmark ? '1.5px solid #f59e0b' : '1px solid #e2e8f0',
                      borderRadius: 10,
                      padding: '8px 10px',
                      marginBottom: 10,
                    }}
                  >
                    <LandmarkIcon size={18} color={isLandmark ? '#b45309' : '#64748b'} />
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: '0.8rem', color: '#0f172a', display: 'block' }}>
                        Landmark: {landmarkName}
                      </strong>
                      <div style={{ fontSize: '0.68rem', color: '#475569' }}>
                        {isLandmark ? 'Built' : `Tier ${tile.houses}/3 · Revisit at Hotel`}
                      </div>
                    </div>
                  </div>
                )}

                <div className="deed-status-box">
                  <span className="deed-status-label">Owner</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                    {owner && <AvatarSVG config={owner.avatar} size={24} />}
                    <strong>{owner ? owner.name : 'Unowned'}</strong>
                  </div>
                  {tile.mortgaged && <span className="mortgaged-pill">MORTGAGED</span>}
                </div>

                {tile.owner && (
                  <div className={`deed-rent-banner ${tile.mortgaged ? 'mortgaged' : ''}`}>
                    <span>Active Rent{!tile.mortgaged && mult.total > 1 ? ` · ×${mult.total}` : ''}</span>
                    <strong>${currentRent.toLocaleString()}</strong>
                  </div>
                )}

                {isProp && isGetRich && (
                  <div
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: 10,
                      padding: '7px 9px',
                      marginBottom: 10,
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.64rem',
                        fontWeight: 900,
                        textTransform: 'uppercase',
                        color: '#64748b',
                        marginBottom: 5,
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>Rent Stack (Max ×8)</span>
                      <span style={{ color: mult.total > 1 ? '#b45309' : '#64748b' }}>
                        {mult.total}× Active
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      {[
                        { label: 'Landmark ×2', active: mult.hasLandmark, icon: <LandmarkIcon size={11} /> },
                        { label: 'Monopoly ×2', active: mult.hasMonopoly, icon: <CrownIcon size={11} /> },
                        { label: 'Festival ×2', active: mult.hasFestival, icon: <PartyIcon size={11} /> },
                      ].map((item) => (
                        <span
                          key={item.label}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: '0.67rem',
                            fontWeight: 800,
                            padding: '2px 7px',
                            borderRadius: 999,
                            background: item.active ? '#fef3c7' : '#e2e8f0',
                            color: item.active ? '#92400e' : '#64748b',
                            border: item.active ? '1px solid #f59e0b' : '1px solid transparent',
                          }}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {isGetRich && isProp && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      background: isLandmark ? '#ecfdf5' : '#fef2f2',
                      border: isLandmark ? '1px solid #10b981' : '1px solid #fecaca',
                      borderRadius: 10,
                      padding: '8px 10px',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      color: isLandmark ? '#047857' : '#b91c1c',
                      marginBottom: 10,
                    }}
                  >
                    {isLandmark ? (
                      <>
                        <ShieldIcon size={14} /> Immune to Takeover
                      </>
                    ) : (
                      <>
                        <ZapIcon size={14} /> Takeover: ${forceAcquireCost.toLocaleString()}
                      </>
                    )}
                  </div>
                )}

                {tile.festivalTurns > 0 && !tile.mortgaged && (
                  <div className="deed-festival-note">
                    <CrownIcon size={14} /> Festival ×2 ({tile.festivalTurns}T)
                  </div>
                )}
              </div>

              <div className="deed-actions">
                {canBuildNow && onOpenBuild && (
                  <button type="button" className="btn-gold" onClick={onOpenBuild}>
                    <LandmarkIcon size={15} /> Build
                  </button>
                )}
                {owner && owner.id !== myPlayerId && (
                  <button
                    type="button"
                    className="btn-gold"
                    disabled={!isMyTurn}
                    title={!isMyTurn ? 'Available on your turn' : undefined}
                    onClick={() => onProposeTrade(owner.id, tile.index)}
                  >
                    <HandshakeIcon size={15} /> Trade
                  </button>
                )}
                <button type="button" className="btn-primary" onClick={onClose}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
