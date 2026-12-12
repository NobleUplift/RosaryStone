import type { PrayerSource } from "../core/text.ts";

export const fatimaPrayer: PrayerSource = {
  id: "fatima-prayer",
  name: {
    en: "Fatima Prayer",
    es: "Oración de Fátima",
    ja: "ファティマの祈り",
    la: "Oratio Fatimae",
  },
  status: "aligned",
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
        "{especially|19} {those|20} {most|21} {in|22} {need|22} {of|23} {thy|24} {mercy|25}.",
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
        "{わたしたち|6}{の|6}{罪|7}{を|}{ゆるして|4}{ください|}。",
        "{わたしたち|9}{を|}{地獄|13}{の|12}{火|11}{から|10}{守って|8}{ください|}。",
        "{すべて|15}{の|}{霊魂|16}、",
        // おん is the honorific that carries the "thy". Japanese repeats 霊魂 where English says
        // "those", so the second 霊魂 answers to "those".
        "{ことに|19}、{おん|24}{あわれみ|25}{を|}{最も|21}{必要としている|22}{霊魂|20}{を|}",
        "{天国|18}{に|17}{導いて|14}{ください|}。",
      ],
      la: [
        "{O|1} {mi|2} {Iesu|3},",
        "{dimitte|4} {nobis|5} {debita|7} {nostra|6},",
        // inferni is genitive, fusing the "of" into hell.
        "{libera|8} {nos|9} {ab|10} {igne|11} {inferni|12,13},",
        "{conduc|14} {in|17} {caelum|18} {omnes|15} {animas|16},",
        // indigent takes the ablative, so misericordia carries the "of" of "in need of".
        "{praesertim|19} {illas|20} {quae|} {maxime|21} {indigent|22} {misericordia|23,25} {tua|24}.",
      ],
    },
  ],
};
