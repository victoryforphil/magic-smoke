import { readFile, readdir, writeFile } from "node:fs/promises";
import { build } from "esbuild";

const result = await build({
  entryPoints: ["tree.jsx"],
  bundle: true,
  format: "iife",
  jsx: "automatic",
  target: "es2022",
  minify: true,
  outfile: "app.js",
  metafile: true,
});

const packages = new Set(Object.keys(result.metafile.inputs).flatMap((path) => {
  const match = /^node_modules\/((?:@[^/]+\/)?[^/]+)\//.exec(path);
  return match ? [match[1]] : [];
}));
const licenses = [];
for (const name of [...packages].sort()) {
  // This published runtime carries React's root MIT notice in its source header.
  const directory = `node_modules/${name === "react-compiler-runtime" ? "react" : name}`;
  const filenames = (await readdir(directory)).filter((file) => /^licen[sc]e(?:\.|$)/i.test(file));
  if (filenames.length === 0) throw new Error(`License file missing for ${name}`);
  for (const filename of filenames.sort()) {
    const license = await readFile(`${directory}/${filename}`, "utf8");
    licenses.push(`${name} · ${filename}\n\n${license.trimEnd()}`);
  }
}
await writeFile("THIRD_PARTY_LICENSES.txt", licenses.join("\n\n---\n\n") + "\n");
