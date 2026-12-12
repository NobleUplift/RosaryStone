import type { PrayerSource } from "../core/text.ts";

/**
 * Concept ids restart at 1 in each Stanza. The annotation is carried over from the prototype,
 * where it was assigned by hand against all four languages at once.
 */
export const hailMary: PrayerSource = {
  id: "hail-mary",
  name: {
    en: "Hail Mary",
    es: "Ave María",
    ja: "アヴェ・マリア",
    la: "Ave Maria",
  },
  stanzas: [
    {
      en: [
        "{Hail|1} {Mary|2}",
        "{full|3} {of|4} {grace|4}",
        "{the|5} {Lord|5} {is|6} {with|6} {thee|6}.",
      ],
      es: [
        "{Dios|1} {te|1} {salve|1}, {María|2}",
        "{llena|3} {eres|3} {de|4} {gracia|4}",
        "{el|5} {Señor|5} {es|6} {contigo|6}.",
      ],
      ja: [
        "{アヴェ|1}・{マリア|2}",
        // 方 is an honorific noun rather than a name, and the other three languages state no noun
        // here at all, so it carries no Concept and aligns with nothing.
        "{恵み|4}{に|4}{満ちた|3}{方|}",
        "{主|5}{は|5}{あなた|6}{とともに|6}{おられます|6}。",
      ],
      la: [
        "{Ave|1} {Maria|2}",
        "{gratia|4} {plena|3}",
        "{Dominus|5} {tecum|6}.",
      ],
    },
    {
      en: [
        "{Blessed|1} {art|2} {thou|2} {among|3} {women|4}",
        "{and|5} {blessed|6} {is|6} {the|7} {fruit|7} {of|11} {thy|9} {womb|8} {Jesus|10}.",
      ],
      es: [
        "{Bendita|1} {tú|2} {eres|2} {entre|3} {todas|3} {las|4} {mujeres|4}",
        "{y|5} {bendito|6} {es|6} {el|7} {fruto|7} {de|11} {tu|9} {vientre|8}, {Jesús|10}.",
      ],
      ja: [
        "{あなた|2}{は|2}{女|4}{のうちで|3}{祝福され|1}",
        // ご and 胎内 are split so the honorific carries "thy" on its own. 胎内 means the womb and
        // nothing else, and a learner tapping "thy" should not see it light up.
        "{ご|9}{胎内|8}{の|11}{御子|7}{イエス|10}{も|5}{祝福されています|6}。",
      ],
      la: [
        "{Benedicta|1} {tu|2} {in|3} {mulieribus|4}",
        // ventris is already genitive, so unlike Japanese it genuinely fuses "of" into the noun
        // and cannot be split without breaking the word.
        "{et|5} {benedictus|6} {fructus|7} {ventris|8,11} {tui|9}, {Iesus|10}.",
      ],
    },
    {
      en: [
        "{Holy|1} {Mary|2}",
        "{Mother|3} {of|4} {God|4}",
        "{pray|5} {for|6} {us|7} {sinners|8}",
        "{now|9} {and|10} {at|11} {the|11} {hour|11} {of|12} {our|13} {death|12}",
        "{Amen|14}.",
      ],
      es: [
        "{Santa|1} {María|2}",
        "{Madre|3} {de|4} {Dios|4}",
        "{ruega|5} {por|6} {nosotros|7} {pecadores|8}",
        "{ahora|9} {y|10} {en|11} {la|11} {hora|11} {de|12} {nuestra|13} {muerte|12}",
        "{Amén|14}.",
      ],
      ja: [
        "{神|4}{の|4}{母|3}{聖|1}{マリア|2}",
        "{わたしたち|7}{罪びと|8}{のために|6}",
        "{今|9}{も|10}、{死|12}{を迎える|12}{時|11}{も|10}",
        "{お祈りください|5}",
        "{アーメン|14}。",
      ],
      la: [
        "{Sancta|1} {Maria|2}",
        "{Mater|3} {Dei|4}",
        "{ora|5} {pro|6} {nobis|7} {peccatoribus|8}",
        "{nunc|9} {et|10} {in|11} {hora|11} {mortis|12} {nostrae|13}",
        "{Amen|14}.",
      ],
    },
  ],
};
