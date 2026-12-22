// Fails when a language is missing a text, has an extra one, or lost a {placeholder} or <tag>.
import { readFileSync } from "node:fs";
const load = (l) => JSON.parse(readFileSync(new URL(`../src/messages/${l}.json`, import.meta.url), "utf8"));
const flat = (o, p = "") => Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? flat(v, `${p}${k}.`) : [[p + k, v]]));
const holes = (s) => [...new Set(s.match(/(?<!(?:=\d+|one|other) )\{\w+(?=[},])|<\/?\w+>/g) ?? [])].sort().join(" ");
const en = new Map(flat(load("en")));
let bad = 0;
const report = (text) => { bad++; console.error(text); };
for (const l of ["hi", "mr"]) {
  const other = new Map(flat(load(l)));
  for (const [k, v] of en) {
    if (!other.has(k)) report(`${l}: missing ${k}`);
    else if (holes(v) !== holes(other.get(k))) report(`${l}: ${k} has "${holes(other.get(k))}", expected "${holes(v)}"`);
  }
  for (const k of other.keys()) if (!en.has(k)) report(`${l}: extra ${k}`);
}
console.log(bad ? `${bad} problem(s)` : `OK: ${en.size} texts in 3 languages`);
process.exit(bad ? 1 : 0);
