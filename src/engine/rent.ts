// src/engine/rent.ts
import type { PropertyColor, Ruleset, TileState } from './types';

export function getMaxRegularBuildings(ruleset: Ruleset): number {
  return ruleset === 'Get Rich' ? 3 : 4;
}

export function getLandmarkLevel(ruleset: Ruleset): number {
  return ruleset === 'Get Rich' ? 4 : 5;
}

export function isLandmarkTier(houses: number, ruleset: Ruleset): boolean {
  return houses >= getLandmarkLevel(ruleset);
}

export function countPropertiesInColor(board: readonly TileState[], color: PropertyColor): number {
  return board.filter((t) => t.type === 'property' && t.color === color).length;
}

export function ownsMonopoly(
  board: readonly TileState[],
  color: PropertyColor | undefined,
  playerId: string | null
): boolean {
  if (!color || !playerId) return false;
  const group = board.filter((t) => t.type === 'property' && t.color === color);
  return group.length > 0 && group.every((t) => t.owner === playerId);
}

/**
 * Bug Fix #1: Correct property rent indexing!
 * tile.rent has 7 entries: [base, monopoly0H, 1H, 2H, 3H, 4H, hotel].
 * - houses === 0: monopoly ? rent[1] : rent[0]
 * - houses === 1..5: rent[houses + 1]  (1H -> rent[2], ..., Hotel (5) -> rent[6])
 */
export function getPropertyRentSchedule(tile: Pick<TileState, 'rent'>): {
  base: number;
  monopoly: number;
  houses: [number, number, number, number];
  hotel: number;
} {
  const r = tile.rent ?? [0, 0, 0, 0, 0, 0, 0];
  return {
    base: r[0] ?? 0,
    monopoly: r[1] ?? (r[0] ?? 0) * 2,
    houses: [r[2] ?? 0, r[3] ?? 0, r[4] ?? 0, r[5] ?? 0],
    hotel: r[6] ?? 0,
  };
}

export interface RentMultiplierBreakdown {
  total: number;
  hasLandmark: boolean;
  hasMonopoly: boolean;
  hasFestival: boolean;
}

/**
 * Computes the rent multiplier breakdown for a tile:
 * - Get Rich property: Landmark (x2) x Color Monopoly (x2) x Festival (x2) = up to 8x.
 * - Classic / non-property: Festival (x2) when active.
 */
export function getGetRichRentMultiplier(
  tile: TileState,
  board: readonly TileState[],
  ruleset: Ruleset
): RentMultiplierBreakdown {
  if (!tile.owner || tile.mortgaged) {
    return { total: 1, hasLandmark: false, hasMonopoly: false, hasFestival: false };
  }

  const hasFestival = tile.festivalTurns > 0;

  if (ruleset === 'Get Rich' && tile.type === 'property') {
    const hasLandmark = tile.houses >= 4;
    const hasMonopoly = ownsMonopoly(board, tile.color, tile.owner);
    const total = (hasLandmark ? 2 : 1) * (hasMonopoly ? 2 : 1) * (hasFestival ? 2 : 1);
    return { total, hasLandmark, hasMonopoly, hasFestival };
  }

  return {
    total: hasFestival ? 2 : 1,
    hasLandmark: false,
    hasMonopoly: false,
    hasFestival,
  };
}

export function calculateTileRent(
  tile: TileState,
  board: readonly TileState[],
  diceSum: number,
  chanceDoubleMultiplier = false,
  ruleset: Ruleset = 'Classic'
): number {
  if (!tile.owner || tile.mortgaged) return 0;

  if (ruleset === 'Get Rich' && tile.type === 'property' && tile.rent) {
    const schedule = getPropertyRentSchedule(tile);
    const tierBase =
      tile.houses === 0
        ? schedule.base
        : tile.houses === 1
        ? schedule.houses[0]
        : tile.houses === 2
        ? schedule.houses[1]
        : schedule.houses[2];
    const mult = getGetRichRentMultiplier(tile, board, ruleset);
    return tierBase * mult.total;
  }

  let base = 0;

  if (tile.type === 'property' && tile.rent) {
    const schedule = getPropertyRentSchedule(tile);
    if (tile.houses === 0) {
      const isMono = ownsMonopoly(board, tile.color, tile.owner);
      base = isMono ? schedule.monopoly : schedule.base;
    } else if (tile.houses >= 1 && tile.houses <= 4) {
      base = schedule.houses[tile.houses - 1];
    } else {
      base = schedule.hotel;
    }
  } else if (tile.type === 'railroad' && tile.rent) {
    const count = board.filter((t) => t.type === 'railroad' && t.owner === tile.owner).length;
    const baseRent = tile.rent[Math.max(0, Math.min(count - 1, 3))] ?? 25;
    base = chanceDoubleMultiplier ? baseRent * 2 : baseRent;
  } else if (tile.type === 'utility') {
    const count = board.filter((t) => t.type === 'utility' && t.owner === tile.owner).length;
    const mult = chanceDoubleMultiplier ? 10 : count === 2 ? 10 : 4;
    base = diceSum * mult;
  }

  if (tile.festivalTurns > 0) {
    base *= 2;
  }

  return base;
}

/** 1x property + building construction value (for trade fairness & valuation). */
export function calculatePropertyWorth(tile: TileState): number {
  return (tile.price ?? 0) + tile.houses * (tile.housePrice ?? 0);
}

/** Authentic LINE Let's Get Rich 2x buyout cost for Force Acquisition. */
export function calculateForceAcquireWorth(tile: TileState): number {
  return 2 * calculatePropertyWorth(tile);
}
