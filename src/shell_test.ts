// The page and the build agree on one filename and nothing enforces it at build time: a renamed
// bundle output leaves a shell that loads a script which is not there, and a blank page deploys
// green.
Deno.test("the app shell loads the bundle that the build task emits", async () => {
  const config = JSON.parse(await Deno.readTextFile(new URL("../deno.json", import.meta.url)));
  const build: string = config.tasks.build;

  const output = build.match(/--output\s+(\S+)/)?.[1];
  if (output === undefined) {
    throw new Error("the build task does not name an output file");
  }

  const bundle = output.split("/").pop();
  const shell = await Deno.readTextFile(new URL("../index.html", import.meta.url));

  if (!shell.includes(`src="./${bundle}"`)) {
    throw new Error(`index.html does not load ./${bundle}, which the build task emits`);
  }
});
