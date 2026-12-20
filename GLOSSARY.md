# Rosary Stone

A static web app that shows a prayer in two languages side by side, reads one of them aloud with
the browser's built-in speech, and highlights the spoken word along with the words that mean the
same thing in the other language.

## Language

### Prayer text

**Prayer**:
One complete text that can be prayed on its own, such as the Hail Mary or the Our Father. Has one
version per language.

**Slug**:
A Prayer's id: its Latin name, lowercased and hyphenated, such as `ave-maria`. The value a shared
link carries to name the Prayer.
_Avoid_: Key, code

**Stanza**:
A group of phrases inside a Prayer, and the scope within which concept ids are shared. A Hail Mary
has three.
_Avoid_: Part, section, verse

**Phrase**:
One chunk of a Stanza said in a single breath, with a pause at the end. Exactly one utterance when
spoken.
_Avoid_: Line, sentence

**Concept**:
A meaning that words in different languages can share, written as an id inside the word markup
`{word|concepts}`. Scoped to one Stanza, so each Stanza numbers its own from 1. A new Concept takes
the next unused id, and a retired one leaves a gap that nothing has to fill. A word may carry
several concepts or none.
_Avoid_: Unit, sense, meaning, gloss

**Reading**:
How part of a word is read, shown above it as ruby and never spoken, written in square brackets
after the characters it annotates: `{恵[めぐ]み|4}`. Furigana are Readings.
_Avoid_: Furigana, as the general term, since nothing limits Readings to Japanese

**Pronunciation**:
Text spoken in place of part of a word and never shown, written in angle brackets after the
characters it replaces: `{gratia<grazia>|3}`. It may name the one voice language it is for, as in
`<it:grazia>`, and then applies only to voices of that language.
_Avoid_: Reading, which is shown and never spoken

**Respelling**:
A word's base text rewritten in another language's spelling, so that language's voice says it as
the text's own language would. Latin is respelled as Italian for Italian voices, following the
ecclesiastical pronunciation. A Pronunciation for the voice's language comes before it, and a voice
that speaks the text's own language hears no Respelling.
_Avoid_: Transliteration, which changes the script rather than the spelling

**Aligned**:
The relationship between two words in different languages that share a Concept. Highlighting a
spoken word highlights the words aligned with it.

**Interlinear**:
The two-column reading itself: one language beside another, phrase facing phrase.

### Languages

**Spoken language**:
The language read aloud, and the one whose words drive the highlighting.

**Follow language**:
The language shown alongside, never read aloud. Any language can be either; one can be spoken only
where the device has a voice that reads it. Latin is spoken through Italian voices by Respelling,
since almost no device has a Latin voice.

### Use

**Recitation**:
One complete saying of a Prayer aloud, from its first Phrase to the end of its last. Stopping
before the last Phrase has been spoken leaves no Recitation. Each lap of a repeated Prayer is a
Recitation of its own.
_Avoid_: Repetition, which a single saying is not; prayer, which names the text

**Visit**:
One opening of the app, from the page loading until it closes or reloads, whether or not anything
is prayed in it.
_Avoid_: Session, which belongs to Devotions

### Devotions

Nothing in this section is implemented yet. The terms are fixed so that nothing else takes the
words.

**Devotion**:
A structured sequence of Steps prayed as one practice. The Rosary is a Devotion, and so is each
chaplet.

**Chaplet**:
A Devotion other than the Rosary, such as the Divine Mercy or the Seven Sorrows. Strictly the
Rosary is a chaplet too, but the narrower sense is the useful one here.

**Step**:
One position in a Devotion, carrying either a Prayer to be prayed or an announcement to be read.
"Decade 2, Hail Mary 5" names a Step.
_Avoid_: Bead, as the Glory Be and the Fatima Prayer have no bead on a physical rosary

**Position**:
Where a Step sits, as plain arithmetic: group 2 of 5, item 5 of 10. Carries no wording of its own;
each Devotion turns it into language.

**Session**:
One traversal of a Devotion in progress, including where the user currently is.

**Mystery**:
One of the twenty meditations of the Rosary, such as the Annunciation. Announced at the start of a
Decade. A Rosary term, not a general one.

**Mystery Set**:
One of the four groups of five Mysteries: Joyful, Sorrowful, Glorious, Luminous.
_Avoid_: Part, which is sometimes used for these but collides with prayer structure

**Decade**:
One Mystery's worth of the Rosary: the announcement, an Our Father, ten Hail Marys, a Glory Be and
the Fatima Prayer. A Rosary term; other Devotions group their Steps differently.
