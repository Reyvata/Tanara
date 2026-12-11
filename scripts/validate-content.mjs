// Validate every lesson JSON against content/schema/lesson.schema.json.
// Run: npm run validate:content   (also suitable for CI)
import fs from "node:fs";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(fs.readFileSync("content/schema/lesson.schema.json", "utf8"));
const ajv = new Ajv2020({ allErrors: true });
const validate = ajv.compile(schema);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

let ok = true;
for (const f of walk("content/lessons")) {
  if (!f.endsWith(".json") || f.endsWith("domains.json")) continue;
  const data = JSON.parse(fs.readFileSync(f, "utf8"));
  if (validate(data)) {
    console.log("✅", f);
  } else {
    ok = false;
    console.error("❌", f);
    for (const e of validate.errors) console.error("   ", e.instancePath, e.message);
  }
}
process.exit(ok ? 0 : 1);
