// Usage: node scripts/validate-program.mjs <file-with-openui-lang>
// Parses a program against the generated spec and prints any errors.
import { readFileSync } from "node:fs";
import { createParser } from "@openuidev/lang-core";

const spec = JSON.parse(readFileSync(new URL("../src/generated/spec.json", import.meta.url), "utf8"));
const program = readFileSync(process.argv[2], "utf8");
const result = createParser(spec.schema ?? spec, spec.root ?? "PromoBoard").parse(program);
const m = result.meta;
console.log(JSON.stringify({
  root: result.root ? result.root.typeName ?? "ok" : null,
  incomplete: m.incomplete,
  errors: m.errors,
  unresolved: m.unresolved,
  orphaned: m.orphaned,
}, null, 2));
process.exit(result.root && !m.errors.length && !m.unresolved.length && !m.orphaned.length ? 0 : 1);
