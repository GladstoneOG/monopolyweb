// src/components/modals/BuildManagerModal.tsx
import React, { useMemo } from 'react';
import {
  calculateTileRent,
  getGetRichRentMultiplier,
  getLandmarkLevel,
  isLandmarkTier,
  ownsMonopoly,
} from '../../engine/rent';
import type {
  MonopolyActionType,
  PlayerState,
  Ruleset,
  TileState,
  TurnBuildState,
} from '../../engine/types';
import { sfx } from '../../utils/audio';
import { getLandmarkName } from '../board/CityLandmarks';
import {
  BanknoteIcon,
  BuildingIcon,
  CloseIcon,
  CoinsIcon,
  CrownIcon,
  UnlockIcon,
} from '../shared/GameIcons';

interface BuildManagerModalProps {
  isOpen: boolean;
  board: readonly TileState[];
  me: PlayerState | null;
  isMyTurn: boolean;
  ruleset: Ruleset;
  turnBuild?: TurnBuildState | null;
  onOpenGetRichBuild?: () => void;
  onAction: (action: MonopolyActionType, payload?: unknown) => void;
  onClose: () => void;
}

function getBuildStatusLabel(tile: TileState, ruleset: Ruleset): string {
  if (tile.mortgaged) return 'Mortgaged';
  if (tile.type !== 'property') return 'Owned';
  if (isLandmarkTier(tile.houses, ruleset)) {
    return ruleset === 'Get Rich'
      ? `${getLandmarkName(tile.index)} Landmark`
      : 'Hotel';
  }
  if (tile.houses === 0) return 'Vacant';
  if (ruleset === 'Get Rich') {
    if (tile.houses === 1) return 'Villa (1/3)';
    if (tile.houses === 2) return 'Building (2/3)';
    return 'Hotel (3/3)';
  }
  return `${tile.houses} House${tile.houses > 1 ? 's' : ''}`;
}

