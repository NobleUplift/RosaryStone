import type { PrayerSource } from "../core/text.ts";
import { SIGN_OF_THE_CROSS_SOURCES } from "./sources.ts";

export const signOfTheCross: PrayerSource = {
  id: "signum-crucis",
  name: {
    en: "Sign of the Cross",
    es: "Señal de la Cruz",
    ja: "十字架のしるし",
    la: "Signum Crucis",
  },
  status: "aligned",
  sources: SIGN_OF_THE_CROSS_SOURCES,
  stanzas: [
    {
      // 1 in, 2 name, 3 of (Father), 4 Father, 5 and (Son), 6 of (Son), 7 Son, 8 and (Spirit),
      // 9 of (Spirit), 10 Holy, 11 Spirit, 12 Amen
      en: [
        "{In|1} {the|} {name|2} {of|3} {the|} {Father|4},",
        "{and|5} {of|6} {the|} {Son|7},",
        "{and|8} {of|9} {the|} {Holy|10} {Spirit|11}.",
        "{Amen|12}.",
      ],
      es: [
        // del is de plus el, so the article rides along with the "of".
        "{En|1} {el|} {nombre|2} {del|3} {Padre|4},",
        "{y|5} {del|6} {Hijo|7},",
        "{y|8} {del|9} {Espíritu|11} {Santo|10}.",
        "{Amén|12}.",
      ],
      ja: [
        // Japanese names all three Persons first and attaches one の to the whole list, so that
        // single particle does the work of all three "of"s. 聖霊 fuses Holy and Spirit.
        "{父[ちち]|4}{と|5}{子[こ]|7}{と|8}{聖[せい]霊[れい]|10,11}{の|3,6,9}{み|}{名[な]|2}{によって|1}。",
        "{アーメン|12}。",
      ],
      la: [
        // Patris, Filii and Spiritus are genitive, fusing each "of" into its noun.
        "{In|1} {nomine|2} {Patris|3,4},",
        "{et|5} {Filii|6,7},",
        "{et|8} {Spiritus|9,11} {Sancti|10}.",
        "{Amen|12}.",
      ],
    },
  ],
};
