// src/components/lobby/LobbyScreen.tsx
import React, { useState } from 'react';
import type { GameRules, RoomState, Ruleset } from '../../engine/types';
import type { PeerLinkMode } from '../../net/protocol';
import { AvatarSVG } from '../shared/AvatarCreator';
import {
  AlertIcon,
  BotIcon,
  CasinoChipIcon,
  ChatIcon,
  CheckIcon,
  CloseIcon,
  CloudIcon,
  CopyIcon,
  CrosshairIcon,
  CrownIcon,
  DicesIcon,
  GlobeIcon,
  HammerIcon,
  LandmarkIcon,
  PartyIcon,
  PlaneIcon,
  RefreshIcon,
  ScaleIcon,
  SparklesIcon,
  TopHatIcon,
  TrophyIcon,
  ZapIcon,
} from '../shared/GameIcons';

interface LobbyScreenProps {
  room: RoomState;
  myPlayerId: string;
  isHost: boolean;
  isLocalOnly: boolean;
  connectionMode: PeerLinkMode;
  peerModes: Record<string, PeerLinkMode>;
  onUpdateRules: (partial: Partial<GameRules>) => void;
  onAddBot: () => void;
  onRemoveBot: (botId: string) => void;
  onKickPlayer: (playerId: string) => void;
  onToggleReady: () => void;
  onStartGame: () => void;
  onLeave: () => void;
  onToggleChat: () => void;
  unreadChat: number;
  errorMessage: string | null;
}

