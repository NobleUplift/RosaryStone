/**
 * How many times a Prayer repeats, and how the position line describes where playback is. Pure,
 * like the rest of the core.
 */

/** The Rosary's own counts: three Hail Marys open it and ten make a Decade. */
export type Repeat = 1 | 3 | 10 | "forever";

export const REPEATS: readonly Repeat[] = [1, 3, 10, "forever"];

export function repeatLabel(repeat: Repeat): string {
  return repeat === "forever" ? "∞" : `×${repeat}`;
}

/** Whether another repetition follows the one numbered `done`, counting from 1. */
export function repeatsAfter(done: number, repeat: Repeat): boolean {
  return repeat === "forever" || done < repeat;
}

/**
 * The position line: the Prayer's name when idle, and which repetition is playing otherwise. A
 * single repetition and an open-ended one have no total worth stating.
 */
export function describePosition(name: string, repetition?: number, repeat: Repeat = 1): string {
  if (repetition === undefined || repeat === 1) return name;
  if (repeat === "forever") return `${name} ${repetition}`;
  return `${name} ${repetition} of ${repeat}`;
}
