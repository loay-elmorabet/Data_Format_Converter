import { validatePlayersXml } from "../validator/validate-players.js";
import { jsonToXml, xmlToJson } from "./xml-json.js";
import { xmlToYaml, yamlToXml } from "./xml-yaml.js";

export async function xmlToJsonValidated(xmlText, fileName = "input.xml") {
  await validatePlayersXml(xmlText, fileName);
  return xmlToJson(xmlText);
}

export async function xmlToYamlValidated(xmlText, fileName = "input.xml") {
  await validatePlayersXml(xmlText, fileName);
  return xmlToYaml(xmlText);
}

export async function jsonToXmlValidated(jsonText, fileName = "from-json.xml") {
  const xml = jsonToXml(jsonText);
  await validatePlayersXml(xml, fileName);
  return xml;
}

export async function yamlToXmlValidated(yamlText, fileName = "from-yaml.xml") {
  const xml = yamlToXml(yamlText);
  await validatePlayersXml(xml, fileName);
  return xml;
}
