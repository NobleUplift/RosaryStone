# Word-level concept ids for cross-language alignment

Highlighting the words in one language that mean the same thing as the word being spoken in another
requires knowing, per word, what it means. We encode this by hand in the prayer text itself as
`{word|concepts}`, where a concept is a small integer shared across languages and scoped to one
Stanza. A spoken word highlights every word in the follow language's same Stanza that shares one of
its concepts.

## Considered options

Phrase-level alignment only, highlighting the facing phrase rather than individual words, would
have been far cheaper: no per-word annotation, and nothing to get wrong. It was rejected because
watching the matching words light up as they are spoken is the point of the app, and because
phrase-level highlighting would make the Japanese column, where word order differs most, the least
informative rather than the most.

Computing alignment automatically was not seriously considered. It would need a word aligner and a
Japanese tokenizer at build time, both of which are wrong often enough that every prayer would need
checking by hand anyway, which is the cost we were trying to avoid.

## Consequences

Adding a language means annotating every prayer in it by hand, and adding a prayer means annotating
it in every language. The annotation is the expensive part of this project, not the code. This is
why prayer files are organised one per prayer with all languages inside: assigning concept ids
means reading all four languages of the same Stanza at once.

Concepts are scoped to a Stanza rather than a Prayer, so ids stay small and local, at the cost that
a word cannot align with a word in a different Stanza.

Ids need not be contiguous. A new Concept takes the next unused id in its Stanza, and removing one
leaves a gap rather than renumbering the ids after it in every language. Alignment compares ids as a
set and never counts through them, so a gap changes nothing a user sees.

Unannotated prayers are supported deliberately: a Prayer with `status: 'text-only'` can be read in
both columns with no concepts at all. The Apostles' Creed and the Hail Holy Queen ship this way,
which lets transcription and annotation happen as separate pieces of work.
