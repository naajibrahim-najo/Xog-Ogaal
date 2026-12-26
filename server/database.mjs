import pg from "pg";

let pool;
export function database() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing");
  if (!pool) pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
  return pool;
}

export async function readCollection(name) {
  const result = await database().query(
    "SELECT entries FROM collections WHERE name = $1", [name]
  );
  return result.rows[0]?.entries || [];
}

export async function writeCollection(name, entries) {
  if (!Array.isArray(entries) || entries.length > 1000 ||
      JSON.stringify(entries).length > 2000000) throw new Error("Invalid collection");
  await database().query(
    "INSERT INTO collections (name, entries) VALUES ($1, $2::jsonb) " +
    "ON CONFLICT (name) DO UPDATE SET entries = EXCLUDED.entries, updated_at = now()",
    [name, JSON.stringify(entries)]
  );
  return entries;
}

export async function collectionHandler(req, res, name) {
  try {
    if (req.method === "GET") return res.status(200).json({ entries: await readCollection(name) });
    if (req.method !== "PUT") return res.status(405).json({ error: "Method not supported" });
    let body = req.body;
    if (!body) {
      let raw = "";
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 2000000) return res.status(413).json({ error: "Request too large" });
      }
      body = JSON.parse(raw);
    } else if (typeof body === "string") body = JSON.parse(body);
    if (!Array.isArray(body.entries)) return res.status(400).json({ error: "Expected entries array" });
    return res.status(200).json({ entries: await writeCollection(name, body.entries) });
  } catch {
    return res.status(500).json({ error: "Database request failed" });
  }
}
