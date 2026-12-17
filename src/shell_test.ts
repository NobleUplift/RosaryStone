import { assert, assertEquals } from "@std/assert";

const config = JSON.parse(await Deno.readTextFile(new URL("../deno.json", import.meta.url)));
const shell = await Deno.readTextFile(new URL("../index.html", import.meta.url));

/** Everything a page asks the site for by relative path. */
function assetsOf(page: string): string[] {
  return [...page.matchAll(/(?:src|href)="\.\/([^"]+)"/g)].map((match) => match[1]);
}

const assets = assetsOf(shell);

// The page and the build agree on filenames and nothing enforces it at build time: a renamed
// bundle or a stylesheet left out of staging deploys green as a blank or unstyled page.
Deno.test("the app shell loads the bundle that the build task emits", () => {
  const output = String(config.tasks.build).match(/--output\s+(\S+)/)?.[1];
  assert(output !== undefined, "the build task does not name an output file");

  const bundle = output.slice(output.lastIndexOf("/") + 1);
  assert(assets.includes(bundle), `index.html does not load ./${bundle}`);
});

Deno.test("every local asset the app shell references is staged for deploy", () => {
  const stage = String(config.tasks.stage);
  const missing = assets.filter((asset) => !stage.includes(asset));

  assertEquals(missing, [], "assets referenced by index.html but never staged");
  assert(assets.length > 0, "no local assets found in index.html, so this proves nothing");
});

Deno.test("every local asset a linked page references is staged for deploy", () => {
  const stage = String(config.tasks.stage);
  const pages = assets.filter((asset) => asset.endsWith(".html"));
  assert(pages.length > 0, "index.html links no other page, so this proves nothing");

  for (const page of pages) {
    const html = Deno.readTextFileSync(new URL(`../${page}`, import.meta.url));
    const missing = assetsOf(html).filter((asset) => !stage.includes(asset));
    assertEquals(missing, [], `assets referenced by ${page} but never staged`);
  }
});
