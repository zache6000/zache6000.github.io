import { put, list, del, head } from "@vercel/blob";

/* Storage notes (Vercel Blob, Hobby plan):
   put() and list() are "advanced operations" (2,000 / month included), so:
   - public pages never call list(); reviews are served from one snapshot file;
   - the admin uses a single list() per refresh and caches it briefly. */

export const body = req => (typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {});
export const clean = (s, n) => String(s || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
export const cleanText = (s, n) => String(s || "").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, n);
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const saveJSON = (path, obj, opts = {}) =>
  put(path, JSON.stringify(obj), {
    access: "public", contentType: "application/json",
    addRandomSuffix: !!opts.random, allowOverwrite: !opts.random,
    ...(opts.mutable ? { cacheControlMaxAge: 60 } : {})
  });

async function fetchJSON(url, ver) {
  const r = await fetch(url + (ver ? (url.includes("?") ? "&" : "?") + "v=" + ver : ""), { cache: "no-store" });
  if (!r.ok) throw new Error("fetch " + r.status);
  return r.json();
}

/* read one blob by pathname (simple operations only) */
export async function readJSON(pathname) {
  try {
    const h = await head(pathname);
    return { data: await fetchJSON(h.url, new Date(h.uploadedAt).getTime()), url: h.url };
  } catch (e) { return null; }
}

/* remove one blob by pathname (delete is free) */
export async function removePath(pathname) {
  const h = await head(pathname).catch(() => null);
  if (h) await del(h.url);
  return !!h;
}

/* everything in the store, grouped by top-level folder (admin only) */
let cache = null;
export const bust = () => { cache = null; };
export async function listAll(maxAgeMs = 20000) {
  if (cache && Date.now() - cache.t < maxAgeMs) return cache.v;
  const blobs = [];
  let cursor;
  do {
    const page = await list({ cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  const rows = await Promise.all(blobs.map(async b => {
    try { const j = await fetchJSON(b.url, new Date(b.uploadedAt).getTime()); return { ...j, _path: b.pathname }; }
    catch (e) { return null; }
  }));
  const pick = pre => rows.filter(r => r && r._path.startsWith(pre)).sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0));
  const statusDoc = rows.find(r => r && r._path === "db/status.json") || {};
  const v = {
    pending: pick("reviews/pending/"), approved: pick("reviews/approved/"),
    subscribers: pick("subscribers/"), orders: pick("orders/"), messages: pick("messages/"),
    status: { orders: statusDoc.orders || {}, messages: statusDoc.messages || {} }
  };
  cache = { t: Date.now(), v };
  return v;
}

/* public snapshot of approved reviews, rebuilt only when the admin moderates */
export const REVIEWS_SNAPSHOT = "public/reviews.json";
const pubReview = ({ id, name, product, rating, text, at, lang }) => ({ id, name, product, rating, text, at, lang });
export async function writeReviewsSnapshot(approved) {
  const reviews = approved.map(pubReview).sort((a, b) => new Date(b.at) - new Date(a.at));
  await saveJSON(REVIEWS_SNAPSHOT, { reviews, at: new Date().toISOString() }, { mutable: true });
  return reviews;
}

/* tiny per-instance throttle for public forms */
const hits = new Map();
export function throttled(req, limit = 6, scope = "", windowMs = 10 * 60 * 1000) {
  const ip = String(req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || "?").split(",")[0].trim();
  const now = Date.now();
  const id = scope + "|" + ip;
  const arr = (hits.get(id) || []).filter(t => now - t < windowMs);
  arr.push(now); hits.set(id, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > limit;
}

export { del };

/* ---------- editable catalogue (products, site photos, settings, texts) ---------- */
export const CATALOG = "public/catalog.json";
const BLOB_IMG = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/media\/[A-Za-z0-9._-]+$/;
const ASSET = /^[a-z0-9][a-z0-9-]{0,39}$/;
const imgRef = v => { const s = String(v || "").trim(); return (BLOB_IMG.test(s) || ASSET.test(s)) ? s : ""; };
const tri = (o, n) => { const r = {}; for (const l of ["fr", "en", "ar"]) { const v = cleanText(o && o[l], n); if (v) r[l] = v; } return r; };
const money = (v, max = 100000) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : 0; };
const safeHTML = s => String(s || "").replace(/<\s*\/?\s*(script|style|iframe|object|embed|link|meta)[^>]*>/gi, "").replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/javascript:/gi, "");
const SIZE = /^[A-Z0-9]{1,6}$/;

