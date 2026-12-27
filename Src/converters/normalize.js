const toInt = (val) => {
  if (val === null || val === undefined || val === "") return val;
  const str = String(val).trim();
  const n = Number.parseInt(str, 10);
  return Number.isNaN(n) ? val : n;
};

const toDecimalString = (val) => {
  if (val === null || val === undefined || val === "") return "";
  const str = String(val).trim();
  const num = Number(str);
  return Number.isFinite(num) ? str : str;
};

/**
 * Normalise un objet issu du parseur XML vers le format pivot JS attendu par JSON/YAML.
 * Conserve `height` et `weight` en chaînes décimales pour préserver la précision (ex. "1.90").
 */
export function normalizePlayersObject(raw) {
  const playersNode = raw?.players ?? {};
  const rawPlayers = playersNode.player;

  const list =
    rawPlayers == null
      ? []
      : Array.isArray(rawPlayers)
        ? rawPlayers
        : [rawPlayers];

  const player = list.map((p) => ({
    "@id": String(p["@id"] ?? p.id ?? ""),
    name: String(p.name ?? ""),
    age: toInt(p.age),
    position: String(p.position ?? ""),
    height: toDecimalString(p.height),
    weight: toDecimalString(p.weight),
    club: String(p.club ?? ""),
    date: String(p.date ?? ""),
  }));

  return {
    players: {
      player,
    },
  };
}
