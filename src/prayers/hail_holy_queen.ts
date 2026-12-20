import type { PrayerSource } from "../core/text.ts";
import { HAIL_HOLY_QUEEN_SOURCES } from "./sources.ts";

/** Not yet annotated: plain Phrases, in four Stanzas of greeting, lament, petition and praise. */
export const hailHolyQueen: PrayerSource = {
  id: "salve-regina",
  name: {
    en: "Hail Holy Queen",
    es: "Salve",
    ja: "元后あわれみの母",
    la: "Salve Regina",
  },
  status: "text-only",
  sources: HAIL_HOLY_QUEEN_SOURCES,
  stanzas: [
    {
      en: [
        "Hail, holy Queen, Mother of mercy,",
        "Hail our life, our sweetness and our hope!",
      ],
      es: [
        "Dios te salve, Reina y Madre de misericordia,",
        "vida, dulzura y esperanza nuestra; Dios te salve.",
      ],
      ja: [
        "元后、あわれみの母、",
        "われらのいのち、喜び、希望。",
      ],
      la: [
        "Salve, Regína, Mater misericórdiae,",
        "vita, dulcédo, et spes nostra, salve.",
      ],
    },
    {
      en: [
        "To thee do we cry, poor banished children of Eve;",
        "to thee do we send up our sighs,",
        "mourning and weeping in this valley of tears.",
      ],
      es: [
        "A ti llamamos los desterrados hijos de Eva;",
        "a ti suspiramos,",
        "gimiendo y llorando, en este valle de lágrimas.",
      ],
      ja: [
        "旅路からあなたに叫ぶエバの子、",
        "なげきながら、泣きながらも、",
        "涙の谷にあなたを慕う。",
      ],
      la: [
        "Ad te clamámus, éxsules fílii Evae.",
        "Ad te suspirámus,",
        "geméntes et flentes in hac lacrimárum valle.",
      ],
    },
    {
      en: [
        "Turn then, most gracious advocate,",
        "thine eyes of mercy toward us,",
        "and after this our exile,",
        "show unto us the blessed fruit of thy womb, Jesus.",
      ],
      es: [
        "Ea, pues, Señora, abogada nuestra,",
        "vuelve a nosotros esos tus ojos misericordiosos,",
        "y después de este destierro",
        "muéstranos a Jesús, fruto bendito de tu vientre.",
      ],
      ja: [
        "われらのためにとりなす方、",
        "あわれみの目をわれらに注ぎ、",
        "尊いあなたの子イエスを",
        "旅路の果てに示してください。",
      ],
      la: [
        "Eia, ergo, advocáta nostra,",
        "illos tuos misericórdes óculos ad nos convérte.",
        "Et Iesum, benedíctum fructum ventris tui,",
        "nobis post hoc exsílium osténde.",
      ],
    },
    {
      en: ["O clement, O loving, O sweet Virgin Mary."],
      es: ["¡Oh clementísima, oh piadosa, oh dulce Virgen María!"],
      ja: ["おお、いつくしみ、恵み溢れる、", "喜びのおとめマリア。"],
      la: ["O clemens, O pia, O dulcis Virgo María."],
    },
  ],
};
