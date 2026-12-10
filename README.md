# Rosary Stone

Pray the rosary in two languages side by side. One language is read aloud by the device's
built-in text-to-speech; each word lights up as it is spoken, along with the matching words
in the other language.

Runs entirely in the browser and is meant to be served from GitHub Pages. No backend.

## Status

`test/index.html` is a single-file prototype with the Hail Mary in English, Spanish, Japanese
and Latin (Latin is text only). Use it to check, per device and browser:

- which voices are available,
- whether the browser reports word positions while speaking (`onboundary`), or the page has
  to estimate the timing.

Open it, pick a spoken and a follow language, press **Play all**, then **Copy report**.

## Text format

Each language is a list of stanzas; each stanza is a list of phrase lines. Words are written
as `{word|units}`, where units are meaning ids shared across languages within a stanza:

```
en: '{Hail|1} {Mary|2}'
ja: '{アヴェ|1}・{マリア|2}'
```

When a word is spoken, every word in the other language sharing one of its units is highlighted.
