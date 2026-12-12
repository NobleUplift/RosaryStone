import type { PrayerSource } from "../core/text.ts";
import { fatimaPrayer } from "./fatima_prayer.ts";
import { gloryBe } from "./glory_be.ts";
import { hailMary } from "./hail_mary.ts";
import { ourFather } from "./our_father.ts";
import { signOfTheCross } from "./sign_of_the_cross.ts";

/** Every Prayer, in the order the Rosary first reaches them. */
export const PRAYERS: readonly PrayerSource[] = [
  signOfTheCross,
  ourFather,
  hailMary,
  gloryBe,
  fatimaPrayer,
];
