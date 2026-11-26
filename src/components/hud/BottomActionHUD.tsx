// src/components/hud/BottomActionHUD.tsx
import React from 'react';
import type { MonopolyActionType, MonopolyPhase, PlayerState, Ruleset } from '../../engine/types';
import {
  ArrowRightIcon,
  BanknoteIcon,
  BuildingIcon,
  ClockIcon,
  DicesIcon,
  KeyIcon,
  WrenchIcon,
} from '../shared/GameIcons';
import { PowerBarRollButton } from './PowerBarRollButton';

interface BottomActionHUDProps {
  myPlayerId: string;
  activePlayer: PlayerState | null;
  phase: MonopolyPhase;
  ruleset: Ruleset;
  isAnimating: boolean;
  isDiceRolling: boolean;
  isHost: boolean;
  onAction: (action: MonopolyActionType, payload?: unknown) => void;
  onOpenManage: () => void;
  onOpenDevConsole: () => void;
}

export const BottomActionHUD: React.FC<BottomActionHUDProps> = React.memo(
  ({
    myPlayerId,
    activePlayer,
    phase,
    ruleset,
    isAnimating,
    isDiceRolling,
    isHost,
    onAction,
    onOpenManage,
    onOpenDevConsole,
  }) => {
    const isMyTurn = activePlayer?.id === myPlayerId;

    return (
      <div
        className="monopoly-unified-hud-bottom"
        style={{
          borderColor: isMyTurn ? 'rgba(251, 191, 36, 0.55)' : 'rgba(255, 255, 255, 0.16)',
        }}
      >
        <div className="hud-primary-slot">
          {isMyTurn && activePlayer ? (
            phase === 'roll' && !isDiceRolling && !isAnimating ? (
              activePlayer.inJail ? (
                <div className="hud-jail-actions">
                  <button
                    type="button"
                    className="btn-roll-red roll-glow-animation"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    onClick={() => onAction('roll-jail-doubles')}
                  >
                    <DicesIcon size={15} /> Doubles
                  </button>
                  {activePlayer.money >= 50 && (
                    <button
                      type="button"
                      className="btn-blue"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      onClick={() => onAction('pay-jail-fine')}
                    >
                      <BanknoteIcon size={15} /> Pay $50
                    </button>
                  )}
                  {activePlayer.getOutOfJailCards > 0 && (
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      onClick={() => onAction('use-jail-card')}
                    >
                      <KeyIcon size={15} /> Card
                    </button>
                  )}
                </div>
              ) : ruleset === 'Get Rich' ? (
                <PowerBarRollButton
                  disabled={isDiceRolling || isAnimating}
                  oddEvenCards={activePlayer.oddEvenCards}
                  onRoll={(power, oddEvenChoice) =>
                    onAction('roll-dice', { power, oddEvenChoice })
                  }
                />
              ) : (
                <button
                  type="button"
                  className="btn-roll-red roll-glow-animation"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  onClick={() => onAction('roll-dice')}
                >
                  <DicesIcon size={16} /> Roll
                </button>
              )
            ) : phase === 'end_turn' && !isAnimating ? (
              <button
                type="button"
                className="btn-blue hud-end-turn-btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                onClick={() => onAction('end-turn')}
              >
                <ArrowRightIcon size={15} /> End Turn
              </button>
            ) : (
              <button
                type="button"
                className="btn-disabled-hud"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                disabled
              >
                <ClockIcon size={15} /> {isAnimating ? 'Moving...' : 'Waiting...'}
              </button>
            )
          ) : (
            <button
              type="button"
              className="btn-disabled-hud"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              disabled
            >
              <ClockIcon size={15} /> {activePlayer?.name ?? 'Player'}
            </button>
          )}
        </div>

        <button
          type="button"
          className="unified-hud-manage-btn"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          onClick={onOpenManage}
        >
          <BuildingIcon size={15} /> Properties
        </button>

        {isHost && (
          <button
            type="button"
            className="unified-hud-dev-btn"
            title="Host Dev Console (~)"
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            onClick={onOpenDevConsole}
          >
            <WrenchIcon size={15} />
          </button>
        )}
      </div>
    );
  }
);
