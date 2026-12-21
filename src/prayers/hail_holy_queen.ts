import type { PrayerSource } from "../core/text.ts";
import { HAIL_HOLY_QUEEN_SOURCES } from "./sources.ts";

/** Four Stanzas of greeting, lament, petition and praise. */
export const hailHolyQueen: PrayerSource = {
  id: "salve-regina",
  name: {
    en: "Hail Holy Queen",
    es: "Salve",
    ja: "元后あわれみの母",
    la: "Salve Regina",
  },
  status: "aligned",
  sources: HAIL_HOLY_QUEEN_SOURCES,
  stanzas: [
    {
      // 1 hail (Queen), 3 Queen, 4 Mother, 5 of, 6 mercy, 7 hail (life), 8 our, 9 life,
      // 10 sweetness, 11 and, 12 hope
      en: [
        // No other language calls the Queen holy.
        "{Hail|1}, {holy|} {Queen|3}, {Mother|4} {of|5} {mercy|6},",
        "{Hail|7} {our|8} {life|9}, {our|8} {sweetness|10} {and|11} {our|8} {hope|12}!",
      ],
      es: [
        // "Dios te salve", may God save thee, is the whole greeting, as in the Hail Mary. The y
        // joining Queen and Mother has no counterpart.
        "{Dios|1} {te|1} {salve|1}, {Reina|3} {y|} {Madre|4} {de|5} {misericordia|6},",
        "{vida|9}, {dulzura|10} {y|11} {esperanza|12} {nuestra|8}; {Dios|7} {te|7} {salve|7}.",
      ],
      ja: [
        "{元[げん]后[こう]|3}、{あわれみ|6}{の|5}{母[はは]|4}、",
        // 喜び, joy, is the Japanese for "sweetness" here and in the last Stanza.
        "{われら|8}{の|8}{いのち|9}、{喜[よろこ]び|10}、{希[き]望[ぼう]|12}。",
      ],
      la: [
        // misericordiae is genitive, fusing the "of" into its noun.
        "{Salve|1}, {Regína|3}, {Mater|4} {misericórdiae|5,6},",
        "{vita|9}, {dulcédo|10}, {et|11} {spes|12} {nostra|8}, {salve|7}.",
      ],
    },
    {
      // 1 to (cry), 2 thee (cry), 3 cry, 4 we (cry), 5 banished, 6 children, 7 of (Eve), 8 Eve,
      // 9 to (sigh), 10 thee (sigh), 11 send up sighs, 12 we (sigh), 13 mourning, 14 and,
      // 15 weeping, 16 in, 17 this, 18 valley, 19 of (tears), 20 tears
      en: [
        // No other language calls the children poor.
        "{To|1} {thee|2} {do|3} {we|4} {cry|3}, {poor|} {banished|5} {children|6} {of|7} {Eve|8};",
        // The others sigh with one verb, so "our" has no counterpart.
        "{to|9} {thee|10} {do|11} {we|12} {send|11} {up|11} {our|} {sighs|11},",
        "{mourning|13} {and|14} {weeping|15} {in|16} {this|17} {valley|18} {of|19} {tears|20}.",
      ],
      es: [
        "{A|1} {ti|2} {llamamos|3,4} {los|} {desterrados|5} {hijos|6} {de|7} {Eva|8};",
        "{a|9} {ti|10} {suspiramos|11,12},",
        "{gimiendo|13} {y|14} {llorando|15}, {en|16} {este|17} {valle|18} {de|19} {lágrimas|20}.",
      ],
      ja: [
        // 旅路から, from the journey, says where the banished cry from.
        "{旅[たび]路[じ]|5}{から|5}{あなた|2}{に|1}{叫[さけ]ぶ|3}{エバ|8}{の|7}{子[こ]|6}、",
        "{なげき|13}{ながら|13}、{泣[な]き|15}{ながら|15}{も|}、",
        // 慕う, to long for, is the Japanese for sending up sighs.
        "{涙[なみだ]|20}{の|19}{谷[たに]|18}{に|16}{あなた|10}{を|9}{慕[した]う|11}。",
      ],
      la: [
        "{Ad|1} {te|2} {clamámus|3,4}, {éxsules|5} {fílii|6} {Evae|7,8}.",
        "{Ad|9} {te|10} {suspirámus|11,12},",
        // lacrimarum is genitive, fusing the "of" into its noun.
        "{geméntes|13} {et|14} {flentes|15} {in|16} {hac|17} {lacrimárum|19,20} {valle|18}.",
      ],
    },
    {
      // 1 turn, 2 then, 3 advocate, 4 thine, 5 eyes, 6 of (mercy), 7 mercy, 8 toward, 9 us
      // (toward), 10 and, 11 after, 12 this, 14 exile, 15 show, 16 unto, 17 us (show),
      // 18 blessed, 19 fruit, 20 of (womb), 21 thy, 22 womb, 23 Jesus, 24 our (advocate),
      // 25 come now, 26 those (eyes)
      en: [
        // No other language calls the advocate most gracious.
        "{Turn|1} {then|2}, {most|} {gracious|} {advocate|3},",
        "{thine|4} {eyes|5} {of|6} {mercy|7} {toward|8} {us|9},",
        // Only English says whose exile it is.
        "{and|10} {after|11} {this|12} {our|} {exile|14},",
        "{show|15} {unto|16} {us|17} {the|} {blessed|18} {fruit|19} {of|20} {thy|21} {womb|22}, {Jesus|23}.",
      ],
      es: [
        // Ea and Eia urge the listener on, "come now", where English starts with the verb.
        // Señora, Lady, is a Spanish addition with no counterpart.
        "{Ea|25}, {pues|2}, {Señora|}, {abogada|3} {nuestra|24},",
        // misericordiosos, merciful, is "of mercy" in one word.
        "{vuelve|1} {a|8} {nosotros|9} {esos|26} {tus|4} {ojos|5} {misericordiosos|6,7},",
        "{y|10} {después|11} {de|11} {este|12} {destierro|14}",
        // muéstranos is "show unto us" in one word. The a before Jesús marks a person as the
        // one shown, and has no counterpart.
        "{muéstranos|15,16,17} {a|} {Jesús|23}, {fruto|19} {bendito|18} {de|20} {tu|21} {vientre|22}.",
      ],
      ja: [
        // われらのためにとりなす方, the one who intercedes for us, is "our advocate".
        // Voices read 方 ほう, so it carries its pronunciation, as in the Hail Mary.
        "{われら|24}{のために|24}{とりなす|3}{方[かた]<かた>|3}、",
        // 注ぎ, pour, is the Japanese for turning the eyes on someone.
        "{あわれみ|7}{の|6}{目[め]|5}{を|}{われら|9}{に|8}{注[そそ]ぎ|1}、",
        // 尊い, precious, stands for "blessed", and 子, child, for the fruit of the womb.
        "{尊[とうと]い|18}{あなた|21}{の|21}{子[こ]|19}{イエス|23}{を|}",
        // 旅路の果てに, at the end of the journey, is "after this exile".
        "{旅[たび]路[じ]|14}{の|}{果[は]て|11}{に|11}{示[しめ]して|15}{ください|}。",
      ],
      la: [
        "{Eia|25}, {ergo|2}, {advocáta|3} {nostra|24},",
        // misericordes, merciful, is "of mercy" in one word.
        "{illos|26} {tuos|4} {misericórdes|6,7} {óculos|5} {ad|8} {nos|9} {convérte|1}.",
        // ventris is genitive, fusing the "of" into the womb.
        "{Et|10} {Iesum|23}, {benedíctum|18} {fructum|19} {ventris|20,22} {tui|21},",
        // nobis is "unto us" in one word.
        "{nobis|16,17} {post|11} {hoc|12} {exsílium|14} {osténde|15}.",
      ],
    },
    {
      // 1 O (clement), 2 clement, 3 O (loving), 4 loving, 5 O (sweet), 6 sweet, 7 Virgin, 8 Mary
      en: ["{O|1} {clement|2}, {O|3} {loving|4}, {O|5} {sweet|6} {Virgin|7} {Mary|8}."],
      es: [
        "¡{Oh|1} {clementísima|2}, {oh|3} {piadosa|4}, {oh|5} {dulce|6} {Virgen|7} {María|8}!",
      ],
      ja: [
        // Japanese calls out おお once for all three. 恵み溢れる, overflowing with grace, stands
        // for "loving", and 喜び, joy, for "sweet", as in the first Stanza.
        "{おお|1,3,5}、{いつくしみ|2}、{恵[めぐ]み|4}{溢[あふ]れる|4}、",
        "{喜[よろこ]び|6}{の|6}{おとめ|7}{マリア|8}。",
      ],
      la: ["{O|1} {clemens|2}, {O|3} {pia|4}, {O|5} {dulcis|6} {Virgo|7} {María|8}."],
    },
  ],
};
