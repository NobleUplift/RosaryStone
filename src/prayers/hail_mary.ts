import type { PrayerSource } from "../core/text.ts";
import { HAIL_MARY_SOURCES } from "./sources.ts";

/**
 * Each Stanza numbers its own Concept ids from 1. Annotation is morpheme by morpheme: a prefix or particle
 * carrying its own meaning gets its own id, a word fusing two meanings carries both ids, and a word
 * the other languages have no counterpart for carries none. Where two languages use different
 * constructions for the same thing, so that no word on one side answers to a word on the other, the
 * whole expression carries one shared id.
 */
export const hailMary: PrayerSource = {
  id: "ave-maria",
  name: {
    en: "Hail Mary",
    es: "Ave María",
    ja: "アヴェ・マリア",
    la: "Ave Maria",
  },
  status: "aligned",
  sources: HAIL_MARY_SOURCES,
  stanzas: [
    {
      // 1 greeting, 2 Mary, 3 full, 4 grace, 5 of, 6 Lord, 7 with, 8 thee, 9 is
      en: [
        "{Hail|1} {Mary|2}",
        "{full|3} {of|5} {grace|4}",
        "{the|} {Lord|6} {is|9} {with|7} {thee|8}.",
      ],
      es: [
        // Spanish greets with a whole clause, "may God save thee", where English and Latin use a
        // single word, so the three words share id 1 rather than any one of them standing for the
        // greeting. te is also the addressee in its own right.
        "{Dios|1} {te|1,8} {salve|1}, {María|2}",
        "{llena|3} {eres|} {de|5} {gracia|4}",
        "{el|} {Señor|6} {es|9} {contigo|7,8}.",
      ],
      ja: [
        "{アヴェ|1}・{マリア|2}",
        // 方 is an honorific noun rather than a name, and the other three languages state no noun
        // here at all, so it carries no Concept. Voices read it ほう, so it carries its pronunciation.
        "{恵[めぐ]み|4}{に|5}{満[み]ちた|3}{方[かた]<かた>|}",
        "{主[しゅ]|6}{は|}{あなた|8}{とともに|7}{おられます|9}。",
      ],
      la: [
        "{Ave|1} {Maria|2}",
        // gratia is ablative, so it fuses the "of" into the noun.
        "{gratia|4,5} {plena|3}",
        // tecum is te plus cum, and Latin states no copula.
        "{Dominus|6} {tecum|7,8}.",
      ],
    },
    {
      // 1 blessed (Mary), 2 thou, 3 art, 4 among, 5 women, 6 and, 7 blessed (Jesus), 8 is,
      // 9 fruit, 10 of, 11 thy, 12 womb, 13 Jesus
      en: [
        "{Blessed|1} {art|3} {thou|2} {among|4} {women|5}",
        "{and|6} {blessed|7} {is|8} {the|} {fruit|9} {of|10} {thy|11} {womb|12} {Jesus|13}.",
      ],
      es: [
        "{Bendita|1} {tú|2} {eres|3} {entre|4} {todas|} {las|} {mujeres|5}",
        "{y|6} {bendito|7} {es|8} {el|} {fruto|9} {de|10} {tu|11} {vientre|12}, {Jesús|13}.",
      ],
      ja: [
        "{あなた|2}{は|}{女[おんな]|5}{のうちで|4}{祝[しゅく]福[ふく]され|1}",
        // ご carries the "thy" and 胎内 means only the womb. 御 honours Jesus rather than marking
        // a possessor, so unlike ご it has no counterpart. 祝福されています fuses blessed and is.
        // The cited furigana read 御子 as おんこ, and 御 alone can be read several ways, so it also
        // carries the pronunciation.
        "{ご|11}{胎[たい]内[ない]|12}{の|10}{御[おん]<おん>|}{子[こ]|9}{イエス|13}{も|}{祝[しゅく]福[ふく]されています|7,8}。",
      ],
      la: [
        "{Benedicta|1} {tu|2} {in|4} {mulieribus|5}",
        // ventris is genitive, fusing the "of" into the womb.
        "{et|6} {benedictus|7} {fructus|9} {ventris|10,12} {tui|11}, {Iesus|13}.",
      ],
    },
    {
      // 1 holy, 2 Mary, 3 mother, 4 of (God), 5 God, 6 pray, 7 for, 8 us, 9 sinners, 10 now,
      // 11 and, 12 at, 13 hour, 14 of (death), 15 our, 16 death, 17 amen
      en: [
        "{Holy|1} {Mary|2}",
        "{Mother|3} {of|4} {God|5}",
        "{pray|6} {for|7} {us|8} {sinners|9}",
        "{now|10} {and|11} {at|12} {the|} {hour|13} {of|14} {our|15} {death|16}",
        "{Amen|17}.",
      ],
      es: [
        "{Santa|1} {María|2}",
        "{Madre|3} {de|4} {Dios|5}",
        "{ruega|6} {por|7} {nosotros|8} {pecadores|9}",
        "{ahora|10} {y|11} {en|12} {la|} {hora|13} {de|14} {nuestra|15} {muerte|16}",
        "{Amén|17}.",
      ],
      ja: [
        "{神[かみ]|5}{の|4}{母[はは]|3}{聖[せい]|1}{マリア|2}",
        "{わたしたち|8}{罪[つみ]びと|9}{のために|7}",
        // も...も coordinates here, which is the work "and" does. Japanese restructures "the hour
        // of our death" as "the time of meeting death", so を迎える answers to nothing in English.
        // Voices read 時 as じ, its reading in times of day, so it carries its pronunciation.
        "{今[いま]|10}{も|11}、{死[し]|16}{を迎[むか]える|}{時[とき]<とき>|13}{も|11}",
        // お and ください are the honorific request pattern; 祈り is the praying itself.
        "{お|}{祈[いの]り|6}{ください|}",
        "{アーメン|17}。",
      ],
      la: [
        "{Sancta|1} {Maria|2}",
        // Dei is genitive, fusing the "of" into God.
        "{Mater|3} {Dei|4,5}",
        "{ora|6} {pro|7} {nobis|8} {peccatoribus|9}",
        // mortis is genitive in the same way, and nostrae agrees with it.
        "{nunc|10} {et|11} {in|12} {hora|13} {mortis|14,16} {nostrae|15}",
        "{Amen|17}.",
      ],
    },
  ],
};
