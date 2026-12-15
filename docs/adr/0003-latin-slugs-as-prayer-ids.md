# Latin slugs as Prayer ids

A shared link names its Prayer, as in `#prayer=ave-maria&spoken=ja&follow=en&speed=1&repeat=10`,
so each Prayer needs an id that is stable, readable in a URL, and not tied to any one of the
languages the app offers. Each Prayer's id is its **Slug**: its Latin name (`name.la`), lowercased
and hyphenated. The Slug is the value in the link, so there is no second table mapping ids to URL
values. A test fails if an id stops matching its Latin name.

| Prayer            | Slug                   |
| ----------------- | ---------------------- |
| Sign of the Cross | `signum-crucis`        |
| Apostles' Creed   | `symbolum-apostolorum` |
| Hail Mary         | `ave-maria`            |
| Our Father        | `pater-noster`         |
| Glory Be          | `gloria-patri`         |
| Fatima Prayer     | `oratio-fatimae`       |
| Hail Holy Queen   | `salve-regina`         |

## Considered options

There is no published identifier standard for prayers. Wikidata QIDs are opaque in a link. Sites
such as latinprayer.org use their own Latin slugs (`pater-noster`), which is the convention followed
here. English slugs (`hail-mary`, the previous ids) would privilege one of the four languages; Latin
is the Church's own language for these prayers and the name most of them are known by across
languages.

Incipits throughout were considered. Four of the Slugs are incipits already. The Sign of the Cross,
the Creed and the Fatima Prayer use their traditional Latin titles instead of their opening words
(`in-nomine-patris`, `credo-in-deum`, `o-mi-iesu`), since the Slug follows `name.la` and those are
the names shown.

## Consequences

Renaming a Prayer's Latin name renames its Slug and so breaks links already shared. Settings saved
in a browser under the earlier English ids are carried over by `RENAMED_PRAYERS` in
`src/core/settings.ts`, so returning users keep their Prayer. Links were never shared under the old
ids, so they need no such mapping.
