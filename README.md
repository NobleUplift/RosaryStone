# Introduction

> In the beginning was the Word, and the Word was with God, and the Word was God. He was with God
> in the beginning. Through him all things were made; without him nothing was made that has been
> made. In him was life, and that life was the light of all mankind. The light shines in the
> darkness, and the darkness has not overcome it.
>
> John 1:1-5 (NIV)

_For my friend Jesus, may he succeed in his goal of learning Japanese and spreading the Faith._

There is a disconnect between Christians in modernity and our spiritual predecessors in regard to language.
It was not long ago that our Founding Fathers and members of high society were expected to be fluent in
their own tongue, Latin, and Greek. Before them, people knew the lingua franca and their mother tongue.
Criticisms of class divide need only look to the Protestant Reformation, where it was believed
that it was our moral obligation to teach children of all classes how to read and write. Criticisms of
colonialism need only look at the alphabets that Christian missionaries created for languages that had
never been written down, and which would have almost no record today without them: Lisu, Mizo, and the
syllabics still in official use for Cree and Inuktitut.

Whether consciously known by our ancestors or subconsciously known by moderns, this focus on the Word
is not simply a matter of the Gospel or the Bible, but rather the Word itself. No other religion has
this focus on preserving minority languages. [Ethnologue](https://www.ethnologue.com/) is the clearest
evidence of this. It is a work of linguistics rather than theology, yet it is published by SIL
International, a Christian organization, which also maintains the ISO 639-3 standard that assigns a code
to every known language on earth.

Therefore, there is a subtext to Christ's words "Go into all the world and preach the gospel to all
creation" (Mark 16:15, NIV), and it is this:

**Christians have a moral obligation to learn multiple languages.**

It would indeed be quite a struggle if the apostles went out into all of the world, knowing only one
language, and attempted to preach the Gospel. It is implied in the words of Christ and the gift at
Pentecost that language is integral to the Word. Therefore, I call on you, my fellow Christians, to
use this app to learn another language. May it be the tongue of your ancestors, or the tongue of your
friends, or simply a language that you love. To love the Word is to love Christ, so go forth into the
world and show your love through speech!

## Rosary Stone

Pray in two languages side by side. One language is read aloud by the device's built-in
text-to-speech; each word lights up as it is spoken, along with the words that mean the same thing
in the other language. The highlight jumps around when word order differs, which is the point: it
shows you how two languages carry the same meaning differently.

Runs entirely in the browser and is served from GitHub Pages. No backend, no account, no network
calls of our own.

Every language can be spoken or followed: English, Spanish, Japanese and Latin. A language is
spoken with whatever voices the device has installed. Almost no device has a Latin voice, so Latin
is read by an Italian voice instead: each word is respelled in Italian spelling, following the
ecclesiastical pronunciation in the Liber Usualis, and the voice picker marks those voices as
Italian. A real Latin voice, where a device has one, comes first and hears the Latin unchanged.
Without a voice for the spoken language, playback stays disabled.

Latin is shown with its stress accents, as in _grátia_ and _Dóminus_, taken from
[Rosary Prayers in Latin](https://www.prayinglatin.com/prayers-of-the-rosary-in-latin/) on
PrayingLatin.com, since the texts' own sources print it unaccented. Each Latin column cites it
beneath its source.

## Status

v1 is live at **https://nobleuplift.github.io/RosaryStone/**, as specified in
[issue #1](https://github.com/NobleUplift/RosaryStone/issues/1). It covers the five repeated prayers
of the Rosary in all four languages, practised one at a time with a repeat count of 1, 3, 10 or
until stopped. The Apostles' Creed and the Hail Holy Queen can be read in both columns but are not
aligned or spoken yet. The Rosary itself, with its decades and bead counter, comes after.

Device reports are collected after the v1 release, through the diagnostics panel: open the app with
`#diagnostics`, play a Prayer, then press **Copy report**. It lists the voices the device offers and
whether the browser reports where it is in the text while speaking or the page estimates the timing.

## Text format

A **Prayer** is a list of **Stanzas**, and a Stanza is a list of **Phrases**. A Phrase is one chunk
said in a single breath, with a pause at the end, and it is spoken as exactly one utterance.

Words are written `{word|concepts}`. A **Concept** is a meaning that words in different languages
can share, written as an id scoped to one Stanza, so ids restart at 1 in each:

```
en: '{Hail|1} {Mary|2}'
ja: '{アヴェ|1}・{マリア|2}'
```

A word may carry several Concepts or none. When a word is spoken, every word in the follow
language's same Stanza sharing one of its Concepts is highlighted. Two words sharing a Concept are
**aligned**. Japanese words are located by character range rather than by spaces.

Each Prayer's id is its **Slug**, its Latin name lowercased and hyphenated (`ave-maria`), as
recorded in [ADR-0003](./docs/adr/0003-latin-slugs-as-prayer-ids.md). A link can carry the Prayer,
the languages, the speed and the repeat count in its fragment, and the page keeps the fragment in
step with the controls:

```
#prayer=ave-maria&spoken=ja&follow=en&speed=1&repeat=10
```

A `diagnostics` key anywhere in the fragment opens the diagnostics panel, and its absence keeps the
panel closed, so `#diagnostics` alone still works as a link for collecting a report.

Why this is annotated by hand rather than computed is recorded in
[ADR-0002](./docs/adr/0002-word-level-concept-ids-for-alignment.md).

## Development

TypeScript built with `deno bundle`, with no Node and no `node_modules`. The reasoning, including
why there is no Vite here, is in
[ADR-0001](./docs/adr/0001-deno-bundle-instead-of-node-and-vite.md). `deno task build` bundles the
app, `deno task stage` assembles the site in `_site`, and `deno task test` runs the tests.

GitHub Actions deploys to Pages on every push to `master`. The branch is `master`, never `main`.

## Documentation

- [`GLOSSARY.md`](./GLOSSARY.md): the project's vocabulary. Worth reading before naming anything,
  since several terms are deliberately narrow. A Phrase is not a line, a Stanza is not a part, a
  Concept is not a unit, and a Step is not a bead.
- [`docs/adr/`](./docs/adr/): decisions that would otherwise look arbitrary later.
- [`docs/agents/`](./docs/agents/): where issues live and how agents should read the docs above.
