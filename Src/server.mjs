import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  jsonToXmlValidated,
  xmlToJsonValidated,
  xmlToYamlValidated,
  yamlToXmlValidated,
} from "./converters/pipeline.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const PORT = Number(process.env.PORT || 3000);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

const CONVERTERS = {
  "xml-to-json": xmlToJsonValidated,
  "json-to-xml": jsonToXmlValidated,
  "xml-to-yaml": xmlToYamlValidated,
  "yaml-to-xml": yamlToXmlValidated,
};

function sendJson(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

async function readBody(req, maxBytes = 1_000_000) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) {
      throw new Error("Payload exceeds 1 MB limit.");
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

const server = http.createServer(async (req, res) => {
  const url = new URL(
    req.url || "/",
    `http://${req.headers.host || "localhost"}`,
  );

  if (req.method === "POST" && url.pathname === "/api/convert") {
    try {
      const raw = await readBody(req);
      const { direction, content, filename = "input" } = JSON.parse(raw);

      if (direction === "validate-xml") {
        await xmlToJsonValidated(content, filename);
        return sendJson(res, 200, {
          ok: true,
          output: "Valid against players.xsd",
        });
      }

      const fn = CONVERTERS[direction];
      if (!fn) {
        return sendJson(res, 400, {
          ok: false,
          error: `Unsupported direction: ${direction}`,
        });
      }

      const output = await fn(content, filename);
      return sendJson(res, 200, { ok: true, output });
    } catch (err) {
      const status = err instanceof SyntaxError ? 400 : 422;
      return sendJson(res, status, { ok: false, error: err.message });
    }
  }

  if (req.method === "GET" && url.pathname.startsWith("/samples/")) {
    const safeName = path.basename(url.pathname);
    try {
      const text = await fs.readFile(
        path.join(ROOT, "samples", safeName),
        "utf8",
      );
      res.writeHead(200, { "Content-Type": "application/xml; charset=utf-8" });
      return res.end(text);
    } catch {
      res.writeHead(404);
      return res.end("Sample not found");
    }
  }

  if (req.method === "GET") {
    const rel =
      url.pathname === "/" ? "index.html" : url.pathname.replace(/^\/+/, "");
    const filePath = path.resolve(PUBLIC_DIR, rel);
    if (!filePath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    try {
      const data = await fs.readFile(filePath);
      const ext = path.extname(filePath);
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
      });
      return res.end(data);
    } catch {
      res.writeHead(404);
      return res.end("Not found");
    }
  }

  res.writeHead(405);
  res.end("Method not allowed");
});

server.listen(PORT, () => {
  console.log(`Players converter UI running at http://localhost:${PORT}`);
});
