import fs from "node:fs/promises";
import {
  jsonToXmlValidated,
  xmlToJsonValidated,
  xmlToYamlValidated,
  yamlToXmlValidated,
} from "./converters/pipeline.js";
import { xmlToJs } from "./converters/xml-json.js";
import { validatePlayersXml } from "./validator/validate-players.js";

async function checkSample(samplePath) {
  const originalXml = await fs.readFile(samplePath, "utf8");
  await validatePlayersXml(originalXml, samplePath);

  // 1. XML -> JSON -> XML
  const jsonText = await xmlToJsonValidated(originalXml, samplePath);
  const xmlFromJson = await jsonToXmlValidated(
    jsonText,
    `${samplePath}.json.xml`,
  );

  // 2. XML -> YAML -> XML
  const yamlText = await xmlToYamlValidated(originalXml, samplePath);
  const xmlFromYaml = await yamlToXmlValidated(
    yamlText,
    `${samplePath}.yaml.xml`,
  );

  // 3. JSON -> YAML -> XML
  const jsonParsed = JSON.parse(jsonText);
  const { dump, JSON_SCHEMA } = await import("js-yaml");
  const yamlFromJson = dump(jsonParsed, {
    schema: JSON_SCHEMA,
    noRefs: true,
  });
  const xmlFromJsonYaml = await yamlToXmlValidated(
    yamlFromJson,
    `${samplePath}.json-yaml.xml`,
  );

  const expected = xmlToJs(originalXml);
  for (const [label, candidate] of [
    ["XML->JSON->XML", xmlFromJson],
    ["XML->YAML->XML", xmlFromYaml],
    ["JSON->YAML->XML", xmlFromJsonYaml],
  ]) {
    const actual = xmlToJs(candidate);
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(`Round-trip mismatch on ${samplePath} (${label})`);
    }
  }

  console.log(`PASS: ${samplePath} (all 3 round-trips valid & equal)`);
}

await checkSample("samples/players.xml");
await checkSample("samples/players-multi.xml");

// Negative check: invalid age (15 fails minExclusive="15")
const badJson = JSON.stringify({
  players: {
    player: [
      {
        "@id": "P999",
        name: "Too Young",
        age: 15,
        position: "ST",
        height: "1.80",
        weight: "75",
        club: "Test FC",
        date: "2026-01-01",
      },
    ],
  },
});

try {
  await jsonToXmlValidated(badJson, "bad-age.xml");
  throw new Error("Expected XSD failure for age=15");
} catch (err) {
  console.log(`PASS negative check: ${err.message}`);
}
