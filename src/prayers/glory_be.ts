import type { PrayerSource } from "../core/text.ts";
import { GLORY_BE_SOURCES } from "./sources.ts";

export const gloryBe: PrayerSource = {
  id: "gloria-patri",
  name: {
    en: "Glory Be",
    es: "Gloria",
    ja: "栄唱",
    la: "Gloria Patri",
  },
  status: "aligned",
  sources: GLORY_BE_SOURCES,
  stanzas: [
    {
      // 1 glory, 2 to (Father), 3 Father, 4 and (Son), 5 to (Son), 6 Son, 7 and (Spirit),
      // 8 to (Spirit), 9 Holy, 10 Spirit
      en: [
        // No other language states a verb, so "be" has no counterpart.
        "{Glory|1} {be|} {to|2} {the|} {Father|3},",
        "{and|4} {to|5} {the|} {Son|6},",
        "{and|7} {to|8} {the|} {Holy|9} {Spirit|10}.",
      ],
      es: [
        "{Gloria|1} {al|2} {Padre|3},",
        "{y|4} {al|5} {Hijo|6},",
        "{y|7} {al|8} {Espíritu|10} {Santo|9}.",
      ],
      ja: [
        // One に after the list of Persons answers to all three "to"s.
        "{栄[えい]光[こう]|1}{は|}{父[ちち]|3}{と|4}{子[こ]|6}{と|7}{聖[せい]霊[れい]|9,10}{に|2,5,8}。",
      ],
      la: [
        // Patri, Filio and Spiritui are dative, fusing each "to" into its noun.
        "{Gloria|1} {Patri|2,3},",
        "{et|4} {Filio|5,6},",
        "{et|7} {Spiritui|8,10} {Sancto|9}.",
      ],
    },
    {
      // 1 as, 2 was, 3 in, 4 beginning, 5 now, 6 and, 7 ever, 8 world without end, 9 Amen
      en: [
        "{As|1} {it|} {was|2} {in|3} {the|} {beginning|4},",
        // English repeats the verb in each tense; no other language does.
        "{is|} {now|5}, {and|6} {ever|7} {shall|} {be|},",
        // An idiom for "forever" in every language, so the whole expression shares one id.
        "{world|8} {without|8} {end|8}.",
        "{Amen|9}.",
      ],
      es: [
        "{Como|1} {era|2} {en|3} {el|} {principio|4},",
        "{ahora|5} {y|6} {siempre|7},",
        "{por|8} {los|} {siglos|8} {de|8} {los|} {siglos|8}.",
        "{Amén|9}.",
      ],
      ja: [
        // も after 今 is "and" in the same way the Hail Mary's も...も is.
        "{初[はじ]め|4}{の|}{ように|1}",
        // Voices misread 世々, so it carries its pronunciation.
        "{今[いま]|5}{も|6}{いつも|7}{世々[よよ]<よよ>|8}{に|8}。",
        "{アーメン|9}。",
      ],
      la: [
        // The first et pairs with the second, "both now and always", and says nothing alone.
        "{Sicut|1} {erat|2} {in|3} {principio|4},",
        "{et|} {nunc|5}, {et|6} {semper|7},",
        "{et|} {in|8} {saecula|8} {saeculorum|8}.",
        "{Amen|9}.",
      ],
    },
  ],
};
