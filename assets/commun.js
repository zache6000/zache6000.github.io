/* Babora - comportements communs a toutes les pages */
(function () {
  "use strict";
  var C = window.CONFIG || {}, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var BA = window.BA = {
    $: $, $$: $$,
    wa: function (t) { return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(t); },
    calme: matchMedia("(prefers-reduced-motion: reduce)").matches,
    eur: function (n) { return (n % 1 ? n.toFixed(2).replace(".", ",") : n) + " €"; },
    MOIS: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
    JOURS: ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"],
    casa: function () {
      var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Casablanca", weekday: "short", year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), min: +p.hour * 60 + +p.minute, date: new Date(+p.year, p.month - 1, +p.day) };
    },
    dire: function (t) { var m = $("#mot"); if (!m) return; m.textContent = t; m.classList.add("la"); clearTimeout(BA._t); BA._t = setTimeout(function () { m.classList.remove("la"); }, 2400); }
  };
  $$("[data-wa]").forEach(function (a) { a.href = BA.wa("Bonjour Babora, je souhaite un site pour mon commerce."); });
  $$("[data-wa-stop]").forEach(function (a) { a.href = BA.wa("Bonjour Babora, je souhaite arrêter mon abonnement Entretien."); });
  $$("[data-pay]").forEach(function (a) { var u = (C.paiement || {})[a.dataset.pay]; if (u) a.href = u; else a.hidden = true; });
  var an = $("#an"); if (an) an.textContent = new Date().getFullYear();

  /* menu du telephone */
  var t = $("#tiroir"), mb = $("#menu-b"), mx = $("#menu-x");
  if (t && mb) {
    var menu = function (v) {
      t.classList.toggle("ouvert", v); mb.setAttribute("aria-expanded", v); document.documentElement.style.overflow = v ? "hidden" : "";
      $$("main,footer,.tete").forEach(function (e) { e.inert = v; }); setTimeout(function () { (v ? mx : mb).focus({ preventScroll: true }); }, 50);
    };
    mb.addEventListener("click", function () { menu(true); }); mx.addEventListener("click", function () { menu(false); });
    $$("a", t).forEach(function (a) { a.addEventListener("click", function () { menu(false); }); });
    addEventListener("keydown", function (e) { if (!t.classList.contains("ouvert")) return; if (e.key === "Escape") menu(false); if (e.key === "Tab") { var f = $$("a,button", t), k = f.indexOf(document.activeElement); if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); } } });
  }

  /* entete : se range en descendant, revient en remontant, claire sur fond sombre */
  var te = $("#tete"), der = 0, att = false;
  function range() {
    att = false; if (!te) return;
    var y = scrollY, h = te.offsetHeight, sombre = $$(".sombre,.nuit").some(function (s) { if (s === t || te.contains(s) || s.closest("dialog") || s.classList.contains("tiroir")) return false; var r = s.getBoundingClientRect(); return r.top <= h / 2 && r.bottom > h / 2; });
    te.classList.toggle("claire", sombre); te.classList.toggle("posee", y > 40);
    te.classList.toggle("partie", y > der && y > innerHeight * .7 && !te.contains(document.activeElement)); der = y;
  }
  BA.range = range;
  addEventListener("scroll", function () { if (!att) { att = true; requestAnimationFrame(range); } }, { passive: true }); addEventListener("resize", range); range();

  var pa = $("#partager");
  if (pa) pa.addEventListener("click", function () {
    var d = { title: "Babora", text: "Le site de votre commerce", url: "https://babora.vercel.app/" };
    if (navigator.share) navigator.share(d).catch(function () { });
    else if (navigator.clipboard) navigator.clipboard.writeText(d.url).then(function () { var x = pa.textContent; pa.textContent = "Lien copié"; setTimeout(function () { pa.textContent = x; }, 2000); });
  });
  if ("serviceWorker" in navigator && location.protocol === "https:") addEventListener("load", function () { navigator.serviceWorker.register("/sw.js").catch(function () { }); });
})();
