import { assertEquals } from "@std/assert";
import { hailMary } from "../prayers/hail_mary.ts";
import { latinAsItalian } from "./latin.ts";
import { parsePrayer, spokenPhrase, wordsAt } from "./text.ts";

Deno.test("ti before a vowel is said tsi, spelled zi", () => {
  assertEquals(latinAsItalian("gratia"), "grazia");
  assertEquals(latinAsItalian("tentationem"), "tentazionem");
});

Deno.test("ti after s, x or t, or before a consonant, stays ti", () => {
  assertEquals(latinAsItalian("ostium"), "ostium");
  assertEquals(latinAsItalian("mixtio"), "micstio");
  assertEquals(latinAsItalian("Attius"), "Attius");
  assertEquals(latinAsItalian("quotidianum"), "quotidianum");
});

Deno.test("ae and oe are said e", () => {
  assertEquals(latinAsItalian("caelum"), "celum");
  assertEquals(latinAsItalian("coeli"), "celi");
  assertEquals(latinAsItalian("nostrae"), "nostre");
});

Deno.test("y and j are said i", () => {
  assertEquals(latinAsItalian("martyr"), "martir");
  assertEquals(latinAsItalian("Jesu"), "Iesu");
});

Deno.test("h is silent, except as k in mihi and nihil", () => {
  assertEquals(latinAsItalian("hodie"), "odie");
  assertEquals(latinAsItalian("Hora"), "Ora");
  assertEquals(latinAsItalian("mihi"), "michi");
  assertEquals(latinAsItalian("nihil"), "nichil");
});

Deno.test("ch is k, spelled ch only before e and i", () => {
  assertEquals(latinAsItalian("Cherubim"), "Cherubim");
  assertEquals(latinAsItalian("pulchra"), "pulcra");
  assertEquals(latinAsItalian("Christus"), "Cristus");
});

Deno.test("th is t", () => {
  assertEquals(latinAsItalian("thronus"), "tronus");
});

Deno.test("x is ks, and xc before e or i is ksh", () => {
  assertEquals(latinAsItalian("maxime"), "macsime");
  assertEquals(latinAsItalian("excelsis"), "ecscelsis");
});

Deno.test("an acute stress accent becomes Italian's grave accent", () => {
  assertEquals(latinAsItalian("Dóminus"), "Dòminus");
  assertEquals(latinAsItalian("sanctificétur"), "sanctificètur");
  assertEquals(latinAsItalian("líbera"), "lìbera");
  assertEquals(latinAsItalian("Advéniat"), "Advèniat");
  assertEquals(latinAsItalian("indúcas"), "indùcas");
});

Deno.test("the other rules still apply beside an accented vowel", () => {
  assertEquals(latinAsItalian("tentatiónem"), "tentaziònem");
  assertEquals(latinAsItalian("hódie"), "òdie");
  assertEquals(latinAsItalian("misericórdiae"), "misericòrdie");
  assertEquals(latinAsItalian("Chérubim"), "Chèrubim");
});

Deno.test("what Italian already spells the Latin way is left alone", () => {
  for (const word of ["Regina", "regnum", "qui", "ecce", "descendit", "misericordia", "Dei"]) {
    assertEquals(latinAsItalian(word), word);
  }
});

Deno.test("an Italian voice reads the whole Hail Mary respelled, its words still aligned", () => {
  const prayer = parsePrayer(hailMary);
  const spoken = prayer.phrases.la.map((phrase) => spokenPhrase(phrase, "la", "it-IT"));

  assertEquals(spoken.map((s) => s.text), [
    "Ave Marìa",
    "gràzia plena",
    "Dòminus tecum.",
    "Benedìcta tu in mulièribus",
    "et benedìctus fructus ventris tui, Iesus.",
    "Sancta Marìa",
    "Mater Dei",
    "ora pro nobis peccatòribus",
    "nunc et in ora mortis nostre",
    "Amen.",
  ]);

  prayer.phrases.la.forEach((phrase, p) => {
    phrase.words.forEach((_, w) => {
      const { start, end } = spoken[p].words[w];
      assertEquals(wordsAt(spoken[p], start, end - start), [w], `${phrase.words[w].text}`);
    });
  });
});

Deno.test("a Latin voice hears the Latin unrespelled", () => {
  const prayer = parsePrayer(hailMary);
  for (const phrase of prayer.phrases.la) {
    assertEquals(spokenPhrase(phrase, "la", "la").text, phrase.text);
  }
});
