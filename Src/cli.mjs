import fs from "node:fs/promises";
import path from "node:path";
import {
  jsonToXmlValidated,
  xmlToJsonValidated,
  xmlToYamlValidated,
  yamlToXmlValidated,
} from "./converters/pipeline.js";

const COMMANDS = {
  "xml-to-json": xmlToJsonValidated,
  "json-to-xml": jsonToXmlValidated,
  "xml-to-yaml": xmlToYamlValidated,
  "yaml-to-xml": yamlToXmlValidated,
};

function printUsage() {
  console.error(
    [
      "Usage: node ./Src/cli.mjs <command> <inputPath> [outputPath]",
      "Commands: xml-to-json | json-to-xml | xml-to-yaml | yaml-to-xml",
    ].join("\n"),
  );
}

const [, , cmd, inputPath, outputPath] = process.argv;
const convert = COMMANDS[cmd];

if (!convert || !inputPath) {
  printUsage();
  process.exit(1);
}

let inputText;
try {
  inputText = await fs.readFile(inputPath, "utf8");
} catch (err) {
  console.error(`Failed to read input "${inputPath}": ${err.message}`);
  process.exit(1);
}

let convertedOutput;
try {
  // Runs XSD validation BEFORE/AFTER conversion in memory.
  convertedOutput = await convert(inputText, path.basename(inputPath));
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

if (outputPath) {
  await fs.mkdir(path.dirname(path.resolve(outputPath)), { recursive: true });
  await fs.writeFile(outputPath, convertedOutput, "utf8");
  console.log(`OK: wrote ${outputPath}`);
} else {
  process.stdout.write(
    convertedOutput.endsWith("\n") ? convertedOutput : `${convertedOutput}\n`,
  );
}
