/**
 * circular-assign
 *
 * Generate circular assignments (Hamiltonian cycles) for gift exchanges,
 * Secret Santa, bracelet swaps, and similar use cases.
 *
 * Each participant gives to exactly one person and receives from exactly
 * one different person. No self-assignments. Supports exclusion constraints.
 */

export interface AssignOptions<T = string> {
  /** List of participants */
  participants: T[];
  /**
   * Optional exclusions — pairs that should NOT be matched.
   * Each entry is [giver, receiver] meaning `giver` should not give to `receiver`.
   */
  exclusions?: [T, T][];
  /** Maximum attempts before giving up (default: 1000) */
  maxAttempts?: number;
}

export interface Assignment<T = string> {
  giver: T;
  receiver: T;
}

/**
 * Fisher-Yates shuffle (in-place)
 */
function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Check if a circular arrangement satisfies all exclusion constraints
 */
function isValid<T>(order: T[], exclusionSet: Set<string>, key: (a: T, b: T) => string): boolean {
  for (let i = 0; i < order.length; i++) {
    const giver = order[i];
    const receiver = order[(i + 1) % order.length];
    if (exclusionSet.has(key(giver, receiver))) {
      return false;
    }
  }
  return true;
}

/**
 * Generate a circular assignment chain.
 *
 * Returns an array of { giver, receiver } pairs forming a single cycle
 * through all participants, respecting any exclusion constraints.
 *
 * @throws {Error} If fewer than 2 participants
 * @throws {Error} If no valid assignment found within maxAttempts
 *
 * @example
 * ```ts
 * import { assign } from 'circular-assign';
 *
 * // Simple usage
 * const result = assign({ participants: ['Alice', 'Bob', 'Charlie', 'Dave'] });
 * // [{ giver: 'Dave', receiver: 'Alice' }, { giver: 'Alice', receiver: 'Charlie' }, ...]
 *
 * // With exclusions (Alice should not give to Bob)
 * const result = assign({
 *   participants: ['Alice', 'Bob', 'Charlie', 'Dave'],
 *   exclusions: [['Alice', 'Bob']],
 * });
 * ```
 */
export function assign<T = string>(options: AssignOptions<T>): Assignment<T>[] {
  const { participants, exclusions = [], maxAttempts = 1000 } = options;

  if (participants.length < 2) {
    throw new Error(`Need at least 2 participants, got ${participants.length}`);
  }

  // Build exclusion lookup set
  const key = (a: T, b: T) => `${String(a)}::${String(b)}`;
  const exclusionSet = new Set(exclusions.map(([a, b]) => key(a, b)));

  // If no exclusions, a single shuffle always works
  if (exclusionSet.size === 0) {
    const order = shuffle([...participants]);
    return order.map((giver, i) => ({
      giver,
      receiver: order[(i + 1) % order.length],
    }));
  }

  // With exclusions, retry shuffles until we find a valid arrangement
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const order = shuffle([...participants]);
    if (isValid(order, exclusionSet, key)) {
      return order.map((giver, i) => ({
        giver,
        receiver: order[(i + 1) % order.length],
      }));
    }
  }

  throw new Error(
    `Could not find valid assignment after ${maxAttempts} attempts. ` +
    `Exclusions may be too restrictive for ${participants.length} participants.`
  );
}

/**
 * Convenience: return a Map from giver → receiver
 */
export function assignMap<T = string>(options: AssignOptions<T>): Map<T, T> {
  const assignments = assign(options);
  return new Map(assignments.map((a) => [a.giver, a.receiver]));
}
