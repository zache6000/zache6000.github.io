/* Les commandes : espace prive Vercel Blob en ligne, simple dossier pour les essais. */
import { promises as fs } from "node:fs";
import path from "node:path";
const nom = k => `commandes/${k}.json`, dossier = process.env.BABORA_DONNEES;
export async function garde(k, o) {
  const t = JSON.stringify(o);
  if (dossier) { await fs.mkdir(path.join(dossier, "commandes"), { recursive: true }); return fs.writeFile(path.join(dossier, nom(k)), t, { flag: "wx" }); }
  const { put } = await import("@vercel/blob");
  await put(nom(k), t, { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: false });
}
export async function lis(k) {
  if (dossier) { try { return JSON.parse(await fs.readFile(path.join(dossier, nom(k)), "utf8")); } catch { return null; } }
  const { get } = await import("@vercel/blob");
  const r = await get(nom(k), { access: "private", useCache: false });
  return r && r.statusCode === 200 && r.stream ? new Response(r.stream).json() : null;
}
