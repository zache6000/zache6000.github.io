/* Babora - page d’accueil */
(function () {
  "use strict";
  var B = window.BB, BA = window.BA, C = window.CONFIG || {}, $ = BA.$, $$ = BA.$$, calme = BA.calme;
  var q = new URLSearchParams(location.search);
  var TEINTES = $$("#nommer [data-teinte]").map(function (i) { return i.value; });
  var METIERS = ["cafe", "salon", "boutique", "cabinet", "cours"];
  /* ce que le visiteur a choisi ; rien n’est enregistre sur son appareil */
  var E = {
    nom: (q.get("nom") || "").slice(0, 28), metier: METIERS.indexOf(q.get("metier")) >= 0 ? q.get("metier") : "cafe",
    langue: q.get("langue") === "ar" ? "ar" : "fr", teinte: TEINTES[+q.get("couleur") - 1] || TEINTES[0]
  };
  var racine = document.documentElement;
  function minute() { return B.minute(new Date()); }

  /* ---------- les scenes 3D ---------- */
  var scenes = [], ecran = document.createElement("canvas"), photos = {}, nomVu = "", IDEES = [["Café Atlas", "cafe"], ["Salon Yasmine", "salon"], ["Boutique Nour", "boutique"], ["Cours Al Manar", "cours"]];
  function Scene(cv, im, etat) {
    var hote = cv.parentElement.parentElement, S = this; this.cv = cv; this.im = im; this.hote = hote; this.etat = etat; this.vis = true; this.pret = false; this.but = null;
    this.mesure = function () {
      var W = hote.clientWidth, H = hote.clientHeight, p = B.debout(W, H), c = B.pose(im, W, H), r = Math.min(devicePixelRatio || 1, 2), n = W * H * r * r;
      if (n > 4.2e6) r *= Math.sqrt(4.2e6 / n);
      S.c = c; if (S.v) { S.v.vue = B.vue(W, H); S.v.taille(Math.round(W * r), Math.round(H * r)); if (S.pret) S.v.dessine(); }
      return p;
    };
    this.mesure();
  }
  Scene.prototype.demarre = function () {
    if (this.v) return this.prom; var S = this, c = this.c, v = this.v = new Vitrine(this.cv, { base: "assets/scene/" + c.d + "/", cadre: { x0: c.x0, z1: c.z1, w: c.w, h: c.h }, largeurNom: innerWidth < 700 ? 1000 : 1500, perdu: function () { S.cv.classList.remove("la"); S.pret = false; } });
    v.etat = this.etat; v.setPeinture(E.teinte);
    this.prom = v.init().then(function () { var e = S.etat; return e.h > 0 ? v.soleil(Math.round(v.indice(e.u))) : 0; }).then(function () {
      S.mesure(); v.setNom(nomVu); v.setEcran(ecran); S.pret = true; v.dessine(); S.cv.classList.add("la");
    });
    return this.prom;
  };
  function redessine() { scenes.forEach(function (s) { if (s.pret && s.vis) s.v.dessine(); }); }

  /* ---------- le nom sur l’enseigne ---------- */
  function photo(m) {
    if (photos[m]) return photos[m];
    var i = photos[m] = new Image(); i.decoding = "async"; i.onload = function () { if (E.metier === m || m === mIdee) peindre(); }; i.src = "assets/img/metier-" + (m === "boutique" ? "boutique-v" : m) + ".webp"; return i;
  }
  var mIdee = E.metier, kIdee = 0, tIdee;
  function peindre() {
    var m = E.nom ? E.metier : mIdee, p = photo(m), n = E.nom || IDEES[kIdee][0];
    MINI.peint(ecran, { nom: n, metier: m, langue: "fr", teinte: E.teinte }, p.complete && p.naturalWidth ? p : null);
    scenes.forEach(function (s) { if (s.v && s.v.gl) s.v.setEcran(ecran); }); redessine();
  }
  function afficheNom(n) {
    if (n === nomVu) return; nomVu = n;
    scenes.forEach(function (s) { if (s.v && s.v.gl) s.v.setNom(n); }); peindre();
  }
  /* tant que rien n’est ecrit, l’enseigne propose des idees */
  function idees() {
    clearInterval(tIdee); if (E.nom || calme) return;
    tIdee = setInterval(function () {
      if (E.nom || document.hidden || !scenes[0].vis || document.activeElement === champ) return;
      kIdee = (kIdee + 1) % IDEES.length; mIdee = IDEES[kIdee][1]; afficheNom(IDEES[kIdee][0]);
    }, 4600);
  }
  var champ = $("#nom"), g = $("#mini-g"), p = $("#mini-p");
  function applique(quoi) {
    if (quoi === "nom" || !quoi) { if (champ.value.trim() !== E.nom) champ.value = E.nom; clearInterval(tIdee); if (E.nom) { mIdee = E.metier; afficheNom(E.nom); } else { kIdee = 0; mIdee = IDEES[0][1]; afficheNom(IDEES[0][0]); idees(); } $$("[data-nom]").forEach(function (x) { x.textContent = E.nom || "Votre nom ici"; }); }
    if (quoi === "teinte" || !quoi) { racine.style.setProperty("--peinture", E.teinte); $$("[data-teinte]").forEach(function (i) { i.checked = i.value === E.teinte; }); scenes.forEach(function (s) { if (s.v) s.v.setPeinture(E.teinte); }); peindre(); }
    if (quoi === "metier" || !quoi) { $$("input[name=metier]").forEach(function (i) { i.checked = i.value === E.metier; }); mIdee = E.metier; if (quoi) peindre(); }
    if (quoi === "langue" || !quoi) { $$("input[name=langue]").forEach(function (i) { i.checked = i.value === E.langue; }); $(".devant").classList.toggle("rtl", E.langue === "ar"); }
    if (quoi !== "teinte") { MINI.rend(p, E); MINI.rend(g, E, true); g.inert = true; if (quoi === "metier" || quoi === "langue") p.parentElement.scrollTop = 0; }
    liens();
  }
  function parametres(tout) {
    var u = new URLSearchParams(); if (E.nom) u.set("nom", E.nom); if (E.metier !== "cafe" || tout) u.set("metier", E.metier);
    var k = TEINTES.indexOf(E.teinte) + 1; if (k > 1) u.set("couleur", k); if (E.langue === "ar") u.set("langue", "ar"); return u.toString();
  }
  var NOMS = { cafe: "Café ou restaurant", salon: "Salon", boutique: "Boutique", cabinet: "Cabinet", cours: "Cours ou école" }, NT = ["vert volet", "bleu port", "terre rouge", "safran", "noir encre"];
  function liens() {
    var u = parametres(true), l = "https://babora.vercel.app/?" + u;
    $("#envoyer").href = BA.wa("Bonjour Babora, voici mon idée de site :\n" + (E.nom ? "- Nom : " + E.nom + "\n" : "") + "- Métier : " + NOMS[E.metier] + "\n- Couleur : " + NT[TEINTES.indexOf(E.teinte)] + (E.langue === "ar" ? "\n- Langue : arabe" : "") + "\n- Aperçu : " + l);
    $$("[data-commander]").forEach(function (a) { var v = new URLSearchParams(); if (a.dataset.commander) v.set("formule", a.dataset.commander); if (E.nom) v.set("nom", E.nom); if (E.nom || E.touche) v.set("metier", E.metier); a.href = "commander.html" + (v.toString() ? "?" + v : ""); });
  }
  champ.addEventListener("input", function () { E.nom = champ.value.replace(/\s+/g, " ").trimStart().trimEnd(); applique("nom"); });
  champ.addEventListener("focus", function () { if (innerWidth < 900) setTimeout(function () { var r = $("#nommer").getBoundingClientRect(); if (r.top > 120 || r.top < 70) scrollBy({ top: r.top - 84, behavior: calme ? "auto" : "smooth" }); }, 260); });
  $("#nommer").addEventListener("submit", function (e) { e.preventDefault(); champ.blur(); $("#essayer").scrollIntoView({ behavior: calme ? "auto" : "smooth" }); });
  document.addEventListener("change", function (e) {
    var i = e.target; if (i.matches("[data-teinte]")) { E.teinte = i.value; applique("teinte"); }
    else if (i.name === "metier") { E.metier = i.value; E.touche = 1; applique("metier"); }
    else if (i.name === "langue") { E.langue = i.value; applique("langue"); }
  });
  MINI.ecoute(p);
  $("#copier").addEventListener("click", function () {
    var l = "https://babora.vercel.app/?" + parametres(true);
    (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(function () { BA.dire("Lien copié"); }, function () { prompt("Votre lien :", l); });
  });
  function echelle() { $$(".devant .ecran").forEach(function (x) { var w = x.classList.contains("ecran") && x.querySelector(".grand") ? 1180 : 360; x.style.setProperty("--k", x.clientWidth / w); var m = x.firstElementChild; if (w === 360) x.style.setProperty("--k", x.clientWidth / 360), m.style.marginBottom = (x.clientWidth / 360 - 1) * m.offsetHeight + "px"; }); }

  /* ---------- l’heure ---------- */
  var cur = $("#curseur"), hl = $("#hl"), auj = B.soleil(new Date()), direct = !q.has("h"), voulu = q.has("h") ? +q.get("h") * 60 : minute(), montre = voulu, tousDemandes = false;
  function hm(m) { m = Math.round(m) % 1440; return Math.floor(m / 60) + " h " + ("0" + m % 60).slice(-2); }
  function etiquette() { hl.textContent = "Casablanca, " + hm(voulu); cur.setAttribute("aria-valuetext", hm(voulu)); if (document.activeElement !== cur) cur.value = Math.max(300, Math.min(1439, voulu)); $("#maintenant").hidden = direct; }
  function pose(m) {
    var e = B.lumiere(m, auj), s = scenes[0]; s.etat = e; if (s.v) s.v.etat = e;
    var n = e.h < 1.2; if (n !== s.hote.classList.contains("nuit")) { s.hote.classList.toggle("nuit", n); BA.range(); }
    var c = Vitrine.mur(e); s.hote.style.setProperty("--mur", "rgb(" + c + ")");
  }
  function tous() { if (tousDemandes || !scenes[0].pret) return; tousDemandes = true; scenes[0].v.toutSoleil().then(function () { anime(); }); }
  cur.addEventListener("pointerdown", tous); cur.addEventListener("focus", tous); cur.addEventListener("pointerenter", tous);
  cur.addEventListener("input", function () { tous(); direct = false; voulu = +cur.value; etiquette(); anime(); });
  $("#maintenant").addEventListener("click", function () { direct = true; voulu = minute(); etiquette(); anime(); cur.focus({ preventScroll: true }); });
  setInterval(function () { if (direct) { voulu = minute(); etiquette(); anime(); } }, 30000);

  /* boucle : glissement de la lumiere, puis vent leger ; elle dort hors de l’ecran */
  var tourne = false, avant = 0, lents = 0, trait = 0, vent = !calme;
  function anime() { if (!tourne) { tourne = true; avant = 0; requestAnimationFrame(pas); } }
  function pas(t) {
    var s = scenes[0], dt = avant ? Math.min(80, t - avant) : 16, bouge = false; avant = t;
    if (!s.pret || document.hidden) { tourne = false; return; }
    var d = voulu - montre;
    if (Math.abs(d) > .4) { montre = calme ? voulu : montre + d * (1 - Math.exp(-dt / 130)); bouge = true; }
    else if (d) { montre = voulu; bouge = true; }
    if (bouge) {
      /* au repos, on s’arrete pile sur une image du soleil : ombres nettes */
      pose(montre); var e = s.etat; if (e.h > 0) { var k = Math.round(s.v.indice(e.u)); if (!s.v.sol[k]) s.v.soleil(k).then(function () { anime(); }); if (Math.abs(voulu - montre) < 2 && s.v.sol[k]) { var uk = s.v.uDe(k), m = Math.min(1, 1 - Math.abs(voulu - montre) / 2); s.v.etat = { u: e.u + (uk - e.u) * m, h: e.h }; } }
    }
    var anim = vent && s.vis && s.v.T.vent;
    if (anim) { s.v.t += dt / 1000; s.v.vent = Math.min(1, s.v.vent + dt / 1500); if (dt > 42) lents++; else lents = Math.max(0, lents - .5); if (lents > 24) { vent = false; s.v.vent = 0; } }
    /* le vent seul se contente de 30 images par seconde */
    if (s.vis && (bouge || s.v.sale || (anim && t - trait > 31))) { s.v.dessine(); trait = t; }
    if (bouge || anim) requestAnimationFrame(pas); else tourne = false;
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { if (direct) voulu = minute(); anime(); } });

  /* ---------- demarrage ---------- */
  var S0 = new Scene($("#rue"), $("#attente"), B.etat); scenes.push(S0); etiquette();
  applique(); g.parentElement.style.setProperty("--k", 1); echelle();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(echelle);
  function polices() { var l = [document.fonts.load('60px "Babora Titres"', "Café"), document.fonts.load('600 30px "Babora Texte"', "Commander")]; if (/[\u0600-\u06FF]/.test(E.nom)) l.push(document.fonts.load('600 60px "Babora Arabe"', "ل")); return Promise.all(l).catch(function () { }); }
  /* le nom arabe demande sa police au premier caractere */
  champ.addEventListener("input", function () { if (/[\u0600-\u06FF]/.test(E.nom) && !document.fonts.check('600 60px "Babora Arabe"', "ل")) document.fonts.load('600 60px "Babora Arabe"', "ل").then(function () { var n = nomVu; nomVu = ""; afficheNom(n); }); });
  function lance() { pose(montre); polices().then(function () { return S0.demarre(); }).then(function () { peindre(); idees(); anime(); racine.dataset.pret = "1"; if (!(navigator.connection && (navigator.connection.saveData || /2g|3g/.test(navigator.connection.effectiveType))) && innerWidth > 900) setTimeout(function () { S0.v.quelquesSoleils(); }, 3500); }).catch(function (e) { if (window.console) console.info("Vitrine fixe :", e && e.message); repli(); }); }
  /* sans WebGL : la photo reste, le nom est pose en texte */
  function repli() {
    racine.dataset.pret = "fixe"; $("#curseur").disabled = true; $(".heure label").textContent = "";
    var d = document.createElement("div"); d.className = "nom-fixe"; S0.im.after(d);
    function place() { var W = S0.hote.clientWidth, v = B.vue(W, S0.hote.clientHeight), t = E.nom || "Café Atlas"; d.textContent = t; d.style.cssText = "position:absolute;left:" + (-2.17 - v.x) * v.s + "px;width:" + 4.35 * v.s + "px;top:" + (v.z - 3.98) * v.s + "px;height:" + .62 * v.s + "px;text-align:center;white-space:nowrap;font:400 " + Math.min(.74, 7.6 / t.length) * v.s + "px/1 var(--titres);color:" + (B.etat.h < 1.2 ? "#e9b878" : E.teinte) + ";text-shadow:0 .03em .05em rgba(0,0,0,.35)"; }
    place(); addEventListener("resize", place); champ.addEventListener("input", place); document.addEventListener("change", place);
  }
  if (document.readyState === "complete") lance(); else addEventListener("load", lance);

  var tr; addEventListener("resize", function () { clearTimeout(tr); tr = setTimeout(function () { scenes.forEach(function (s) { s.mesure(); }); echelle(); fit(); anime(); }, 90); });

  /* la scene de nuit, en bas de page : creee quand on s’en approche */
  var fin = $("#fin"), im2 = $("#attente-nuit"), S1;
  function nuitFin() { if (S1) return; S1 = new Scene($("#rue-nuit"), im2, { u: 1, h: -14 }); im2.src = "assets/scene/" + S1.c.d + "/nuit.webp"; scenes.push(S1); if (S0.pret) S1.demarre().then(function () { S1.vis = true; S1.v.dessine(); }).catch(function () { }); }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) nuitFin(); }); }, { rootMargin: "1200px 0px" }).observe(fin);
    new IntersectionObserver(function (es) { S0.vis = es[0].isIntersecting; if (S0.vis) anime(); }).observe(S0.hote);
    new IntersectionObserver(function (es) { if (S1) { S1.vis = es[0].isIntersecting; if (S1.vis && S1.pret) S1.v.dessine(); } }, { rootMargin: "200px" }).observe(fin);
  } else nuitFin();

  /* ---------- places et horaires ---------- */
  (function () {
    var n = BA.casa(), R = C.reponses || {}, l = Math.max(0, (C.projetsParMois || 0) - (C.projetsReserves || 0));
    /* le dernier jour du mois, on annonce deja le mois suivant */
    var d = new Date(n.date), fin = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), mo = d.getDate() > fin - 3 ? (d.getMonth() + 1) % 12 : d.getMonth();
    $$("[data-libres]").forEach(function (x) { x.textContent = l; }); $$("[data-parmois]").forEach(function (x) { x.textContent = C.projetsParMois || 0; }); $$("[data-mois]").forEach(function (x) { x.textContent = BA.MOIS[mo]; });
    var lu = new Date(d); lu.setDate(lu.getDate() + ((8 - lu.getDay()) % 7 || 7)); $("#lundi").textContent = "lundi " + lu.getDate() + " " + BA.MOIS[lu.getMonth()];
    function h(s) { return s.replace(":00", " h").replace(":", " h "); }
    $("#heures").innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (j) { return "<li" + (j === n.d ? ' class="auj"' : "") + "><span>" + BA.JOURS[j] + '</span><span class="num">' + (R[j] ? h(R[j][0]) + " à " + h(R[j][1]) : "Fermé") + "</span></li>"; }).join("");
    function mn(s) { var a = s.split(":"); return a[0] * 60 + +a[1]; }
    function etat() {
      var n = BA.casa(), r = R[n.d], el = $("#etat"), on = r && n.min >= mn(r[0]) && n.min < mn(r[1]), t, k, j;
      if (on) t = "Répond en ce moment"; else if (r && n.min < mn(r[0])) t = "Répond à partir de " + h(r[0]);
      else { k = 1; while (k < 8 && !R[(n.d + k) % 7]) k++; j = (n.d + k) % 7; t = R[j] ? "Répond " + (k === 1 ? "demain" : BA.JOURS[j].toLowerCase()) + " à partir de " + h(R[j][0]) : "Réponses par message"; }
      el.classList.toggle("on", !!on); el.textContent = t;
    }
    etat(); setInterval(etat, 60000);
  })();

  /* ---------- la rue : avancer, reculer ---------- */
  (function () {
    var r = $("#defile"), a = $("#avancer"), b = $("#reculer"), li = $$(".porte", r);
    function va(s) { var c = r.scrollLeft + r.clientWidth / 2, k = 0, m = 1e9; li.forEach(function (x, i) { var d = Math.abs(x.offsetLeft + x.offsetWidth / 2 - c); if (d < m) { m = d; k = i; } }); k = Math.max(0, Math.min(li.length - 1, k + s)); r.scrollTo({ left: li[k].offsetLeft + li[k].offsetWidth / 2 - r.clientWidth / 2, behavior: calme ? "auto" : "smooth" }); }
    a.addEventListener("click", function () { va(1); }); b.addEventListener("click", function () { va(-1); });
    function m() { b.disabled = r.scrollLeft < 8; a.disabled = r.scrollLeft > r.scrollWidth - r.clientWidth - 8; } r.addEventListener("scroll", m, { passive: true }); addEventListener("resize", m); m();
    r.addEventListener("keydown", function (e) { if (e.target !== r) return; if (e.key === "ArrowRight") { e.preventDefault(); va(1); } if (e.key === "ArrowLeft") { e.preventDefault(); va(-1); } });
    /* glisser a la souris */
    var x0 = null, s0, bouge = 0; r.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button) return; x0 = e.clientX; s0 = r.scrollLeft; bouge = 0; });
    addEventListener("pointermove", function (e) { if (x0 === null) return; var d = e.clientX - x0; if (Math.abs(d) > 5) { bouge = 1; r.style.scrollSnapType = "none"; r.scrollLeft = s0 - d; } });
    addEventListener("pointerup", function () { if (x0 === null) return; x0 = null; r.style.scrollSnapType = ""; });
    r.addEventListener("click", function (e) { if (bouge) { e.preventDefault(); e.stopPropagation(); bouge = 0; } }, true); r.addEventListener("dragstart", function (e) { e.preventDefault(); });
  })();

  /* ---------- visionneuse : le vrai site, a la vraie largeur ---------- */
  var vi = $("#visio"), vf = $("#vf"), ap = $("#appareil"), larg = 1280, lancePar;
  function fit() { if (!vi.open) return; var pl = ap.parentElement, cs = getComputedStyle(pl), w = pl.clientWidth - parseFloat(cs.paddingLeft) * 2, e = Math.min(w, larg), k = e / larg; ap.style.width = e + "px"; vf.style.width = larg + "px"; vf.style.height = ap.clientHeight / k + "px"; vf.style.transform = k < 1 ? "scale(" + k + ")" : ""; }
  function taille(l) { larg = l; $$(".tailles button").forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.l === l); }); fit(); }
  $$("[data-url]").forEach(function (a) { a.addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !vi.showModal) return; e.preventDefault(); lancePar = a; $("#vt").textContent = a.dataset.titre; vf.src = a.dataset.url; $("#vo").href = a.dataset.url; $("#vw").href = BA.wa("Bonjour Babora, j’ai vu le projet « " + a.dataset.titre + " » et je voudrais un site dans ce style."); vi.showModal(); racine.style.overflow = "hidden"; taille(innerWidth < 700 ? 390 : 1280);
  }); });
  $$(".tailles button").forEach(function (b) { b.addEventListener("click", function () { taille(+b.dataset.l); }); });
  $("#vx").addEventListener("click", function () { vi.close(); }); vi.addEventListener("click", function (e) { if (e.target === vi) vi.close(); });
  vi.addEventListener("close", function () { racine.style.overflow = ""; vf.src = "about:blank"; if (lancePar) lancePar.focus({ preventScroll: true }); });

  /* ---------- film ---------- */
  var ci = $("#cinema"), fi = $("#lefilm");
  $("#film-b").addEventListener("click", function () { if (!fi.src) fi.src = "film.mp4"; if (ci.showModal) ci.showModal(); else ci.setAttribute("open", ""); var j = fi.play(); if (j) j.catch(function () { }); });
  $("#cx").addEventListener("click", function () { ci.close(); }); ci.addEventListener("click", function (e) { if (e.target === ci) ci.close(); }); ci.addEventListener("close", function () { fi.pause(); });

  /* ---------- calcul du prix ---------- */
  (function () {
    var P = C.estimateur; if (!P) return;
    var f = $("#calc"), N = { essentiel: "Essentiel", vitrine: "Vitrine", plateforme: "Plateforme" }, J = { essentiel: 5, vitrine: 7, plateforme: 14 }, pages = P.pagesIncluses.vitrine;
    var L = { multilingue: "plusieurs langues", reservation: "réservation", catalogue: "catalogue ou menu", animations: "animations du Labo", logo: "logo simple", express: "livraison express" };
    $$("#opts input").forEach(function (i) { i.nextElementSibling.insertAdjacentHTML("beforeend", "<small>+ " + P.options[i.value] + " €</small>"); }); $("#entp").textContent = P.entretienMois + " € par mois, sans engagement";
    function calc() {
      var t = f.elements.f.value, inc = P.pagesIncluses[t]; pages = Math.max(1, Math.min(20, pages)); var o = $$("#opts input:checked").map(function (i) { return i.value; });
      var prix = P.formules[t] + Math.max(0, pages - inc) * P.pageEnPlus + o.reduce(function (a, k) { return a + P.options[k]; }, 0);
      var j = J[t] + Math.max(0, pages - inc) + o.filter(function (k) { return k !== "express" && k !== "logo"; }).length; if (o.indexOf("express") >= 0) j = Math.max(3, j - 2);
      $("#pg").textContent = pages; $("#som").textContent = prix; $("#aco").textContent = BA.eur(prix / 2); $("#del").textContent = j + " jours"; var en = $("#ent").checked; $("#entl").hidden = !en; $("#entv").textContent = P.entretienMois + " € par mois";
      $("#envoi").href = BA.wa("Bonjour Babora, voici mon estimation :" + (E.nom ? "\n- Commerce : " + E.nom : "") + "\n- Formule : " + N[t] + "\n- Pages : " + pages + "\n- Options : " + (o.length ? o.map(function (k) { return L[k]; }).join(", ") : "aucune") + "\n- Entretien mensuel : " + (en ? "oui" : "non") + "\n- Total estimé : " + prix + " €\n- Délai visé : " + j + " jours");
    }
    $$("input[name=f]", f).forEach(function (r) { r.addEventListener("change", function () { pages = P.pagesIncluses[r.value]; calc(); }); }); $$("[data-pg]", f).forEach(function (b) { b.addEventListener("click", function () { pages += +b.dataset.pg; calc(); }); }); f.addEventListener("change", calc); f.addEventListener("submit", function (e) { e.preventDefault(); }); calc();
  })();

  /* pour le film et les images fixes */
  window.BBfilm = { S0: S0, E: E, applique: applique, pose: pose, stop: function () { clearInterval(tIdee); direct = false; vent = false; } };
})();
