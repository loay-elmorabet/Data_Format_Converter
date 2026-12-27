import fs from "node:fs/promises";
import path from "node:path";
import { validateXML } from "xmllint-wasm";

const schemaPath = path.resolve("schema/players.xsd");
const xmlPath = path.resolve(process.argv[2] ?? "samples/players.xml");

const [xsd, xml] = await Promise.all([
  fs.readFile(schemaPath, "utf8"),
  fs.readFile(xmlPath, "utf8"),
]);

const result = await validateXML({
  xml: [{ fileName: path.basename(xmlPath), contents: xml }],
  schema: [{ fileName: path.basename(schemaPath), contents: xsd }],
});

if (result.errors.length === 0) {
  console.log(`OK: ${xmlPath} est valide selon ${schemaPath}`);
  process.exit(0);
}

console.error(`ERREUR de validation pour ${xmlPath} :`);
for (const err of result.errors) {
  console.error(`- ligne ${err.line ?? "?"} : ${err.message}`);
}
process.exit(1);
