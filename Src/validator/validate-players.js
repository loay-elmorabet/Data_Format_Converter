import fs from "node:fs/promises";
import path from "node:path";
import { validateXML } from "xmllint-wasm";

const DEFAULT_SCHEMA_PATH = path.resolve("schema/players.xsd");
let cachedSchema = null;

async function getSchema(schemaPath = DEFAULT_SCHEMA_PATH) {
  if (!cachedSchema) {
    cachedSchema = await fs.readFile(schemaPath, "utf8");
  }
  return cachedSchema;
}

export async function validatePlayersXml(xmlText, fileName = "players.xml") {
  const schema = await getSchema();
  const result = await validateXML({
    xml: [{ fileName, contents: xmlText }],
    schema: [{ fileName: "players.xsd", contents: schema }],
  });

  if (result.errors.length > 0) {
    const details = result.errors
      .map((err) => `line ${err.line ?? "?"}: ${err.message}`)
      .join("; ");
    const error = new Error(
      `XSD validation failed for ${fileName}: ${details}`,
    );
    error.validationErrors = result.errors;
    throw error;
  }
}
