/* Babora - petits outils partages par les demos du Labo */
const CFG = window.CONFIG || {};
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const wa = t => `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(t)}`;
const finePointer = matchMedia("(hover:hover) and (pointer:fine)").matches;
const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
const lerp = (a, b, t) => a + (b - a) * t;
/* la selection n'est gardee que si le visiteur a accepte */
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { if (window.BBConsent && !BBConsent.allowed()) return; localStorage.setItem(k, v); } catch (e) { } } };
const JOURS_L = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const io = { observe() { } };
const casa = () => { const c = BA.casa(); return { ...c, wd: c.d }; };
const toMin = t => { const [h, m] = t.split(":"); return +h * 60 + +m; }, fmtH = t => t.replace(":00", " h").replace(":", " h ");
const toastBox = Object.assign(document.createElement("div"), { className: "toasts" }); toastBox.setAttribute("role", "status"); document.body.append(toastBox);
function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; toastBox.append(t); setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 400); }, 2400); }
const GLY = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz0123456789";
function scramble(el) {
  if (el._sc) return; const orig = el.dataset.text || el.textContent; el.dataset.text = orig; if (reduced) return; let f = 0; el._sc = 1;
  const run = () => { el.textContent = [...orig].map((ch, i) => i < f / 2 || ch === " " ? ch : GLY[Math.random() * GLY.length | 0]).join(""); if (f++ < orig.length * 2) requestAnimationFrame(run); else { el.textContent = orig; el._sc = 0; } };
  run();
}
function confetti(n = 140) {
  if (reduced) return; const cv = document.createElement("canvas"); cv.className = "confetti"; document.body.append(cv);
  const ctx = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.scale(dpr, dpr);
  const cols = ["#23463a", "#9a4a2c", "#ffc46b", "#2f5570", "#f1f1ee"];
  const P = Array.from({ length: n }, () => ({ x: innerWidth / 2, y: innerHeight * .6, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 6, r: Math.random() * 6 + 4, c: cols[Math.random() * 5 | 0], a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
  let f = 0; (function loop() { ctx.clearRect(0, 0, innerWidth, innerHeight); P.forEach(p => { p.vy += .4; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); }); if (f++ < 200) requestAnimationFrame(loop); else cv.remove(); })();
}
async function copy(text, msg = "Copié") { try { await navigator.clipboard.writeText(text); toast(msg); } catch (e) { prompt("Copiez :", text); } }
