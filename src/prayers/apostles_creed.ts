import type { PrayerSource } from "../core/text.ts";
import { APOSTLES_CREED_SOURCES } from "./sources.ts";

/** One Stanza per Person of the Trinity. */
export const apostlesCreed: PrayerSource = {
  id: "symbolum-apostolorum",
  name: {
    en: "Apostles' Creed",
    es: "Credo de los Apóstoles",
    ja: "使徒信条",
    la: "Symbolum Apostolorum",
  },
  status: "aligned",
  sources: APOSTLES_CREED_SOURCES,
  stanzas: [
    {
      // 1 I, 2 believe, 3 in, 4 God, 5 Father, 6 almighty, 7 Creator, 8 of, 9 heaven, 10 and,
      // 11 earth
      en: [
        "{I|1} {believe|2} {in|3} {God|4}, {the|} {Father|5} {almighty|6},",
        "{Creator|7} {of|8} {heaven|9} {and|10} {earth|11};",
      ],
      es: [
        "{Creo|1,2} {en|3} {Dios|4}, {Padre|5} {todopoderoso|6},",
        "{Creador|7} {del|8} {cielo|9} {y|10} {de|8} {la|} {tierra|11}.",
      ],
      ja: [
        // 天地 is heaven and earth in one word.
        "{天[てん]地[ち]|9,10,11}{の|8}{創[そう]造[ぞう]主[しゅ]|7}、",
        // である sets the Father beside God as the others do with a comma, and を marks what is
        // believed in. A Japanese verb states no person, so 信じます has no "I".
        "{全[ぜん]能[のう]|6}{の|6}{父[ちち]|5}{である|}{神[かみ]|4}{を|3}{信[しん]じます|2}。",
      ],
      la: [
        // Credo is "I believe" in one word.
        "{Credo|1,2} {in|3} {Deum|4}, {Patrem|5} {omnipoténtem|6},",
        // caeli and terrae are genitive, each fusing the "of" into its noun.
        "{Creatórem|7} {caeli|8,9} {et|10} {terrae|8,11}.",
      ],
    },
    {
      // 1 and (in Jesus), 2 in, 3 Jesus, 4 Christ, 5 his, 6 only, 7 Son, 8 our, 9 Lord, 10 who,
      // 11 conceived, 12 by, 13 Holy, 14 Spirit, 15 born, 16 of (Mary), 17 Virgin, 18 Mary,
      // 19 suffered, 20 under, 21 Pontius, 22 Pilate, 23 crucified, 24 died, 25 and (buried),
      // 26 buried, 28 descended, 29 into (hell), 30 hell, 31 third, 32 day, 33 rose again,
      // 34 from, 35 dead (risen from), 36 ascended, 37 into (heaven), 38 heaven, 39 and (sits),
      // 40 sits, 41 at, 42 right, 43 hand, 44 of (God), 45 God, 46 Father, 47 almighty,
      // 48 from thence, 49 shall come, 50 to judge, 51 living, 52 and (the dead), 53 dead (judged),
      // 54 believe, 55 on (the third day)
      en: [
        "{and|1} {in|2} {Jesus|3} {Christ|4}, {his|5} {only|6} {Son|7}, {our|8} {Lord|9},",
        "{who|10} {was|11} {conceived|11} {by|12} {the|} {Holy|13} {Spirit|14},",
        "{born|15} {of|16} {the|} {Virgin|17} {Mary|18},",
        "{suffered|19} {under|20} {Pontius|21} {Pilate|22},",
        "{was|23} {crucified|23}, {died|24}, {and|25} {was|26} {buried|26}.",
        // No other language states the subject, so the "he"s have no counterpart.
        "{He|} {descended|28} {into|29} {hell|30};",
        "{the|} {third|31} {day|32} {he|} {rose|33} {again|33} {from|34} {the|} {dead|35};",
        "{he|} {ascended|36} {into|37} {heaven|38},",
        "{and|39} {sits|40} {at|41} {the|} {right|42} {hand|43} {of|44} {God|45} {the|} {Father|46} {almighty|47};",
        "{from|48} {thence|48} {he|} {shall|49} {come|49} {to|50} {judge|50} {the|} {living|51} {and|52} {the|} {dead|53}.",
      ],
      es: [
        // Spanish and Japanese repeat "I believe" where English and Latin join with "and".
        "{Creo|54} {en|2} {Jesucristo|3,4}, {su|5} {único|6} {Hijo|7}, {nuestro|8} {Señor|9},",
        // "por obra y gracia del", by the work and grace of, is the whole of "by".
        "{que|10} {fue|11} {concebido|11} {por|12} {obra|12} {y|12} {gracia|12} {del|12} {Espíritu|14} {Santo|13},",
        // Santa, holy, is a Spanish addition with no counterpart in the others.
        "{nació|15} {de|16} {Santa|} {María|18} {Virgen|17},",
        // "bajo el poder de", under the power of, is the whole of "under".
        "{padeció|19} {bajo|20} {el|20} {poder|20} {de|20} {Poncio|21} {Pilato|22},",
        "{fue|23} {crucificado|23}, {muerto|24} {y|25} {sepultado|26},",
        "{descendió|28} {a|29} {los|} {infiernos|30},",
        // al and に say "on" the third day, where English and Latin leave it implied.
        "{al|55} {tercer|31} {día|32} {resucitó|33} {de|34} {entre|34} {los|} {muertos|35},",
        "{subió|36} {a|37} {los|} {cielos|38}",
        // derecha is "right hand" in one word.
        "{y|39} {está|40} {sentado|40} {a|41} {la|} {derecha|42,43} {de|44} {Dios|45}, {Padre|46} {todopoderoso|47}.",
        // The a before vivos marks people as the ones judged, and has no counterpart.
        "{Desde|48} {allí|48} {ha|49} {de|49} {venir|49} {a|50} {juzgar|50} {a|} {vivos|51} {y|52} {muertos|53}.",
      ],
      ja: [
        // 父の, the Father's, says whose Son he is, as "his" does.
        "{父[ちち]|5}{の|5}{ひとり|6}{子[ご]|7}、{わたしたち|8}{の|8}{主[しゅ]|9}{イエス|3}・{キリスト|4}{を|2}{信[しん]じます|54}。",
        // Japanese starts a new sentence with 主, the Lord, where the others go on with "who".
        "{主[しゅ]|10}{は|}{聖[せい]霊[れい]|13,14}{によって|12}{やどり|11}、",
        "{おとめ|17}{マリア|18}{から|16}{生[う]まれ|15}、",
        // 苦しみを受け, received suffering, is the whole of "suffered".
        "{ポンティオ|21}・{ピラト|22}{のもとで|20}{苦[くる]しみ|19}{を|}{受[う]け|19}、",
        // 十字架につけられて, was fixed to the cross, is the whole of "was crucified".
        "{十[じゅう]字[じ]架[か]|23}{に|23}{つけられて|23}{死[し]に|24}、{葬[ほうむ]られ|26}、",
        // 陰府 is read よみ only in scripture and the Creed, so voices need its pronunciation.
        "{陰府[よみ]<よみ>|30}{に|29}{下[くだ]り|28}、",
        "{三日[みっか]目[め]|31,32}{に|55}{死[し]者[しゃ]|35}{のうちから|34}{復[ふっ]活[かつ]し|33}、",
        "{天[てん]|38}{に|37}{昇[のぼ]って|36}、",
        // 座, the seat, is the place at the right where the others name the hand.
        "{全[ぜん]能[のう]|47}{の|47}{父[ちち]|46}{である|}{神[かみ]|45}{の|44}{右[みぎ]|42}{の|}{座[ざ]|43}{に|41}{着[つ]き|40}、",
        // ために, in order to, carries the "to" of "to judge".
        "{生[せい]者[しゃ]|51}{と|52}{死[し]者[しゃ]|53}{を|}{裁[さば]く|50}{ために|50}{来[こ]られます|49}。",
      ],
      la: [
        "{Et|1} {in|2} {Iesum|3} {Christum|4}, {Fílium|7} {eius|5} {únicum|6}, {Dóminum|9} {nostrum|8},",
        "{qui|10} {concéptus|11} {est|11} {de|12} {Spíritu|14} {Sancto|13},",
        "{natus|15} {ex|16} {María|18} {Vírgine|17},",
        "{passus|19} {sub|20} {Póntio|21} {Piláto|22},",
        "{crucifíxus|23}, {mórtuus|24}, {et|25} {sepúltus|26},",
        "{descéndit|28} {ad|29} {ínferos|30},",
        "{tértia|31} {die|32} {resurréxit|33} {a|34} {mórtuis|35},",
        "{ascéndit|36} {ad|37} {caelos|38},",
        // déxteram is "right hand" in one word, and Dei is genitive, fusing the "of".
        "{sedet|40} {ad|41} {déxteram|42,43} {Dei|44,45} {Patris|46} {omnipoténtis|47},",
        "{inde|48} {ventúrus|49} {est|49} {iudicáre|50} {vivos|51} {et|52} {mórtuos|53}.",
      ],
    },
    {
      // 1 I, 2 believe, 3 in, 4 Holy (Spirit), 5 Spirit, 6 holy (Church), 7 catholic, 8 Church,
      // 9 communion, 10 of (saints), 11 saints, 12 forgiveness, 13 of (sins), 14 sins,
      // 15 resurrection, 16 of (the body), 17 body, 18 and, 19 life, 20 everlasting, 21 Amen
      en: [
        "{I|1} {believe|2} {in|3} {the|} {Holy|4} {Spirit|5},",
        "{the|} {holy|6} {catholic|7} {Church|8},",
        "{the|} {communion|9} {of|10} {saints|11},",
        "{the|} {forgiveness|12} {of|13} {sins|14},",
        "{the|} {resurrection|15} {of|16} {the|} {body|17},",
        "{and|18} {life|19} {everlasting|20}.",
        "{Amen|21}.",
      ],
      es: [
        "{Creo|1,2} {en|3} {el|} {Espíritu|5} {Santo|4},",
        "{la|} {santa|6} {Iglesia|8} {católica|7},",
        "{la|} {comunión|9} {de|10} {los|} {santos|11},",
        "{el|} {perdón|12} {de|13} {los|} {pecados|14},",
        // carne, the flesh, is the body that rises, as carnis is in Latin.
        "{la|} {resurrección|15} {de|16} {la|} {carne|17}",
        "{y|18} {la|} {vida|19} {eterna|20}.",
        "{Amén|21}.",
      ],
      ja: [
        "{聖[せい]霊[れい]|4,5}{を|3}{信[しん]じ|2}、",
        "{聖[せい]なる|6}{普[ふ]遍[へん]|7}{の|7}{教[きょう]会[かい]|8}、",
        "{聖[せい]徒[と]|11}{の|10}{交[まじ]わり|9}、",
        "{罪[つみ]|14}{の|13}{ゆるし|12}、",
        "{からだ|17}{の|16}{復[ふっ]活[かつ]|15}、",
        // Japanese says "believe" a second time, after the list it governs.
        "{永[えい]遠[えん]|20}{の|20}{いのち|19}{を|3}{信[しん]じます|2}。",
        "{アーメン|21}。",
      ],
      la: [
        // Latin goes on from the first Stanza's Credo with "and in", where the others say
        // "I believe" again, so Et has no counterpart here.
        "{Et|} {in|3} {Spíritum|5} {Sanctum|4},",
        "{sanctam|6} {Ecclésiam|8} {cathólicam|7},",
        // sanctorum, carnis and peccatorum are genitive, each fusing the "of" into its noun.
        "{sanctórum|10,11} {communiónem|9},",
        "{remissiónem|12} {peccatórum|13,14},",
        "{carnis|16,17} {resurrectiónem|15},",
        "{vitam|19} {aetérnam|20}.",
        "{Amen|21}.",
      ],
    },
  ],
};
