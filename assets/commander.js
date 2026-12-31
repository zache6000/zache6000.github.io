/* Babora - commander : trois etapes, tout part sur WhatsApp */
(function () {
  "use strict";
  var BA = window.BA, C = window.CONFIG || {}, $ = BA.$, $$ = BA.$$, f = $("#form"), q = new URLSearchParams(location.search), etape = 1, ref = "", cle = "", lien = "", complet = "", court = "";
  /* le bon en PDF demande le serveur de Vercel ; ailleurs, la commande part en texte */
  var AVEC_BON = !/github\.io$/.test(location.hostname);
  function nouvelleCle() { return btoa(String.fromCharCode.apply(null, crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, "-").replace(/\//g, "_").slice(0, 22); }
  var F = { essentiel: { n: "Essentiel", p: 39 }, vitrine: { n: "Vitrine", p: 79 }, entretien: { n: "Entretien", p: 9, m: 1 }, "sur-mesure": { n: "Sur mesure", p: null } };
  var ACT = { cafe: "Café ou restaurant", salon: "Beauté, bien-être", boutique: "Boutique", cabinet: "Cabinet", cours: "École, cours" };
  if (F[q.get("formule")]) f.elements.formule.value = q.get("formule");
  if (q.get("nom")) f.elements.commerce.value = q.get("nom").slice(0, 60);
  if (ACT[q.get("metier")]) f.elements.activite.value = ACT[q.get("metier")];

  /* semaines de demarrage */
  var n = BA.casa(), lu = new Date(n.date), s = $("#debut"), i, d; lu.setDate(lu.getDate() + ((8 - lu.getDay()) % 7 || 7));
  for (i = 0; i < 5; i++) { d = new Date(lu); d.setDate(d.getDate() + 7 * i); s.add(new Option((i ? "Semaine" : "Dès que possible, semaine") + " du " + d.getDate() + " " + BA.MOIS[d.getMonth()])); }
  s.add(new Option("Pas pressé, à discuter"));
  $("#dem").textContent = "lundi " + lu.getDate() + " " + BA.MOIS[lu.getMonth()];
  var fin = new Date(n.date.getFullYear(), n.date.getMonth() + 1, 0).getDate(), mo = n.date.getDate() > fin - 3 ? (n.date.getMonth() + 1) % 12 : n.date.getMonth();
  $("#lib").textContent = Math.max(0, C.projetsParMois - C.projetsReserves) + " sur " + C.projetsParMois; $("#mois").textContent = BA.MOIS[mo];

  function acompte(x) { return x.p ? (x.m ? x.p : x.p / 2) : null; }
  function resume() {
    var x = F[f.elements.formule.value], a = acompte(x); $("#sn").textContent = x.n; $("#sp").textContent = x.p ? BA.eur(x.p) + (x.m ? " par mois" : "") : "Sur devis";
    $("#sa").textContent = !a ? "Devis gratuit sous 48 h" : x.m ? "Premier mois à payer au démarrage" : "Acompte de " + BA.eur(a) + " au démarrage";
  }
  f.addEventListener("change", function (e) { if (e.target.name === "formule") resume(); }); resume();

  function va(k, rien) {
    etape = k; $$(".volet").forEach(function (v) { v.hidden = +v.dataset.v !== k; }); $$(".pas3 li").forEach(function (l, j) { l.classList.toggle("fait", j < k); if (j === k - 1) l.setAttribute("aria-current", "step"); else l.removeAttribute("aria-current"); });
    if (!rien) { scrollTo({ top: 0, behavior: BA.calme ? "auto" : "smooth" }); var h = $(".volet:not([hidden]) h2"); if (h) h.focus({ preventScroll: true }); }
  }
  va(1, true);
  function valide() {
    var bon = true, premier; $$("[data-requis]").forEach(function (c) { var x = $("input", c), faux = !x.value.trim(); c.classList.toggle("faux", faux); x.setAttribute("aria-invalid", faux); if (faux) { bon = false; premier = premier || x; } });
    var manque = ["c_cgv", "c_rgpd", "c_age"].filter(function (k) { return !f.elements[k].checked; }); $$(".accords label").forEach(function (l) { l.classList.toggle("faux", manque.indexOf($("input", l).name) >= 0); });
    $("#err").textContent = premier ? "Il manque une information, elle est entourée en rouge." : manque.length ? "Cochez les trois cases pour continuer." : "";
    if (premier) premier.focus(); return bon && !manque.length;
  }
  $$("[data-requis] input").forEach(function (x) { x.addEventListener("input", function () { x.closest(".champ").classList.remove("faux"); x.removeAttribute("aria-invalid"); }); });
  function recap() {
    var x = F[f.elements.formule.value], a = acompte(x), v = function (k) { return f.elements[k].value.trim(); }, now = BA.casa().date;
    ref = ref || "BB-" + String(now.getFullYear()).slice(2) + ("0" + (now.getMonth() + 1)).slice(-2) + ("0" + now.getDate()).slice(-2) + "-" + Math.floor(100 + Math.random() * 900);
    var L = [["Référence", ref], ["Formule", x.n], ["Prix", x.p ? BA.eur(x.p) + (x.m ? " par mois" : "") : "Sur devis"], ["Nom", v("nom")], ["Commerce", v("commerce") + ", " + v("ville")], ["Activité", f.elements.activite.value], ["Démarrage", s.value]];
    if (v("details")) L.push(["Projet", v("details")]); if (a) L.push([x.m ? "À payer pour démarrer" : "Acompte (50 %)", BA.eur(a)]);
    var dl = $("#recap"); dl.textContent = ""; L.forEach(function (l) { var r = document.createElement("div"), t = document.createElement("dt"), b = document.createElement("dd"); t.textContent = l[0]; b.textContent = l[1]; r.append(t, b); dl.append(r); });
    cle = cle || nouvelleCle(); lien = location.origin + "/bon/" + ref + "-" + cle + ".pdf";
    var salut = "Bonjour Babora, je souhaite commander un site.\n\n";
    complet = salut + L.map(function (l) { return l[0] + " : " + l[1]; }).join("\n");
    court = salut + ["Référence : " + ref, "Formule : " + x.n + (x.p ? ", " + BA.eur(x.p) + (x.m ? " par mois" : "") : ", sur devis"), "Commerce : " + v("commerce") + ", " + v("ville"), "Nom : " + v("nom"), "", "Mon bon de commande (PDF) :", lien].join("\n");
    $("#part").href = BA.wa(AVEC_BON ? court : complet);
    var P = C.paiement || {}, u = P[f.elements.formule.value] || P.libre, p = $("#paye"); p.hidden = !u; if (u) { p.href = u; p.textContent = a ? "Payer " + (x.m ? "le premier mois, " : "l’acompte, ") + BA.eur(a) : "Payer un montant convenu"; }
  }
  var envoi = null;
  function enregistre() {
    var e = f.elements, v = function (k) { return e[k].value.trim(); };
    return fetch("/api/bon", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref: ref, cle: cle, formule: e.formule.value, commerce: v("commerce"), nom: v("nom"), ville: v("ville"), activite: e.activite.value, debut: s.value, details: v("details"), accord: e.c_rgpd.checked, piege: v("site_web") }) }).then(function (r) { return r.ok; }, function () { return false; });
  }
  function merci(bon) {
    f.hidden = true; $(".pas3").hidden = true; $("#ref").textContent = ref; $("#fini").hidden = false; $("#fini h2").focus();
    $("#bon-pret").hidden = !bon; $("#rouvre").href = BA.wa(bon ? court : complet);
    $("#bon-non").hidden = bon || !AVEC_BON; if (!bon) return;
    $("#bon-voir").href = lien;
    /* sur telephone : le fichier lui-meme, a garder ou a partager */
    if (navigator.canShare) fetch(lien).then(function (r) { return r.ok ? r.blob() : Promise.reject(); }).then(function (b) {
      var x = new File([b], "Babora-" + ref + ".pdf", { type: "application/pdf" }), p = $("#bon-part"); if (!navigator.canShare({ files: [x] })) return;
      p.hidden = false; p.onclick = function () { navigator.share({ files: [x], title: x.name }).catch(function () { }); };
    }).catch(function () { });
  }
  $("#part").addEventListener("click", function (e) { if (envoi) { e.preventDefault(); return; } envoi = AVEC_BON ? enregistre() : Promise.resolve(false); envoi.then(merci); });
  f.addEventListener("click", function (e) { if (e.target.closest("[data-suite]")) { if (etape === 2) { if (!valide()) return; recap(); } va(etape + 1); } else if (e.target.closest("[data-retour]")) va(etape - 1); });
  f.addEventListener("submit", function (e) { e.preventDefault(); if (etape < 3) { var b = $(".volet:not([hidden]) [data-suite]"); if (b) b.click(); } });

  /* la devanture, avec le nom du commerce, a l’heure de Casablanca */
  var B = window.BB, vue = $("#vue"), im = $("img", vue), cv = $("canvas", vue), T = Vitrine, v, et = B.lumiere(B.minute(new Date()), B.soleil(new Date()));
  function cadre() { var W = vue.clientWidth, H = vue.clientHeight, w = 5.9, k = W / w; return { x: -2.98, z: -.86 + H / k, w: w, h: H / k, s: k }; }
  function place() { var r = cadre(), c = B.cadre(true); im.style.cssText = "max-width:none;width:" + c.w * r.s + "px;height:" + (c.h + .35) * r.s + "px;left:" + (c.x0 - r.x) * r.s + "px;top:" + (r.z - c.z1) * r.s + "px"; if (v && v.ok) { var p = Math.min(devicePixelRatio || 1, 2); v.vue = r; v.taille(Math.round(vue.clientWidth * p), Math.round(vue.clientHeight * p)); v.dessine(); } }
  im.src = "assets/scene/p/" + B.image(et) + ".webp"; place(); addEventListener("resize", place);
  function nom() { return f.elements.commerce.value.replace(/\s+/g, " ").trim().slice(0, 28) || "Votre nom ici"; }
  function ecran() { var m = Object.keys(ACT).filter(function (k) { return ACT[k] === f.elements.activite.value; })[0] || "boutique", i = new Image(), c = document.createElement("canvas"); i.onload = function () { MINI.peint(c, { nom: nom(), metier: m, langue: "fr", teinte: "#3b5a4c" }, i); v.setEcran(c); v.dessine(); }; i.src = "assets/img/metier-" + (m === "boutique" ? "boutique-v" : m) + ".webp"; }
  Promise.all([document.fonts.load('60px "Babora Titres"', "Café"), document.fonts.load('600 60px "Babora Arabe"', "ل")]).then(function () {
    var c = B.cadre(true); v = new T(cv, { base: "assets/scene/p/", cadre: { x0: c.x0, z1: c.z1, w: c.w, h: c.h }, largeurNom: 1000 }); v.etat = et; v.setPeinture("#3b5a4c");
    return v.init();
  }).then(function () { return et.h > 0 ? v.soleil(Math.round(v.indice(et.u))) : 0; }).then(function () { if (et.h > 0) et.u = v.uDe(Math.round(v.indice(et.u))); v.ok = true; v.setNom(nom()); place(); cv.classList.add("la"); ecran(); var t; f.addEventListener("input", function (e) { if (e.target.name === "commerce") { v.setNom(nom()); v.dessine(); clearTimeout(t); t = setTimeout(ecran, 250); } }); f.addEventListener("change", function (e) { if (e.target.name === "activite") ecran(); }); }).catch(function (e) { console.info("Vitrine fixe :", e && e.message); });
})();
