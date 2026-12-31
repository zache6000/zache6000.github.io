/* Babora · choix de stockage (aucun cookie, aucune mesure d'audience)
   - "bb-consent" garde votre choix : nécessaire, sans données personnelles.
   - Si vous refusez, aucune préférence n'est enregistrée sur votre appareil. */
(function () {
  "use strict";
  var KEY = "bb-consent", MAX = 1000 * 60 * 60 * 24 * 365; // redemander après 12 mois
  var OPTIONAL = /^(bb-theme|bb-lab|arena-.*)$/;
  var ROOT = (document.currentScript && document.currentScript.src.replace(/assets\/consent\.js.*$/, "")) || "/";

  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && Date.now() - v.t < MAX) return v.c; } catch (e) {}
    return null;
  }
  function write(c) { try { localStorage.setItem(KEY, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {} }
  function purge() {
    try { Object.keys(localStorage).forEach(function (k) { if (OPTIONAL.test(k)) localStorage.removeItem(k); }); } catch (e) {}
  }

  window.BBConsent = {
    allowed: function () { return read() === "yes"; },
    get: read,
    open: show,
    clearDevice: function () {
      try { Object.keys(localStorage).forEach(function (k) { if (/^(bb-|arena-)/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
      try { sessionStorage.clear(); } catch (e) {}
      var jobs = [];
      if (window.caches && caches.keys) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
      return Promise.all(jobs).catch(function () {});
    }
  };

  var css = ".bbc{position:fixed;z-index:90;left:18px;bottom:18px;width:min(390px,calc(100% - 36px));padding:19px 20px 16px;border-radius:22px 22px 4px 4px;background:#fbfbf9;color:#1a1d19;box-shadow:0 0 0 1px rgba(26,29,25,.1),0 26px 50px -18px rgba(20,24,18,.5);font:400 16.5px/1.5 'Babora Texte',system-ui,sans-serif;transform:translateY(24px);opacity:0;transition:transform .5s cubic-bezier(.22,.8,.24,1),opacity .35s}" +
    ".bbc.on{transform:none;opacity:1}" +
    ".bbc p{margin:0 0 13px;color:#2f342e}" +
    ".bbc a{color:inherit;text-underline-offset:3px}" +
    ".bbc .r{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
    ".bbc button{min-height:46px;padding:9px 14px 10px;border:0;border-radius:15px 15px 3px 3px;background:#e4e5e1;color:#1a1d19;font:600 17px/1.2 'Babora Texte',system-ui,sans-serif;cursor:pointer;transition:background-color .2s}" +
    ".bbc button:hover{background:#d5d7d1}" +
    ".bbc button:focus-visible{outline:3px solid #2a6bd1;outline-offset:3px}" +
    "@media (max-width:560px){.bbc{left:12px;bottom:12px;width:calc(100% - 24px);padding:16px 16px 13px;font-size:16px}}" +
    "@media (prefers-reduced-motion:reduce){.bbc{transition:none}}";
  var box;
  function show() {
    if (!box) {
      var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
      box = document.createElement("section");
      box.className = "bbc"; box.setAttribute("role", "region"); box.setAttribute("aria-label", "Choix de stockage");
      box.innerHTML = '<p>Ce site n’utilise <b>aucun cookie</b>. Peut-il garder vos préférences sur cet appareil ? <a href="' + ROOT + 'cookies.html">En savoir plus</a></p>' +
        '<div class="r"><button type="button" data-c="no">Refuser</button><button type="button" data-c="yes">Accepter</button></div>';
      box.addEventListener("click", function (e) {
        var b = e.target.closest("[data-c]"); if (!b) return;
        write(b.dataset.c); if (b.dataset.c === "no") purge();
        box.classList.remove("on"); setTimeout(function () { box.hidden = true; }, 450);
        document.dispatchEvent(new CustomEvent("bb:consent", { detail: b.dataset.c }));
      });
      var sk = document.querySelector(".saut"); if (sk && sk.nextSibling) document.body.insertBefore(box, sk.nextSibling); else document.body.insertBefore(box, document.body.firstChild);
    }
    box.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("on"); }); });
  }
  function init() {
    document.addEventListener("click", function (e) { var o = e.target.closest("[data-consent-open]"); if (o) { e.preventDefault(); show(); } });
    if (read() !== null) return;
    /* sur l'accueil, on laisse d'abord essayer la vitrine : rien n'est enregistre avant un choix */
    var rue = document.getElementById("projets");
    if (!rue) { setTimeout(show, 1800); return; }
    var vu = function () { if (rue.getBoundingClientRect().top < innerHeight * .45) { removeEventListener("scroll", vu); setTimeout(show, 700); } };
    addEventListener("scroll", vu, { passive: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