export const BuildManagerModal: React.FC<BuildManagerModalProps> = React.memo(
  ({
    isOpen,
    board,
    me,
    isMyTurn,
    ruleset,
    turnBuild,
    onOpenGetRichBuild,
    onAction,
    onClose,
  }) => {
    const grouped = useMemo(() => {
      if (!me) return [];
      const groups: Record<string, TileState[]> = {
        brown: [],
        lightblue: [],
        pink: [],
        orange: [],
        red: [],
        yellow: [],
        green: [],
        darkblue: [],
        railroad: [],
        utility: [],
      };
      for (const tile of board) {
        if (tile.owner !== me.id) continue;
        if (tile.type === 'property' && tile.color) groups[tile.color].push(tile);
        else if (tile.type === 'railroad') groups.railroad.push(tile);
        else if (tile.type === 'utility') groups.utility.push(tile);
      }
      return Object.entries(groups).filter(([, list]) => list.length > 0);
    }, [board, me]);

    if (!isOpen || !me) return null;

    const isGetRich = ruleset === 'Get Rich';
    const landmarkLevel = getLandmarkLevel(ruleset);

    return (
      <div className="modal-backdrop" onClick={onClose}>
        <div className="build-manager-modal" onClick={(e) => e.stopPropagation()}>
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
              <BuildingIcon size={18} /> Properties
            </h3>
            <button type="button" className="icon-close-btn small" onClick={onClose}>
              <CloseIcon size={14} />
            </button>
          </div>

          <div className="monopoly-build-sections-container">
            {grouped.length === 0 ? (
              <div className="build-empty-state">No properties owned yet.</div>
            ) : (
              grouped.map(([groupKey, list]) => {
                const isColor = groupKey !== 'railroad' && groupKey !== 'utility';
                const isMono =
                  isColor && ownsMonopoly(board, list[0].color, me.id);

                return (
                  <div key={groupKey} className="build-group-section">
                    <div className="build-group-header">
                      {isColor && (
                        <span className={`build-group-color-dot tile-group-${groupKey}`} />
                      )}
                      <span className="build-group-title">
                        {isColor ? `${groupKey} Group` : `${groupKey}s`}
                      </span>
                      {isMono && (
                        <span className="build-group-badge">
                          <CrownIcon size={12} /> Monopoly
                        </span>
                      )}
                    </div>

                    <div className="build-properties-list">
                      {list.map((tile) => {
                        const isProp = tile.type === 'property';
                        const unmortgageCost = Math.floor((tile.mortgageValue ?? 0) * 1.1);
                        const sellRefund = Math.floor((tile.housePrice ?? 0) / 2);
                        const currentRent = calculateTileRent(tile, board, 7, false, ruleset);
                        const statusLabel = getBuildStatusLabel(tile, ruleset);
                        const mult = getGetRichRentMultiplier(tile, board, ruleset);
                        const canBuildGetRichTile = Boolean(
                          isGetRich &&
                            isProp &&
                            !tile.mortgaged &&
                            isMyTurn &&
                            turnBuild &&
                            ((turnBuild.kind === 'landed' &&
                              turnBuild.tileIndex === tile.index &&
                              me.position === tile.index &&
                              tile.houses < turnBuild.maxHouses) ||
                              (turnBuild.kind === 'go' &&
                                !turnBuild.usedGoBuild &&
                                me.position === 0 &&
                                tile.houses < landmarkLevel))
                        );

                        return (
                          <div
                            key={tile.index}
                            className={`build-property-row ${
                              tile.index === me.position ? 'current-tile-highlight' : ''
                            }`}
                          >
                            <div className="build-prop-info">
                              <span className="build-prop-name">{tile.name}</span>
                              <span className="build-prop-status">
                                {statusLabel}
                                {!tile.mortgaged &&
                                  ` · Rent $${currentRent.toLocaleString()}${
                                    mult.total > 1 ? ` (×${mult.total})` : ''
                                  }`}
                              </span>
                            </div>

                            <div className="build-prop-actions">
                              {canBuildGetRichTile && onOpenGetRichBuild && (
                                <button
                                  type="button"
                                  className="build-action-btn build-add"
                                  onClick={onOpenGetRichBuild}
                                >
                                  <BuildingIcon size={13} /> Build
                                </button>
                              )}
                              {isProp && !tile.mortgaged && !isGetRich && (
                                <button
                                  type="button"
                                  className="build-action-btn build-add"
                                  disabled={
                                    !isMyTurn ||
                                    !isMono ||
                                    tile.houses >= landmarkLevel ||
                                    me.money < (tile.housePrice ?? 0)
                                  }
                                  onClick={() => {
                                    onAction('build-house', tile.index);
                                    sfx.playUpgrade();
                                  }}
                                >
                                  <BuildingIcon size={13} /> Build (${tile.housePrice})
                                </button>
                              )}

                              {tile.mortgaged ? (
                                <button
                                  type="button"
                                  className="build-action-btn build-unmortgage"
                                  disabled={!isMyTurn || me.money < unmortgageCost}
                                  onClick={() => {
                                    onAction('unmortgage-property', tile.index);
                                    sfx.playMoney();
                                  }}
                                >
                                  <UnlockIcon size={13} /> Redeem (${unmortgageCost})
                                </button>
                              ) : isProp && tile.houses > 0 ? (
                                <button
                                  type="button"
                                  className="build-action-btn build-sell"
                                  disabled={!isMyTurn}
                                  onClick={() => {
                                    onAction('sell-house', tile.index);
                                    sfx.playMoney();
                                  }}
                                >
                                  <CoinsIcon size={13} /> Sell (+${sellRefund})
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="build-action-btn build-mortgage"
                                  disabled={!isMyTurn}
                                  onClick={() => {
                                    onAction('mortgage-property', tile.index);
                                    sfx.playMoney();
                                  }}
                                >
                                  <BanknoteIcon size={13} /> Mortgage (+${tile.mortgageValue})
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <button type="button" className="btn-primary build-manager-done-btn" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    );
  }
);
