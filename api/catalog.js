import { readJSON, CATALOG } from "./_store.js";
import { addCacheTag } from "@vercel/functions";

/* Public, CDN-cached copy of the editable catalogue. The admin purges the "catalog" tag on every save. */
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  let doc = {};
  try { const r = await readJSON(CATALOG); if (r && r.data) doc = r.data; } catch (e) { console.error(e); }
  try { await addCacheTag("catalog"); } catch (_) {}
  res.setHeader("Vercel-Cache-Tag", "catalog");
  res.setHeader("Vercel-CDN-Cache-Control", "public, max-age=900, stale-while-revalidate=60");
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  return res.status(200).json(doc);
}
