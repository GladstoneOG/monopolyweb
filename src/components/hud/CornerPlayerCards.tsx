// src/components/hud/CornerPlayerCards.tsx
import React, { useMemo } from 'react';
import type { PlayerState, Ruleset } from '../../engine/types';
import { getPlayerColor } from '../../utils/boardGeometry';
import { AvatarSVG } from '../shared/AvatarCreator';
import {
  HandshakeIcon,
  RankMedalIcon,
  SirenIcon,
  WifiOffIcon,
  WrenchIcon,
  ZapIcon,
} from '../shared/GameIcons';
import { MiniSpecialCardIcon } from '../shared/IllustratedCard';
import { AnimatedCashBadge } from './AnimatedCashBadge';

interface CornerPlayerCardsProps {
  players: readonly PlayerState[];
  turnIndex: number;
  myPlayerId: string;
  ruleset: Ruleset;
  isFrozen: boolean;
  onSelectPlayer: (playerId: string) => void;
}

export const CornerPlayerCards: React.FC<CornerPlayerCardsProps> = React.memo(
  ({ players, turnIndex, myPlayerId, ruleset, isFrozen, onSelectPlayer }) => {
    const ranks = useMemo(() => {
      const sorted = [...players].sort((a, b) => {
        if (a.bankrupt && !b.bankrupt) return 1;
        if (!a.bankrupt && b.bankrupt) return -1;
        return b.netWorth - a.netWorth;
      });
      const map: Record<string, number> = {};
      let r = 1;
      for (const p of sorted) {
        map[p.id] = p.bankrupt ? players.length : r++;
      }
      return map;
    }, [players]);

    const cornerClasses = ['top-right', 'bottom-right', 'bottom-left', 'top-left'];

    return (
      <div className="monopoly-corner-cards">
        {players.map((p, idx) => {
          const color = getPlayerColor(players, p.id);
          const isActive = idx === turnIndex;
          const rank = ranks[p.id] ?? idx + 1;

          const hasCards =
            p.getOutOfJailCards > 0 ||
            (ruleset === 'Get Rich' && (p.oddEvenCards > 0 || p.angelCards > 0));

          return (
            <div
              key={p.id}
              className={`corner-card ${cornerClasses[idx % 4]} ${
                isActive ? 'active-turn' : ''
              } ${p.bankrupt ? 'bankrupt-player' : ''}`}
              style={{
                borderLeft: `6px solid ${color}`,
                ['--turn-player-color' as string]: color,
              }}
              onClick={() => onSelectPlayer(p.id)}
            >
              <div
                className={`corner-rank-badge rank-${rank}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
              >
                <RankMedalIcon rank={rank} size={12} />
                <span>#{rank}</span>
              </div>

              {isActive && !p.bankrupt && (
                <div className="corner-turn-pill">
                  <span className="corner-turn-dot" />
                  <ZapIcon size={11} />
                  <span>{p.id === myPlayerId ? 'YOUR TURN' : 'TURN'}</span>
                </div>
              )}

              <div
                className="corner-avatar-wrapper"
                style={{
                  borderColor: isActive ? '#fbbf24' : color,
                  boxShadow: isActive
                    ? `0 0 0 2px ${color}, 0 4px 12px rgba(251, 191, 36, 0.5)`
                    : `0 3px 8px rgba(0,0,0,0.16), 0 0 8px ${color}66`,
                }}
              >
                <AvatarSVG config={p.avatar} size={34} />
              </div>

              <div className="corner-card-details">
                <div className="corner-card-name">
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.name} {p.id === myPlayerId ? '(You)' : ''}
                  </span>
                  {p.status === 'managing' && (
                    <span
                      className="corner-status-pill managing"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
                    >
                      <WrenchIcon size={10} /> Managing
                    </span>
                  )}
                  {p.status === 'trading' && (
                    <span
                      className="corner-status-pill trading"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
                    >
                      <HandshakeIcon size={10} /> Trading
                    </span>
                  )}
                  {p.disconnected && (
                    <span
                      className="corner-status-pill offline"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
                    >
                      <WifiOffIcon size={10} /> Offline
                    </span>
                  )}
                </div>

                <AnimatedCashBadge money={p.money} isFrozen={isFrozen} />

                <div className="corner-card-worth">
                  Worth: ${p.netWorth.toLocaleString()}
                </div>

                {(p.inJail || hasCards) && (
                  <div className="corner-card-badges" style={{ alignItems: 'center' }}>
                    {p.inJail && (
                      <span
                        className="jail-badge"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
                      >
                        <SirenIcon size={10} /> JAIL
                      </span>
                    )}

                    {p.getOutOfJailCards > 0 && (
                      <span
                        title="Get Out of Jail Free"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                          background: 'rgba(245, 158, 11, 0.16)',
                          border: '1px solid rgba(245, 158, 11, 0.5)',
                          borderRadius: 6,
                          padding: '1px 5px',
                          fontSize: '0.62rem',
                          fontWeight: 900,
                          color: '#92400e',
                        }}
                      >
                        <MiniSpecialCardIcon type="jail_free" />
                        <span>×{p.getOutOfJailCards}</span>
                      </span>
                    )}

                    {ruleset === 'Get Rich' && p.oddEvenCards > 0 && (
                      <span
                        title="Odd/Even Dice Card"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                          background: 'rgba(124, 58, 237, 0.14)',
                          border: '1px solid rgba(124, 58, 237, 0.45)',
                          borderRadius: 6,
                          padding: '1px 5px',
                          fontSize: '0.62rem',
                          fontWeight: 900,
                          color: '#5b21b6',
                        }}
                      >
                        <MiniSpecialCardIcon type="odd_even" />
                        <span>×{p.oddEvenCards}</span>
                      </span>
                    )}

                    {ruleset === 'Get Rich' && p.angelCards > 0 && (
                      <span
                        title="Angel Protection Card"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                          background: 'rgba(16, 185, 129, 0.15)',
                          border: '1px solid rgba(16, 185, 129, 0.45)',
                          borderRadius: 6,
                          padding: '1px 5px',
                          fontSize: '0.62rem',
                          fontWeight: 900,
                          color: '#065f46',
                        }}
                      >
                        <MiniSpecialCardIcon type="angel" />
                        <span>×{p.angelCards}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);
