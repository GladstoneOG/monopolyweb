// src/components/modals/AuctionModal.tsx
import React from 'react';
import { getPropertyRentSchedule } from '../../engine/rent';
import type {
  AuctionState,
  MonopolyActionType,
  PlayerState,
  TileState,
} from '../../engine/types';
import { AvatarSVG } from '../shared/AvatarCreator';
import { ClockIcon, CrownIcon, HammerIcon, HotelIcon, ZapIcon } from '../shared/GameIcons';

interface AuctionModalProps {
  auctionState: AuctionState | null;
  board: readonly TileState[];
  players: readonly PlayerState[];
  myPlayerId: string;
  onAction: (action: MonopolyActionType, payload?: unknown) => void;
}

export const AuctionModal: React.FC<AuctionModalProps> = React.memo(
  ({ auctionState, board, players, myPlayerId, onAction }) => {
    if (!auctionState) return null;
    const tile = board[auctionState.tileIndex];
    if (!tile) return null;

    const activeBidderId = auctionState.bidders[auctionState.activeBidderIndex];
    const activeBidder = players.find((p) => p.id === activeBidderId);
    const isMyBid = activeBidderId === myPlayerId;
    const myPlayer = players.find((p) => p.id === myPlayerId);
    const highestBidderPlayer = auctionState.highestBidder
      ? players.find((p) => p.id === auctionState.highestBidder) ?? null
      : null;

    const bid10 = Math.max(10, auctionState.highestBid + 10);
    const bid50 = Math.max(10, auctionState.highestBid + 50);
    const schedule = tile.type === 'property' ? getPropertyRentSchedule(tile) : null;

    return (
      <div className="modal-backdrop">
        <div className="auction-modal-card" style={{ border: '2.5px solid #fbbf24' }}>
          <div className="auction-header">
            <h2 style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <HammerIcon size={20} /> Auction
            </h2>
            <p>Highest bid wins</p>
          </div>

          <div className="auction-summary">
            <div className="auction-tile-badge">
              {tile.color && (
                <div className={`auction-color-bar tile-group-${tile.color}`} />
              )}
              <strong>{tile.name}</strong>
              <span style={{ color: '#64748b', fontWeight: 700 }}>
                List: ${tile.price}
              </span>
            </div>
            <div className="auction-bid-readout">
              <span className="auction-bid-label">HIGHEST BID</span>
              <div className="auction-bid-value">
                ${auctionState.highestBid.toLocaleString()}
              </div>
              <div
                className="auction-leader"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: '#ecfdf5',
                  padding: '3px 10px',
                  borderRadius: 999,
                  fontSize: '0.76rem',
                  marginTop: 4,
                }}
              >
                {highestBidderPlayer && (
                  <AvatarSVG config={highestBidderPlayer.avatar} size={18} />
                )}
                <span>
                  Leader: <strong>{highestBidderPlayer?.name ?? 'None'}</strong>
                </span>
              </div>
            </div>
          </div>

          {schedule && (
            <div className="auction-rent-grid">
              <div>
                <span>Base</span>
                <strong>${schedule.base}</strong>
              </div>
              <div>
                <span>Monopoly</span>
                <strong>${schedule.monopoly}</strong>
              </div>
              <div>
                <span>1 House</span>
                <strong>${schedule.houses[0]}</strong>
              </div>
              <div>
                <span>2 Houses</span>
                <strong>${schedule.houses[1]}</strong>
              </div>
              <div>
                <span>3 Houses</span>
                <strong>${schedule.houses[2]}</strong>
              </div>
              <div>
                <span>4 Houses</span>
                <strong>${schedule.houses[3]}</strong>
              </div>
              <div className="hotel-cell">
                <span>
                  <HotelIcon size={12} /> Hotel
                </span>
                <strong>${schedule.hotel}</strong>
              </div>
            </div>
          )}

          <div className="auction-bidders-grid">
            {players
              .filter((p) => !p.bankrupt)
              .map((p) => {
                const stillIn = auctionState.bidders.includes(p.id);
                const isTurn = activeBidderId === p.id;
                const isLeader = auctionState.highestBidder === p.id;
                return (
                  <div
                    key={p.id}
                    className={`auction-bidder-card ${isTurn ? 'active' : ''} ${
                      !stillIn ? 'folded' : ''
                    }`}
                  >
                    <div className="auction-bidder-top">
                      <AvatarSVG config={p.avatar} size={24} />
                      <span
                        style={{
                          flex: 1,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {p.name}
                      </span>
                      {isLeader && (
                        <span title="Leader">
                          <CrownIcon size={14} color="#f59e0b" />
                        </span>
                      )}
                    </div>
                    <div className="auction-bidder-cash">
                      Cash: ${p.money.toLocaleString()}
                    </div>
                    {isTurn && stillIn && (
                      <span
                        style={{
                          display: 'inline-block',
                          marginTop: 3,
                          fontSize: '0.64rem',
                          fontWeight: 900,
                          color: '#047857',
                        }}
                      >
                        Bidding
                      </span>
                    )}
                    {!stillIn && <span className="folded-tag">Folded</span>}
                  </div>
                );
              })}
          </div>

          {isMyBid ? (
            <div className="auction-controls">
              <div className="auction-your-turn">
                <ZapIcon size={14} /> Your Bid
              </div>
              <div className="auction-bid-buttons">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!myPlayer || myPlayer.money < bid10}
                  onClick={() => onAction('auction-bid', { bid: bid10 })}
                >
                  Bid ${bid10.toLocaleString()}
                </button>
                <button
                  type="button"
                  className="btn-gold"
                  disabled={!myPlayer || myPlayer.money < bid50}
                  onClick={() => onAction('auction-bid', { bid: bid50 })}
                >
                  Bid ${bid50.toLocaleString()}
                </button>
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onAction('auction-pass')}
              >
                Pass
              </button>
            </div>
          ) : (
            <div className="auction-waiting">
              <ClockIcon size={14} /> Waiting for{' '}
              <strong>{activeBidder?.name ?? 'opponent'}</strong>
            </div>
          )}
        </div>
      </div>
    );
  }
);
