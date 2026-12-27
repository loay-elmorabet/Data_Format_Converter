import { dump, load, JSON_SCHEMA } from "js-yaml";
import { jsToXml, xmlToJs } from "./xml-json.js";

export function xmlToYaml(xmlText) {
  const normalized = xmlToJs(xmlText);
  return dump(normalized, {
    schema: JSON_SCHEMA,
    noRefs: true,
    lineWidth: 120,
  });
}

export function yamlToXml(yamlText) {
  const parsed = load(yamlText, { schema: JSON_SCHEMA });
  return jsToXml(parsed);
}
