/* OFFGRID — optional 3D view on hoodie pages.
   Self-contained add-on: adds a "3D" tile to the photo row; the viewer loads only on tap.
   To remove it: delete the <script src="/assets/3d/view3d.js"> line in product.html and the /assets/3d folder. */
(function () {
  "use strict";
  var IDS = { "new-future": 1, "radio-dreams": 1, "static-frequency": 1, "lost-souls": 1 };
  var V = "1";
  var TXT = {
    fr: { tile: "Voir en 3D", drag: "Glisser pour tourner", load: "Chargement 3D", fail: "La vue 3D n’est pas disponible sur cet appareil.", credit: "Modèle 3D « Hoodie » par ShoyoX · CC BY 4.0" },
    en: { tile: "View in 3D", drag: "Drag to rotate", load: "Loading 3D", fail: "The 3D view isn’t available on this device.", credit: "3D model “Hoodie” by ShoyoX · CC BY 4.0" },
    ar: { tile: "عرض ثلاثي الأبعاد", drag: "اسحب للتدوير", load: "جارٍ التحميل", fail: "العرض ثلاثي الأبعاد غير متاح على هذا الجهاز.", credit: "نموذج ثلاثي الأبعاد «Hoodie» من ShoyoX · CC BY 4.0" }
  };
  var CSS = "" +
    ".og3d-row{display:flex;gap:10px;align-items:flex-start}.og3d-row>.thumbs{flex:1 1 auto;min-width:0}" +
    ".og3d-tile{flex:0 0 auto;width:84px;height:84px;padding:0;position:relative;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:3px;border:2px solid transparent;border-radius:16px;cursor:pointer;background:linear-gradient(150deg,#F3F0E8,#E8DFCD 55%,#c9d3e4);color:var(--navy,#182B46);transition:border-color .25s}" +
    ".og3d-tile[aria-current=true]{border-color:var(--navy,#182B46)}" +
    ".og3d-tile b{font-family:var(--display,sans-serif);font-weight:900;font-size:19px;letter-spacing:.02em;line-height:1}" +
    ".og3d-tile svg{width:16px;height:16px;opacity:.75}" +
    ".og3d-stage{position:absolute;inset:0;z-index:1;overflow:hidden;cursor:grab;touch-action:pan-y;-webkit-user-select:none;user-select:none;opacity:0;transition:opacity .45s}" +
    ".og3d-stage.on{opacity:1}.og3d-stage:active{cursor:grabbing}" +
    ".og3d-stage canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}" +
    ".og3d-bg{position:absolute;inset:0}" +
    ".og3d-hint{position:absolute;top:22px;left:0;right:0;text-align:center;font-family:var(--mono,monospace);font-size:11px;letter-spacing:.28em;text-transform:uppercase;pointer-events:none;transition:opacity .6s}" +
    ".og3d-msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:30px;text-align:center;font-family:var(--mono,monospace);font-size:12px;letter-spacing:.16em;text-transform:uppercase}" +
    ".og3d-credit{position:absolute;left:14px;bottom:12px;font-family:var(--mono,monospace);font-size:9px;letter-spacing:.06em;opacity:.55;text-decoration:none;color:inherit}" +
    ".og3d-credit:hover{opacity:.9;text-decoration:underline}" +
    "[dir=rtl] .og3d-credit{left:auto;right:14px}" +
    ".pdp-main.og3d-on{cursor:default}.pdp-main.og3d-on #img-count{display:none}" +
    "@keyframes og3dspin{to{transform:rotate(360deg)}}.og3d-spin{width:26px;height:26px;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:og3dspin .8s linear infinite;margin:0 auto 14px}" +
    "@media (max-width:760px){.og3d-row{gap:8px}.og3d-tile{width:68px;height:68px;border-radius:12px}.og3d-tile b{font-size:16px}.og3d-hint{top:16px;font-size:10px}}";
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4h-4"/></svg>';

  document.addEventListener("og:ready", function () { setTimeout(init, 0); });

  function init() {
    var OG = window.OG; if (!OG) return;
    var p = OG.byId(new URLSearchParams(location.search).get("id")) || OG.P[0];
    if (!p || !IDS[p.id]) return;
    var main = document.getElementById("main-img"); if (!main || main.querySelector(".og3d-stage")) return;
    var lang = document.documentElement.lang === "ar" ? "ar" : (document.documentElement.lang === "en" ? "en" : "fr");
    var T = TXT[lang];
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

    // The tile sits in its own row next to the photo thumbnails, so the page's own thumbnail code is untouched.
    var thumbs = document.getElementById("thumbs");
    var row = document.createElement("div"); row.className = "og3d-row";
    var tile = document.createElement("button");
    tile.type = "button"; tile.className = "og3d-tile"; tile.setAttribute("aria-label", T.tile); tile.setAttribute("aria-current", "false");
    tile.innerHTML = "<b>3D</b>" + ICON;
    if (thumbs) { thumbs.parentNode.insertBefore(row, thumbs); row.appendChild(tile); row.appendChild(thumbs); }
    else { main.parentNode.appendChild(row); row.appendChild(tile); }
    function fit() {
      var b = thumbs && thumbs.querySelector("button"); if (!b) return;
      var r = b.getBoundingClientRect(); if (r.width > 20) { tile.style.width = r.width + "px"; tile.style.height = r.height + "px"; }
    }
    fit(); if (window.ResizeObserver && thumbs) new ResizeObserver(fit).observe(thumbs);

    var stage = null, viewer = null, on = false;
    function stop(e) { e.stopPropagation(); }
    function open() {
      if (on) return; on = true;
      tile.setAttribute("aria-current", "true");
      if (thumbs) Array.prototype.forEach.call(thumbs.querySelectorAll("button"), function (b) { b.setAttribute("aria-current", "false"); });
      main.classList.add("og3d-on");
      if (!stage) {
        stage = document.createElement("div"); stage.className = "og3d-stage";
        stage.innerHTML = '<div class="og3d-bg"></div><div class="og3d-msg"><div><div class="og3d-spin"></div>' + T.load + '</div></div>';
        ["click", "touchstart", "touchend", "keydown"].forEach(function (ev) { stage.addEventListener(ev, stop, ev === "click" || ev === "keydown" ? false : { passive: true }); });
        var badge = main.querySelector(".badge");
        main.insertBefore(stage, badge || main.querySelector(".pdp-nav") || null);
        import("/assets/3d/viewer.js?v=" + V).then(function (m) {
          return m.mount(stage, { id: p.id, base: "/assets/3d/", text: T, lang: lang });
        }).then(function (v) { viewer = v; if (!on) v.pause(); }).catch(function (err) {
          if (window.console) console.warn("3D view:", err);
          var msg = stage.querySelector(".og3d-msg"); if (msg) msg.innerHTML = "<div>" + T.fail + "</div>";
        });
      } else if (viewer) viewer.resume();
      requestAnimationFrame(function () { stage.classList.add("on"); });
      if (window.va) try { window.va("event", { name: "view_3d", data: { product: p.id } }); } catch (e) {}
    }
    function close() {
      if (!on) return; on = false;
      tile.setAttribute("aria-current", "false");
      main.classList.remove("og3d-on");
      if (stage) stage.classList.remove("on");
      if (viewer) viewer.pause();
    }
    tile.addEventListener("click", open);
    if (thumbs) thumbs.addEventListener("click", function (e) { if (e.target.closest("[data-i]")) close(); });
    Array.prototype.forEach.call(main.querySelectorAll(".pdp-nav"), function (b) { b.addEventListener("click", close); });
  }
})();
