import { XMLBuilder, XMLParser } from "fast-xml-parser";
import { normalizePlayersObject } from "./normalize.js";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@",
  parseTagValue: false,
  trimValues: true,
});

const builder = new XMLBuilder({
  ignoreAttributes: false,
  attributeNamePrefix: "@",
  format: true,
  suppressEmptyNode: false,
});

export function xmlToJs(xmlText) {
  const raw = parser.parse(xmlText);
  return normalizePlayersObject(raw);
}

export function jsToXml(jsObj) {
  const normalized = normalizePlayersObject(jsObj);
  const body = builder.build(normalized);
  return `<?xml version="1.0" encoding="UTF-8"?>\n${body}`;
}

export function xmlToJson(xmlText, space = 2) {
  return JSON.stringify(xmlToJs(xmlText), null, space);
}

export function jsonToXml(jsonText) {
  const parsed = JSON.parse(jsonText);
  return jsToXml(parsed);
}