function renderLinkBadge(mode: PeerLinkMode): {
  icon: React.ReactNode;
  label: string;
  cls: string;
} {
  switch (mode) {
    case 'local':
      return { icon: <BotIcon size={12} />, label: 'Offline Solo', cls: 'badge-local' };
    case 'p2p-webrtc':
      return { icon: <ZapIcon size={12} />, label: 'P2P Direct', cls: 'badge-p2p' };
    case 'ws-relay':
      return { icon: <CloudIcon size={12} />, label: 'CF Relay', cls: 'badge-relay' };
    case 'connecting':
      return { icon: <RefreshIcon size={12} />, label: 'Connecting', cls: 'badge-connecting' };
    default:
      return { icon: <AlertIcon size={12} />, label: 'Disconnected', cls: 'badge-offline' };
  }
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  room,
  myPlayerId,
  isHost,
  isLocalOnly,
  connectionMode,
  peerModes,
  onUpdateRules,
  onAddBot,
  onRemoveBot,
  onKickPlayer,
  onToggleReady,
  onStartGame,
  onLeave,
  onToggleChat,
  unreadChat,
  errorMessage,
}) => {
  const [copied, setCopied] = useState(false);

  const me = room.players.find((p) => p.id === myPlayerId);
  const allHumansReady = room.players.every((p) => p.isHost || p.isBot || p.isReady);
  const canStart = isHost && room.players.length >= 2 && allHumansReady;
  const connBadge = renderLinkBadge(connectionMode);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="lobby-shell">
      <div className="lobby-card">
        <div className="lobby-header">
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: '0.68rem',
                fontWeight: 900,
                letterSpacing: '1.4px',
                textTransform: 'uppercase',
                color: '#fbbf24',
                marginBottom: 4,
              }}
            >
              <GlobeIcon size={12} /> Match Staging
            </div>
            <h1 className="lobby-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {room.rules.ruleset === 'Get Rich' ? (
                <>
                  <SparklesIcon size={20} /> Get Rich! World Tour
                </>
              ) : (
                <>
                  <TopHatIcon size={20} /> Classic Monopoly
                </>
              )}
            </h1>
            <div className="lobby-meta-row">
              {!isLocalOnly && (
                <button type="button" className="lobby-code-badge" onClick={copyCode}>
                  ROOM: <strong>{room.code}</strong>{' '}
                  {copied ? (
                    <>
                      <CheckIcon size={13} /> Copied
                    </>
                  ) : (
                    <CopyIcon size={13} />
                  )}
                </button>
              )}
              <span
                className={`conn-pill ${connBadge.cls}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                {connBadge.icon} {connBadge.label}
              </span>
            </div>
          </div>

          <div className="lobby-top-actions">
            <button type="button" className="btn-utility" onClick={onToggleChat}>
              <ChatIcon size={15} /> Chat {unreadChat > 0 ? `(${unreadChat})` : ''}
            </button>
            <button type="button" className="btn-secondary" onClick={onLeave}>
              Leave
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="menu-alert error">
            <AlertIcon size={15} /> {errorMessage}
          </div>
        )}

        <div className="lobby-body-grid">
          {/* Players Roster */}
          <div className="lobby-section">
            <div className="lobby-section-header">
              <h2>Players ({room.players.length}/4)</h2>
              {isHost && room.players.length < 4 && (
                <button type="button" className="btn-add-bot" onClick={onAddBot}>
                  + Add Bot
                </button>
              )}
            </div>

            <div className="lobby-players-list">
              {room.players.map((p, idx) => {
                const pMode = !p.isBot && p.id !== myPlayerId ? peerModes[p.id] : undefined;
                const slotColors = ['#3b82f6', '#10b981', '#ef4444', '#eab308'];
                return (
                  <div
                    key={p.id}
                    className={`lobby-player-card ${p.isHost ? 'host-border' : ''}`}
                    style={{ borderLeft: `5px solid ${slotColors[idx % 4]}` }}
                  >
                    <AvatarSVG config={p.avatar} size={46} />
                    <div className="lobby-player-info">
                      <div className="lobby-player-name">
                        {p.name} {p.id === myPlayerId ? '(You)' : ''}
                      </div>
                      <div className="lobby-player-tags">
                        {p.isHost && (
                          <span className="player-tag host">
                            <CrownIcon size={11} /> Host
                          </span>
                        )}
                        {p.isBot && (
                          <span className="player-tag bot">
                            <BotIcon size={11} /> Bot
                          </span>
                        )}
                        {!p.isHost && !p.isBot && (
                          <span className={`player-tag ${p.isReady ? 'ready' : 'waiting'}`}>
                            {p.isReady ? (
                              <>
                                <CheckIcon size={11} /> Ready
                              </>
                            ) : (
                              'Waiting'
                            )}
                          </span>
                        )}
                        {pMode && (
                          <span className="player-tag link">
                            {pMode === 'p2p-webrtc' ? (
                              <>
                                <ZapIcon size={11} /> P2P
                              </>
                            ) : pMode === 'ws-relay' ? (
                              <>
                                <CloudIcon size={11} /> Relay
                              </>
                            ) : (
                              <RefreshIcon size={11} />
                            )}
                          </span>
                        )}
                      </div>
                    </div>

                    {isHost && p.id !== myPlayerId && (
                      <button
                        type="button"
                        className="lobby-remove-btn"
                        onClick={() => (p.isBot ? onRemoveBot(p.id) : onKickPlayer(p.id))}
                        title={p.isBot ? 'Remove Bot' : 'Kick Player'}
                      >
                        <CloseIcon size={13} />
                      </button>
                    )}
                  </div>
                );
              })}

              {Array.from({ length: Math.max(0, 4 - room.players.length) }).map((_, i) => (
                <div key={`empty_${i}`} className="lobby-player-card empty-slot">
                  <span>Open Seat — invite or add bot</span>
                </div>
              ))}
            </div>
          </div>

          {/* Match Rules */}
          <div className="lobby-section">
            <div className="lobby-section-header">
              <h2>Settings</h2>
            </div>

            <div className="settings-list">
              <div className="settings-row">
                <label>Ruleset</label>
                {isHost ? (
                  <select
                    value={room.rules.ruleset}
                    onChange={(e) => onUpdateRules({ ruleset: e.target.value as Ruleset })}
                  >
                    <option value="Get Rich">Get Rich! World Tour</option>
                    <option value="Classic">Classic Monopoly</option>
                  </select>
                ) : (
                  <strong>{room.rules.ruleset}</strong>
                )}
              </div>

              <div className="settings-row">
                <label>Starting Cash</label>
                {isHost ? (
                  <select
                    value={room.rules.startingCash}
                    onChange={(e) => onUpdateRules({ startingCash: Number(e.target.value) })}
                  >
                    <option value={1500}>$1,500</option>
                    <option value={2000}>$2,000</option>
                    <option value={2500}>$2,500</option>
                    <option value={3000}>$3,000</option>
                    <option value={5000}>$5,000</option>
                    <option value={10000}>$10,000</option>
                  </select>
                ) : (
                  <strong>${room.rules.startingCash.toLocaleString()}</strong>
                )}
              </div>

              <div className="settings-row">
                <label>Turn Limit</label>
                {isHost ? (
                  <select
                    value={room.rules.turnLimit}
                    onChange={(e) => onUpdateRules({ turnLimit: Number(e.target.value) })}
                  >
                    <option value={0}>Unlimited</option>
                    <option value={15}>15 Turns</option>
                    <option value={20}>20 Turns</option>
                    <option value={25}>25 Turns</option>
                    <option value={30}>30 Turns</option>
                    <option value={50}>50 Turns</option>
                  </select>
                ) : (
                  <strong>
                    {room.rules.turnLimit === 0 ? 'Unlimited' : `${room.rules.turnLimit} Turns`}
                  </strong>
                )}
              </div>
            </div>

            <div className="rules-summary-box">
              {room.rules.ruleset === 'Get Rich' ? (
                <ul>
                  <li>
                    <LandmarkIcon size={14} /> <strong>Tiers &amp; ×8 Rent:</strong> Villa, Building,
                    Hotel, <strong>Landmark</strong> (×2), Monopoly (×2) &amp; Festival (×2) stack up to{' '}
                    <strong>×8 rent</strong>.
                  </li>
                  <li>
                    <ZapIcon size={14} /> <strong>2× Takeover:</strong> Buy rival properties
                    (Landmarks are immune).
                  </li>
                  <li>
                    <PlaneIcon size={14} /> <strong>Airport</strong> ($100) ·{' '}
                    <PartyIcon size={14} /> <strong>Festival</strong> (×2 rent) ·{' '}
                    <CasinoChipIcon size={14} /> <strong>Casinos</strong>.
                  </li>
                  <li>
                    <CrosshairIcon size={14} /> <strong>Power Bar</strong> dice, Odd/Even &amp;
                    Angel cards, GO bonus.
                  </li>
                  <li>
                    <TrophyIcon size={14} /> <strong>Instant Wins:</strong> Tourism (6), Full Line,
                    or 3 Color Sets.
                  </li>
                </ul>
              ) : (
                <ul>
                  <li>
                    <LandmarkIcon size={14} /> Own full color sets to double rent and build to
                    Hotels.
                  </li>
                  <li>
                    <HammerIcon size={14} /> Unbought properties go to live auction.
                  </li>
                  <li>
                    <ScaleIcon size={14} /> Trade cash, deeds, and Jail Free cards on your turn.
                  </li>
                  <li>
                    <TrophyIcon size={14} /> Bankrupt rivals or lead Net Worth at turn limit.
                  </li>
                </ul>
              )}
            </div>

            <div className="lobby-footer-action">
              {isHost ? (
                <button
                  type="button"
                  className="btn-primary lobby-start-btn"
                  disabled={!canStart}
                  onClick={onStartGame}
                >
                  {room.players.length < 2 ? (
                    'Need 2+ Players'
                  ) : !allHumansReady ? (
                    'Waiting for Ready'
                  ) : (
                    <>
                      <DicesIcon size={16} /> Start
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  className={
                    me?.isReady ? 'btn-secondary lobby-start-btn' : 'btn-primary lobby-start-btn'
                  }
                  onClick={onToggleReady}
                >
                  {me?.isReady ? (
                    <>
                      <CheckIcon size={16} /> Ready
                    </>
                  ) : (
                    'Ready Up'
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
