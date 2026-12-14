/**
 * The shape of a Devotion, recorded ahead of any implementation. Nothing builds or traverses one
 * yet; these types exist so the design lives in the repo and `deno check` keeps it compiling.
 */

import type { Lang, PrayerSource } from "./text.ts";

export type DevotionId = string;

export type PrayerId = PrayerSource["id"];

/**
 * Where a Step sits, as plain arithmetic: group 2 of 5, item 5 of 10. It carries no wording, so
 * the view can show a Position without learning that the Rosary calls a group a Decade.
 */
export interface Position {
  readonly group: number;
  readonly groupTotal: number;
  readonly item: number;
  readonly itemTotal: number;
}

/**
 * One position in a Devotion: a Prayer to pray, or an announcement to read. Alternating Prayers
 * within a group, as the Divine Mercy has, need nothing special, since a group is just a list of
 * Steps.
 */
export type Step =
  | { readonly kind: "prayer"; readonly prayer: PrayerId; readonly at?: Position }
  | {
    readonly kind: "announcement";
    readonly title: Readonly<Record<Lang, string>>;
    readonly at?: Position;
  };

/** A structured sequence of Steps prayed as one practice, such as the Rosary or a chaplet. */
export interface Devotion {
  readonly id: DevotionId;
  readonly name: Readonly<Record<Lang, string>>;
  buildSteps(options?: unknown): Step[];
  /**
   * Turns a Step's Position into words in the Devotion's own terms, such as "Decade 2, Hail Mary
   * 5 of 10" for the Rosary.
   */
  describePosition(step: Step, lang: Lang): string;
}
