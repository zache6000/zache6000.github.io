/* POST : garde une commande. GET /bon/<reference>-<cle>.pdf : son bon en PDF. */
import { garde, lis } from "./_bon/stock.js";
import { pdf } from "./_bon/pdf.js";
import { FORMULES } from "./_bon/formules.js";
const REF = "BB-\\d{6}-\\d{3}", CLE = "[A-Za-z0-9_-]{22}", FICHIER = new RegExp(`^(${REF})-(${CLE})\\.pdf$`);
const vus = new Map();
function trop(k, max) { const n = Date.now(), a = (vus.get(k) || []).filter(t => n - t < 6e5); a.push(n); vus.set(k, a); if (vus.size > 4000) vus.clear(); return a.length > max; }
const ip = r => (r.headers["x-real-ip"] || String(r.headers["x-forwarded-for"] || "local").split(",")[0]).trim();
const chez = r => { try { return new URL(r.headers.origin).host === (r.headers["x-forwarded-host"] || r.headers.host); } catch { return false; } };
export default async function bon(req, res) {
  res.setHeader("Cache-Control", "private, no-store"); res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive"); res.setHeader("Referrer-Policy", "no-referrer");
  const non = (c, t) => { res.statusCode = c; res.setHeader("Content-Type", "text/plain; charset=utf-8"); res.end(t); };
  try {
    if (req.method === "POST") {
      if (!chez(req)) return non(403, "Refusé");
      if (trop("p" + ip(req), 12)) return non(429, "Réessayez dans quelques minutes.");
      const b = req.body && typeof req.body === "object" ? req.body : null;
      if (!b || b.piege || !new RegExp(`^${REF}$`).test(b.ref) || !new RegExp(`^${CLE}$`).test(b.cle) || !Object.hasOwn(FORMULES, b.formule) || b.accord !== true) return non(400, "Commande incomplète");
      const t = (k, n) => typeof b[k] === "string" ? b[k].trim().slice(0, n) : "";
      const o = { ref: b.ref, le: new Date().toISOString(), formule: b.formule, commerce: t("commerce", 60), nom: t("nom", 60), ville: t("ville", 60), activite: t("activite", 40), debut: t("debut", 60), details: t("details", 1200) };
      if (!o.commerce || !o.nom || !o.ville) return non(400, "Commande incomplète");
      await garde(`${b.ref}-${b.cle}`, o);
      return non(201, "ok");
    }
    if (req.method !== "GET" && req.method !== "HEAD") return non(405, "Non");
    const m = FICHIER.exec(new URL(req.url, "http://x").searchParams.get("f") || String(req.query?.f || ""));
    if (!m) return non(404, "Bon introuvable.");
    if (trop("g" + ip(req), 60)) return non(429, "Réessayez dans quelques minutes.");
    /* WhatsApp peut demander le bon juste avant la fin de l'enregistrement */
    let o = null; for (let i = 0; i < 5 && !o; i++) { if (i) await new Promise(r => setTimeout(r, 600)); o = await lis(`${m[1]}-${m[2]}`); }
    if (!o) return non(404, "Bon introuvable.");
    const p = await pdf(o);
    res.statusCode = 200; res.setHeader("Content-Type", "application/pdf"); res.setHeader("Content-Length", p.length); res.setHeader("Content-Disposition", `inline; filename="Babora-${o.ref}.pdf"`);
    res.end(req.method === "HEAD" ? undefined : p);
  } catch (e) { console.error("bon", e && e.message); non(500, "Le bon n’a pas pu être préparé."); }
}
