import type { PrayerSource } from "../core/text.ts";
import { FATIMA_PRAYER_SOURCES } from "./sources.ts";

export const fatimaPrayer: PrayerSource = {
  id: "oratio-fatimae",
  name: {
    en: "Fatima Prayer",
    es: "Oración de Fátima",
    ja: "ファティマの祈り",
    la: "Oratio Fatimae",
  },
  status: "aligned",
  sources: FATIMA_PRAYER_SOURCES,
  stanzas: [
    {
      // 1 O, 2 my, 3 Jesus, 4 forgive, 5 us (forgive), 6 our, 7 sins, 8 save, 9 us (save),
      // 10 from, 11 fire, 12 of (hell), 13 hell, 14 lead, 15 all, 16 souls, 17 to, 18 heaven,
      // 19 especially, 20 those, 21 most, 22 in need, 23 of (mercy), 24 thy, 25 mercy
      en: [
        "{O|1} {my|2} {Jesus|3},",
        "{forgive|4} {us|5} {our|6} {sins|7},",
        "{save|8} {us|9} {from|10} {the|} {fires|11} {of|12} {hell|13};",
        "{lead|14} {all|15} {souls|16} {to|17} {heaven|18},",
        "{especially|19} {those|20} {in|22} {most|21} {need|22} {of|23} {thy|24} {mercy|25}.",
      ],
      es: [
        "{Oh|1} {Jesús|3} {mío|2},",
        "{perdona|4} {nuestros|6} {pecados|7},",
        "{líbranos|8,9} {del|10} {fuego|11} {del|12} {infierno|13},",
        "{lleva|14} {al|17} {cielo|18} {a|} {todas|15} {las|} {almas|16},",
        "{especialmente|19} {a|} {las|20} {más|21} {necesitadas|22} {de|23} {tu|24} {misericordia|25}.",
      ],
      ja: [
        "{ああ|1}{イエス|3}{よ|}、",
        "{私[わたし]たち|6}{の|6}{罪[つみ]|7}{を|}{お赦[ゆる]し|4}{ください|}、",
        "{私[わたし]たち|9}{を|}{地[じ]獄[ごく]|13}{の|12}{火[ひ]|11}{から|10}{お救[すく]い|8}{ください|}。",
        "{すべて|15}{の|}{魂[たましい]|16}、",
        // 主の, "the Lord's", carries the "thy": the prayer speaks to Jesus but names him in the
        // third person. 御 honours the mercy rather than marking a possessor, as in the Hail Mary.
        // Japanese repeats 魂 where English says "those", so the second 魂 answers to "those".
        // The source's furigana read 御憐れみ as おんあわれみ.
        "{ことに|19}、{主[しゅ]|24}{の|24}{御[おん]<おん>|}{憐[あわ]れみ|25}{を|}{最[もっと]も|21}{必[ひつ]要[よう]としている|22}{魂[たましい]|20}{を|}",
        "{天[てん]国[ごく]|18}{に|17}{導[みちび]いて|14}{ください|}。",
      ],
      la: [
        "{O|1} {mi|2} {Iesu|3},",
        "{dimitte|4} {nobis|5} {debita|7} {nostra|6},",
        // inferni is genitive, fusing the "of" into hell.
        "{libera|8} {nos|9} {ab|10} {igne|11} {inferni|12,13},",
        "{perduc|14} {in|17} {caelum|18} {omnes|15} {animas|16},",
        // indigent takes the genitive here, so misericordiae carries the "of" of "in need of".
        "{praesertim|19} {eas|20}, {quae|} {misericordiae|23,25} {tuae|24} {maxime|21} {indigent|22}.",
      ],
    },
  ],
};
