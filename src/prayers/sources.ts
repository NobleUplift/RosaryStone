import type { Citation } from "../core/text.ts";

/**
 * The published texts the Prayers are taken from. Wording follows the source; line breaks,
 * punctuation and capitalisation are adapted to the Phrases. Latin stress accents follow Praying
 * Latin, spelled with ae and oe where it writes æ and œ.
 */
type Source = Omit<Citation, "note" | "accents">;

function cite(source: Source, note?: string): Citation {
  return note === undefined ? source : { ...source, note };
}

/** Accents for the Latin of every Prayer, whose sources print it unaccented. */
const PRAYING_LATIN: Source = {
  title: "Rosary Prayers in Latin",
  publisher: "PrayingLatin.com",
  url: "https://www.prayinglatin.com/prayers-of-the-rosary-in-latin/",
};

function citeLatin(source: Source, note?: string): Citation {
  return { ...cite(source, note), accents: PRAYING_LATIN };
}

/** English, with the Latin beside it. */
const COMPENDIUM: Source = {
  title: "Compendium of the Catechism of the Catholic Church",
  publisher: "Libreria Editrice Vaticana, 2005",
  url:
    "https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_en.html",
};

/** Spanish, with the Latin beside it. */
const COMPENDIO: Source = {
  title: "Compendio del Catecismo de la Iglesia Católica",
  publisher: "Libreria Editrice Vaticana, 2005",
  url:
    "https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_sp.html",
};

const INORUHANA: Source = {
  title: "日々の祈り",
  publisher: "INORUHANA",
  url: "https://inoruhana.com/ja/daily-prayers/",
};

const CATHOLIC_JAPAN: Source = {
  title: "Rosary Booklet Working Document",
  publisher: "National Catholic Awareness Conference Japan, 2020",
  url:
    "https://www.catholicjapan.org/wp-content/uploads/2020/11/Catholic-Japan-Catholic-Prayer-eBook.pdf",
};

const COVENANT_CATHOLIC: Source = {
  title: "Oh My Jesus Prayer: Full Text, Meaning, and Fatima Origins",
  publisher: "Covenant Catholic",
  url:
    "https://covenantcatholic.org/prayers-devotions/oh-my-jesus-prayer-the-origin-and-significance/",
};

const ASCENSION: Source = {
  title: "Cómo rezar el Rosario",
  publisher: "Ascension Press",
  url: "https://ascensionpress.com/cdn/shop/files/Como_rezar_el_Rosario.pdf",
};

const CATHOLIC_KYOKAI: Source = {
  title: "ロザリオの祈り方",
  publisher: "catholickyokai.com",
  url: "https://catholickyokai.com/rosary/",
};

const APPENDIX = "Appendix A, Common Prayers.";
const APENDICE = "Apéndice, Oraciones comunes.";

export const SIGN_OF_THE_CROSS_SOURCES = {
  en: cite(COMPENDIUM, APPENDIX),
  es: cite(COMPENDIO, APENDICE),
  ja: cite(INORUHANA),
  la: citeLatin(COMPENDIUM, APPENDIX),
} as const;

export const APOSTLES_CREED_SOURCES = {
  en: cite(COMPENDIUM, "Part One, Section Two."),
  es: cite(COMPENDIO, "Primera parte, segunda sección."),
  ja: cite(CATHOLIC_JAPAN, "Page 28."),
  la: citeLatin(COMPENDIUM, "Part One, Section Two."),
} as const;

export const OUR_FATHER_SOURCES = {
  en: cite(COMPENDIUM, "Part Four, Section Two. The source has no closing Amen."),
  es: cite(COMPENDIO, APENDICE),
  ja: cite(INORUHANA),
  la: citeLatin(COMPENDIO, APENDICE),
} as const;

export const HAIL_MARY_SOURCES = {
  en: cite(COMPENDIUM, APPENDIX),
  es: cite(COMPENDIO, APENDICE),
  ja: cite(INORUHANA),
  la: citeLatin(COMPENDIUM, APPENDIX),
} as const;

export const GLORY_BE_SOURCES = {
  en: cite(COMPENDIUM, APPENDIX),
  es: cite(COMPENDIO, APENDICE),
  ja: cite(INORUHANA),
  la: citeLatin(COMPENDIUM, APPENDIX),
} as const;

/** No Fatima Prayer text is published by the Holy See, in Latin or any other language. */
export const FATIMA_PRAYER_SOURCES = {
  en: cite(COVENANT_CATHOLIC),
  es: cite(ASCENSION),
  ja: cite(CATHOLIC_KYOKAI, "The closing アーメン is left out, as in the other languages."),
  la: citeLatin(COVENANT_CATHOLIC, "The closing Amen is left out, as in the other languages."),
} as const;

export const HAIL_HOLY_QUEEN_SOURCES = {
  en: cite(COMPENDIUM, "Appendix A, Common Prayers, UK version."),
  es: cite(COMPENDIO, APENDICE),
  ja: cite(INORUHANA),
  la: citeLatin(COMPENDIUM, APPENDIX),
} as const;
