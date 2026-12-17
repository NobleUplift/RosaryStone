# Cookieless analytics instead of Google Analytics

The app wants two things measured: how many Visits it gets and how many Recitations are prayed, and
which controls people actually pray with (whether anyone uses ×3, for instance). Google Analytics 4
can do both, but it sets cookies, so EU visitors must opt in first and a translated consent banner
would sit above every prayer. Visitors who decline go uncounted, which undercounts exactly the
number the visit count is for. Instead the app uses two cookieless tools that need no banner:
**GoatCounter** counts Visits and Recitations and serves the public prayer counter, and **Umami
Cloud** records control usage as events with properties. Neither stores anything in the browser,
and a browser sending Global Privacy Control sends nothing to either.

## Considered options

GA4 behind a consent library (orestbida/cookieconsent v3 was the best fit) was the main
alternative. It offers the richest analysis, but brings the banner, its translations, re-asking
every few months, and exposure to the pending CJEU appeal against the EU-US Data Privacy Framework.
Google's certified-CMP requirement applies only to sites with ads, so it was not the deciding
factor.

One tool for everything was considered. GoatCounter events have no properties, so a settings
snapshot would have to be packed into the event name. Umami's API needs a secret token, which a
static page on GitHub Pages cannot keep, so Umami cannot serve a public counter. Each tool does the
part it can.

Cloudflare Web Analytics and Counter.dev are cookieless and free but have no custom events.

## Consequences

The two tools will not agree exactly, since each filters bots its own way. GoatCounter is the
source for the counts and Umami for everything else.

A/B tests that remember a visitor's group would need browser storage, which needs consent and
would bring the banner back. Any experiment assigns its group per Visit, in memory.