export function cleanCatalog(c) {
  c = c && typeof c === "object" ? c : {};
  const cf = c.config || {};
  const config = {
    pack: { qty: Math.max(0, Math.min(10, money(cf.pack && cf.pack.qty))), price: money(cf.pack && cf.pack.price) },
    delivery: { casablanca: money(cf.delivery && cf.delivery.casablanca, 2000), other: money(cf.delivery && cf.delivery.other, 2000) },
    sizes: (Array.isArray(cf.sizes) ? cf.sizes : []).map(s => String(s).toUpperCase().trim()).filter(s => SIZE.test(s)).slice(0, 10),
    instagram: clean(cf.instagram, 60).replace(/[^\w.]/g, ""), tiktok: clean(cf.tiktok, 60).replace(/[^\w.]/g, ""),
    whatsapp: String(cf.whatsapp || "").replace(/\D/g, "").slice(0, 15),
    nextDrop: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(String(cf.nextDrop || "")) ? String(cf.nextDrop).slice(0, 30) : "",
    showDrop: cf.showDrop !== false,
    sizeGuide: Object.fromEntries(["chest", "length", "shoulder", "sleeve", "hem", "hood"].map(k => [k, clean(cf.sizeGuide && cf.sizeGuide[k], 20)]))
  };
  if (!config.sizes.length) delete config.sizes;
  const seen = new Set();
  const products = (Array.isArray(c.products) ? c.products : []).slice(0, 80).map(p => {
    let id = String(p.id || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);
    if (!id || seen.has(id)) return null; seen.add(id);
    const images = (Array.isArray(p.images) ? p.images : []).map(imgRef).filter(Boolean).slice(0, 12);
    const col = p.color || {};
    const hex = /^#[0-9a-fA-F]{6}$/.test(col.hex || "") ? col.hex : "#888888";
    const sizes = (Array.isArray(p.sizes) ? p.sizes : []).map(s => String(s).toUpperCase().trim()).filter(s => SIZE.test(s)).slice(0, 10);
    const out = {
      id, name: clean(p.name, 60) || id, price: money(p.price), oldPrice: money(p.oldPrice) || 0,
      kind: tri(p.kind, 40),
      color: { hex, key: clean(col.key, 30).toLowerCase().replace(/[^a-z0-9-]/g, "") || hex.slice(1).toLowerCase(), ...tri(col, 40) },
      tagline: tri(p.tagline, 160), description: tri(p.description, 1500),
      images, card: images[0] || "", hover: images[1] || images[0] || "", photos: images.length > 0,
      hidden: !!p.hidden, soldOut: !!p.soldOut
    };
    if (sizes.length) out.sizes = sizes;
    if (!out.oldPrice || out.oldPrice <= out.price) delete out.oldPrice;
    return out;
  }).filter(Boolean);
  const s = c.site || {};
  const pid = v => { const x = String(v || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40); return seen.has(x) ? x : ""; };
  const site = {
    hero: imgRef(s.hero), heroCard: imgRef(s.heroCard), heroProduct: pid(s.heroProduct),
    feature: pid(s.feature), featureImg: imgRef(s.featureImg), about: imgRef(s.about),
    homeLook: (Array.isArray(s.homeLook) ? s.homeLook : []).map(imgRef).filter(Boolean).slice(0, 8),
    lookbook: (Array.isArray(s.lookbook) ? s.lookbook : []).map(x => Array.isArray(x) ? [imgRef(x[0]), pid(x[1])] : null).filter(x => x && x[0]).slice(0, 60)
  };
  const texts = {};
  for (const l of ["fr", "en", "ar"]) {
    const src = c.texts && c.texts[l]; if (!src || typeof src !== "object") continue;
    const o = {}; let n = 0;
    for (const k of Object.keys(src)) { if (n > 600 || !/^[a-zA-Z0-9._-]{1,60}$/.test(k)) continue; const v = safeHTML(cleanText(src[k], 2000)); if (v) { o[k] = v; n++; } }
    if (n) texts[l] = o;
  }
  return { config, products, site, texts };
}
