/**
 * Latin respelled as Italian, so an Italian voice reads it in the ecclesiastical (Roman)
 * pronunciation. Every rule follows "The reading and pronunciation of liturgical Latin" in
 * The Liber Usualis (Desclée, 1961), pp. xxxvi to xxxix:
 * https://archive.org/details/TheLiberUsualis1961
 *
 * Italian spelling already sounds most of those rules as the guide asks: c, cc, sc and g soften
 * before e and i, gn and qu are said as in Latin, and s softens between vowels. Only the spellings
 * Italian would read differently are rewritten.
 */

/** Applied in order, each to the whole lowercased text. */
interface Rule {
  readonly pattern: RegExp;
  readonly replacement: string;
}

/** Stands for the k sound of ch and of mihi and nihil until the silent h is dropped. */
const K = "\u0001";

const RULES: readonly Rule[] = [
  // p. xxxviii: ti before a vowel is "tsee", except after s, x or t.
  { pattern: /(?<![stx])ti(?=[aeiouyáéíóúý])/g, replacement: "zi" },
  // p. xxxvii: ae and oe are one sound, like e.
  { pattern: /ae|oe/g, replacement: "e" },
  // p. xxxvii: y is pronounced as i. p. xxxviii: j is treated as y, so as i before a vowel.
  // An accented ý is left for the stress rule below.
  { pattern: /[yj]/g, replacement: "i" },
  // p. xxxviii: h is k in mihi and nihil and their compounds.
  { pattern: /^([mn])ihi/, replacement: `$1i${K}i` },
  // p. xxxviii: ch is always k, which Italian spells ch before e and i, and c elsewhere.
  { pattern: /ch(?=[eiéí])/g, replacement: K },
  { pattern: /ch/g, replacement: "c" },
  // p. xxxviii: th is always t.
  { pattern: /th/g, replacement: "t" },
  // p. xxxviii: h is otherwise silent.
  { pattern: /h/g, replacement: "" },
  { pattern: new RegExp(K, "g"), replacement: "ch" },
  // p. xxxviii: x is ks, and xc before e or i is ksh, which Italian spells csc.
  { pattern: /x/g, replacement: "cs" },
  // An acute accent marks the stressed vowel. Italian marks stress with a grave accent, which
  // also gives e and o the open sounds of p. xxxvii.
  { pattern: /á/g, replacement: "à" },
  { pattern: /é/g, replacement: "è" },
  { pattern: /í|ý/g, replacement: "ì" },
  { pattern: /ó/g, replacement: "ò" },
  { pattern: /ú/g, replacement: "ù" },
];

/** Respells Latin base text as Italian. A capital first letter stays capital. */
export function latinAsItalian(base: string): string {
  let spelled = base.toLowerCase();
  for (const { pattern, replacement } of RULES) spelled = spelled.replace(pattern, replacement);

  const first = base[0];
  if (first === undefined || first === first.toLowerCase()) return spelled;

  return spelled[0].toUpperCase() + spelled.slice(1);
}
