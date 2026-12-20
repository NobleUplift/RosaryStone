import type { PrayerSource } from "../core/text.ts";
import { OUR_FATHER_SOURCES } from "./sources.ts";

export const ourFather: PrayerSource = {
  id: "pater-noster",
  name: {
    en: "Our Father",
    es: "Padre Nuestro",
    ja: "主の祈り",
    la: "Pater Noster",
  },
  status: "aligned",
  sources: OUR_FATHER_SOURCES,
  stanzas: [
    {
      // 1 our, 2 Father, 3 who, 4 art, 5 in, 6 heaven, 7 hallowed, 8 be, 9 thy, 10 name
      en: [
        "{Our|1} {Father|2}, {who|3} {art|4} {in|5} {heaven|6},",
        "{hallowed|7} {be|8} {thy|9} {name|10};",
      ],
      es: [
        "{Padre|2} {nuestro|1}, {que|3} {estás|4} {en|5} {el|} {cielo|6},",
        "{santificado|7} {sea|8} {tu|9} {Nombre|10};",
      ],
      ja: [
        // A Japanese relative clause has no word for "who", and よ marks the address itself.
        "{天[てん]|6}{に|5}{おられる|4}{わたしたち|1}{の|1}{父[ちち]|2}{よ|}、",
        // み is the honorific that carries the "thy", as ご does in the Hail Mary.
        "{み|9}{名[な]|10}{が|}{聖[せい]とされ|7}{ますように|8}。",
      ],
      la: [
        "{Pater|2} {noster|1}, {qui|3} {es|4} {in|5} {caelis|6},",
        // sanctificetur is a passive subjunctive, "may it be hallowed", in one word.
        // Italian voices slur the k of sanc and the ch of ce when the stress is marked, and say
        // both clearly without the accent.
        "{sanctificétur<it:sanctificetur>|7,8} {nomen|10} {tuum|9}.",
      ],
    },
    {
      // 1 thy (kingdom), 2 kingdom, 3 come, 4 thy (will), 5 will, 6 be done, 7 on, 8 earth, 9 as,
      // 10 in, 11 heaven, 12 also
      en: [
        "{thy|1} {kingdom|2} {come|3};",
        // "it is" stands for "it is done", which Japanese says outright with a second 行われる.
        "{thy|4} {will|5} {be|6} {done|6} {on|7} {earth|8} {as|9} {it|} {is|6} {in|10} {heaven|11}.",
      ],
      es: [
        // "a nosotros", to us, is a Spanish addition with no counterpart in the others.
        "{venga|3} {a|} {nosotros|} {tu|1} {reino|2};",
        "{hágase|6} {tu|4} {voluntad|5} {en|7} {la|} {tierra|8} {como|9} {en|10} {el|} {cielo|11}.",
      ],
      ja: [
        "{み|1}{国[くに]|2}{が|}{来[き]ますように|3}。",
        "{み|4}{こころ|5}{が|}{天[てん]|11}{に|10}{行[おこな]われる|6}{とおり|9}",
        "{地[ち]|8}{に|7}{も|12}{行[おこな]われますように|6}。",
      ],
      la: [
        "{Advéniat|3} {regnum|2} {tuum|1}.",
        // Latin and Japanese both say "on earth also", where English and Spanish leave it implied.
        "{Fiat|6} {volúntas|5} {tua|4}, {sicut|9} {in|10} {caelo|11} {et|12} {in|7} {terra|8}.",
      ],
    },
    {
      // 1 give, 2 us (give), 3 this day, 4 our (bread), 5 daily, 6 bread, 7 and, 8 forgive,
      // 9 us (forgive), 10 our (trespasses), 11 trespasses, 12 as, 13 we, 14 forgive (we),
      // 15 those, 16 trespass (theirs), 17 against us, 18 also
      en: [
        "{Give|1} {us|2} {this|3} {day|3} {our|4} {daily|5} {bread|6},",
        "{and|7} {forgive|8} {us|9} {our|10} {trespasses|11},",
        "{as|12} {we|13} {forgive|14} {those|15} {who|} {trespass|16} {against|17} {us|17};",
      ],
      es: [
        // "de cada día", of each day, is the whole of "daily".
        "{Danos|1,2} {hoy|3} {nuestro|4} {pan|6} {de|5} {cada|5} {día|5};",
        "{perdona|8} {nuestras|10} {ofensas|11},",
        "{como|12} {también|18} {nosotros|13} {perdonamos|14} {a|} {los|15} {que|} {nos|17} {ofenden|16};",
      ],
      ja: [
        // お...ください is the honorific request pattern around the verb, as in the Hail Mary.
        "{わたしたち|4}{の|4}{日[ひ]ごと|5}{の|}{糧[かて]|6}{を|}{今日[きょう]|3}{も|}{お|}{与[あた]え|1}{ください|}。",
        "{わたしたち|10}{の|10}{罪[つみ]|11}{を|}{お|}{ゆるし|8}{ください|}。",
        // Japanese makes "as we forgive" a sentence of its own, "we too forgive others", so it
        // has no "as", and 人 says only who is forgiven, not what they did.
        "{わたしたち|13}{も|18}{人[ひと]|15}{を|}{ゆるし|14}{ます|}。",
      ],
      la: [
        "{Panem|6} {nostrum|4} {quotidiánum|5} {da|1} {nobis|2} {hódie|3},",
        "{et|7} {dimítte|8} {nobis|9} {débita|11} {nostra|10},",
        // debitoribus, to the debtors, is "those who trespass" in one word.
        "{sicut|12} {et|18} {nos|13} {dimíttimus|14} {debitóribus|15,16} {nostris|17}.",
      ],
    },
    {
      // 1 and, 2 lead, 3 us (lead), 4 not, 5 into, 6 temptation, 7 but, 8 deliver,
      // 9 us (deliver), 10 from, 11 evil, 12 Amen
      en: [
        "{and|1} {lead|2} {us|3} {not|4} {into|5} {temptation|6},",
        "{but|7} {deliver|8} {us|9} {from|10} {evil|11}.",
        "{Amen|12}.",
      ],
      es: [
        // "do not let us fall into" carries the leading in two words.
        "{no|4} {nos|3} {dejes|2} {caer|2} {en|5} {la|} {tentación|6},",
        // Spanish joins with "and" where English and Latin contrast with "but"; it is the same
        // joint in the sentence.
        "{y|7} {líbranos|8,9} {del|10} {mal|11}.",
        "{Amén|12}.",
      ],
      ja: [
        // ず is the negation, fused onto the causative "make fall into".
        "{わたしたち|3}{を|}{誘[ゆう]惑[わく]|6}{に|5}{おちいらせ|2}{ず|4}、",
        // Voices read 悪 as わる, the reading inside 悪い, so it carries its pronunciation.
        "{悪[あく]<あく>|11}{から|10}{お|}{救[すく]い|8}{ください|}。",
        "{アーメン|12}。",
      ],
      la: [
        "{Et|1} {ne|4} {nos|3} {indúcas|2} {in|5} {tentatiónem|6},",
        "{sed|7} {líbera|8} {nos|9} {a|10} {malo|11}.",
        "{Amen|12}.",
      ],
    },
  ],
};
