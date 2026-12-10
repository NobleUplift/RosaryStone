# Deno and `deno bundle` instead of Node and Vite

The app is TypeScript with no dependencies, no framework and no JSX, served as static files from
GitHub Pages, so the only build step it needs is "turn TypeScript into one JavaScript file."
`deno bundle --platform browser --minify` does exactly that with esbuild under the hood, and brings
`deno fmt`, `deno lint`, `deno check` and `deno test` along with it, from a single installed binary
and a single `deno.json`, with no `node_modules` anywhere.

## Considered options

Vite plus TypeScript was the earlier plan and would be the unsurprising choice. It was rejected
because Vite's value is its dev server and plugin ecosystem, neither of which a dependency-free
static page needs, and because running Vite under Deno does not actually avoid Node: it still wants
a `node_modules` directory via `--node-modules-dir`, or a Deno-specific plugin to work around it.
Paying that coupling for features we would not use made no sense.

The standalone esbuild binary was the other candidate. `deno bundle` is esbuild internally, so Deno
gets us that option anyway and adds formatting, linting, type checking and a test runner.

## Consequences

No hot module reload. Development is `deno bundle --watch` plus refreshing the page, which is
acceptable for a page this size.

We are off the beaten path, so most web tutorials will not apply directly. If the app ever wants a
component framework, this decision should be revisited rather than worked around.
