# Data Format Converter (`Data_Format_Converter`)

A schema-aware Node.js data exchange pipeline for converting and validating **XML**, **JSON**, and **YAML** payloads against `schema/players.xsd`. It includes a centralized conversion engine, a CLI with safe-overwrite guards, round-trip verification tests, and a minimalist white/black web interface.

## Overview

In data exchange workflows, naive syntax conversion between XML, JSON, and YAML often loses structural fidelity (such as attributes, arrays, and numeric/date types) or silently accepts malformed documents. This project enforces **XSD validation as a mandatory gatekeeper** via `xmllint-wasm` and normalizes player records through a shared pipeline before emitting output.

> **Scope note:** All conversion and validation paths are bound to `schema/players.xsd` (`<players>` / `<player>` records with `id`, `age`, `weight`, `height`, `date`, and `club` constraints). It is not a generic converter for arbitrary XML schemas.

## Key Features

- **Schema-bound validation:** Validates XML documents against `schema/players.xsd` using WebAssembly `xmllint`.
- **Bidirectional conversions:** Supports `XML <-> JSON` and `XML <-> YAML`, plus standalone XML validation.
- **Centralized pipeline (`Src/converters/pipeline.js`):** Shares normalization and XSD checks across both the CLI and HTTP server.
- **Safe CLI behavior:** Prevents accidental output overwrites and exits non-zero when validation or conversion fails.
- **Round-trip verification:** Checks parity across single- and multi-player fixtures.
- **Minimalist web UI:** Native Node.js `http` server (`Src/server.mjs`) serving a high-contrast white/black interface (`public/index.html`, `public/app.js`) for direct text-area conversion and validation.

## Tech Stack

- **Runtime:** Node.js (ES Modules, `"type": "module"`)
- **XML Parsing & Validation:** `fast-xml-parser` (`^5.12.2`), `xmllint-wasm` (`^5.3.0`)
- **YAML Processing:** `js-yaml` (`^5.6.1`)
- **Web Server & UI:** Node.js `node:http` (zero extra server dependencies), vanilla HTML/CSS/JS
- **Tooling:** npm scripts, Git / GitHub

## Project Structure

```text
Data_Format_Converter/
├── .gitignore
├── .vscode/
│   └── settings.json
├── package.json
├── package-lock.json
├── README.md
├── public/
│   ├── app.js                  # Client-side direction state, API calls, status output
│   └── index.html              # Minimalist white/black converter UI
├── samples/
│   ├── players.xml             # Single-player valid fixture
│   ├── players-multi.xml       # Multi-player valid fixture
│   └── players-invalid-age.xml # Negative test fixture failing XSD age rules
├── schema/
│   └── players.xsd             # XSD schema contract for player records
└── Src/
    ├── cli.mjs                 # Command-line entry point
    ├── roundtrip-check.mjs     # Round-trip parity test script
    ├── server.mjs              # Native HTTP server + /api/convert endpoint
    ├── converters/
    │   ├── normalize.js        # Schema-aware normalization & array/attribute mapping
    │   ├── pipeline.js         # Orchestrates parsing, normalization, XSD checks, serialization
    │   ├── xml-json.js         # XML <-> JSON conversion helpers
    │   └── xml-yaml.js         # XML <-> YAML conversion helpers
    └── validator/
        ├── validate-players.js # XSD validation wrapper using xmllint-wasm
        └── validate-sample.mjs # Sample validation runner
```

## User Documentation

> Run every command from the **project root** (`Data_Format_Converter/`) so relative schema paths such as `schema/players.xsd` resolve correctly.

### 1. Run Round-Trip Tests

```bash
npm test
```

### 2. Use the CLI

```bash
npm run convert -- --help
```

Typical workflows:

- Convert valid XML to JSON or YAML and validate it against `schema/players.xsd`.
- Convert JSON or YAML back to XML. The command is rejected with a non-zero exit code if the resulting XML violates `players.xsd`.
- Existing output files are not overwritten unless your CLI flags explicitly allow it.

### 3. Use the Web Interface

1. Start the server. It uses port `3000` by default. Set `PORT` if that port is busy.

   ```bash
   npm run web
   ```

   PowerShell example on port `3001`:

   ```powershell
   $env:PORT = 3001; npm run web
   ```

2. Open http://localhost:3000 (or http://localhost:3001).
3. Select a mode button: **XML -> JSON**, **JSON -> XML**, **XML -> YAML**, **YAML -> XML**, or **Validate XML**.
4. Paste your payload into the left editor and click **Convert & Validate**.
5. Check the converted output on the right and the XSD status bar below it (`OK`, or `ERROR` with the validation details).

## HTTP API Reference

### `POST /api/convert`

**Request body (JSON):**

```json
{
  "direction": "xml-to-json",
  "content": "<players>...</players>",
  "filename": "editor-input"
}
```

Supported `direction` values: `xml-to-json`, `json-to-xml`, `xml-to-yaml`, `yaml-to-xml`, `validate-xml`.

**Responses:**

| Status | Meaning | Body |
| :--- | :--- | :--- |
| `200` | Success | `{ "ok": true, "output": "..." }` |
| `400` | Malformed JSON or unsupported direction | error message |
| `422` | XSD validation or conversion failure | `{ "ok": false, "error": "..." }` |

## Limitations & Troubleshooting

| Problem | Explanation / Fix |
| :--- | :--- |
| **Strict schema coupling** | Non-player XML documents fail XSD validation (`422` in the web UI). |
| **Port conflicts (`EADDRINUSE`)** | Stop any running `node ./Src/server.mjs` instance, or set another port with `PORT`. |
| **Working directory** | Always launch `npm test`, `npm run convert`, and `npm run web` from the project root. |
