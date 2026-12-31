/* Babora - les sites d’exemple montres derriere la vitre.
   Cinq metiers, cinq mises en page, en francais et en arabe. */
(function () {
  "use strict";
  var D = {
    cafe: {
      fr: { nom: "Café Atlas", nav: ["La carte", "Horaires", "Venir"], t: "Le café du quartier, dès sept heures.", p: "Petits déjeuners, pâtisseries du jour et café torréfié chaque semaine.", cta: "Commander sur WhatsApp", l: "La carte",
        x: [["Nous-nous", "moitié café, moitié lait", "12 DH"], ["Thé à la menthe", "menthe fraîche", "10 DH"], ["Msemen au miel", "servi chaud", "15 DH"], ["Jus d’orange", "pressé à la minute", "18 DH"]], b: "Ouvert tous les jours, de 7 h à 22 h", s: "Commander" },
      ar: { nom: "مقهى الأطلس", nav: ["القائمة", "المواعيد", "الموقع"], t: "مقهى الحي، من السابعة صباحا.", p: "فطور وحلويات طازجة كل يوم، وقهوة محمصة كل أسبوع.", cta: "اطلب عبر واتساب", l: "القائمة",
        x: [["نص نص", "نصف قهوة ونصف حليب", "12 درهما"], ["أتاي بالنعناع", "نعناع طري", "10 دراهم"], ["مسمن بالعسل", "يقدم ساخنا", "15 درهما"], ["عصير البرتقال", "معصور في الحال", "18 درهما"]], b: "مفتوح كل يوم، من 7 إلى 22", s: "اطلب" }
    },
    salon: {
      fr: { nom: "Salon Yasmine", nav: ["Soins", "Réserver", "L’équipe"], t: "Prenez l’heure qui vous arrange.", p: "Coupe, couleur et soins, sur rendez-vous, sans attendre au téléphone.", l: "Les soins",
        x: [["Coupe et brushing", "45 min", "150 DH"], ["Couleur", "1 h 30", "350 DH"], ["Soin des mains", "40 min", "120 DH"]], j: "Jeudi", h: ["10 h", "11 h 30", "14 h", "16 h 30", "18 h"], cta: "Réserver jeudi à {h}", s: "Réserver" },
      ar: { nom: "صالون ياسمين", nav: ["العناية", "الحجز", "الفريق"], t: "اختاري الوقت الذي يناسبك.", p: "قص وصباغة وعناية، بالموعد ودون انتظار على الهاتف.", l: "خدماتنا",
        x: [["قص وتصفيف", "45 دقيقة", "150 درهما"], ["صباغة", "ساعة ونصف", "350 درهما"], ["عناية باليدين", "40 دقيقة", "120 درهما"]], j: "الخميس", h: ["10:00", "11:30", "14:00", "16:30", "18:00"], cta: "احجزي الخميس على {h}", s: "احجزي" }
    },
    boutique: {
      fr: { nom: "Boutique Nour", nav: ["Nouveautés", "Tout voir", "Livraison"], t: "Du lin, du coton et de la laine.", p: "Livraison partout au Maroc, paiement à la réception.",
        x: [["Chapeau tressé", "220 DH"], ["Plaid en laine", "390 DH"], ["Chemise en lin", "290 DH"], ["Sac en toile", "150 DH"]], add: "Ajouter", ok: "Ajouté", pan: "Panier", s: "Voir la boutique" },
      ar: { nom: "متجر نور", nav: ["الجديد", "كل المنتجات", "التوصيل"], t: "كتان وقطن وصوف.", p: "توصيل إلى كل المدن المغربية، والدفع عند الاستلام.",
        x: [["قبعة مضفورة", "220 درهما"], ["بطانية صوف", "390 درهما"], ["قميص كتان", "290 درهما"], ["حقيبة قماش", "150 درهما"]], add: "أضف", ok: "تمت الإضافة", pan: "السلة", s: "ادخل إلى المتجر" }
    },
    cabinet: {
      fr: { nom: "Cabinet Amal", nav: ["Rendez-vous", "Soins", "Accès"], t: "Un rendez-vous en deux touches.", p: "Choisissez un motif et un jour. La confirmation arrive par message.", l: "Motif", x: [["Première consultation", "30 min"], ["Suivi", "20 min"], ["Certificat", "15 min"]], l2: "Jour", h: ["Lundi", "Mardi", "Mercredi", "Jeudi"], cta: "Demander : {h}", s: "Rendez-vous", b: "Du lundi au vendredi, de 9 h à 18 h" },
      ar: { nom: "عيادة أمل", nav: ["المواعيد", "الخدمات", "الوصول"], t: "موعد بلمستين.", p: "اختاروا السبب واليوم، والتأكيد يصلكم برسالة.", l: "سبب الزيارة", x: [["استشارة أولى", "30 دقيقة"], ["متابعة", "20 دقيقة"], ["شهادة طبية", "15 دقيقة"]], l2: "اليوم", h: ["الاثنين", "الثلاثاء", "الأربعاء", "الخميس"], cta: "طلب موعد يوم {h}", s: "حجز موعد", b: "من الاثنين إلى الجمعة، من 9 إلى 18" }
    },
    cours: {
      fr: { nom: "Cours Al Manar", nav: ["Matières", "Horaires", "Inscription"], t: "Des cours clairs, en petits groupes.", p: "Collège et lycée. Le suivi est envoyé aux parents chaque semaine.", l: "Cette semaine", x: [["Lundi", "Maths, 2e bac", "18 h"], ["Mercredi", "Physique, 1re bac", "16 h"], ["Vendredi", "Français, collège", "17 h"], ["Samedi", "Maths, 1re bac", "10 h"]], cta: "Réserver une séance d’essai", s: "S’inscrire" },
      ar: { nom: "مدرسة المنار", nav: ["المواد", "الجدول", "التسجيل"], t: "دروس واضحة في مجموعات صغيرة.", p: "إعدادي وثانوي، مع تتبع أسبوعي يصل إلى الآباء.", l: "هذا الأسبوع", x: [["الاثنين", "رياضيات، الثانية بكالوريا", "18:00"], ["الأربعاء", "فيزياء، الأولى بكالوريا", "16:00"], ["الجمعة", "فرنسية، إعدادي", "17:00"], ["السبت", "رياضيات، الأولى بكالوريا", "10:00"]], cta: "احجز حصة تجريبية", s: "التسجيل" }
    }
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var IMG = "assets/img/metier-";

  function haut(d, n, btn) {
    return '<header class="m-h"><b class="m-n">' + n + '</b><span class="m-nav">' + d.nav.map(function (x) { return "<span>" + x + "</span>"; }).join("") + '</span><span class="m-s">' + (btn || d.s) + "</span></header>";
  }
  var FAIRE = {
    cafe: function (d, n, g) {
      return haut(d, n) + '<div class="m-top"><img src="' + IMG + 'cafe.webp" alt=""><div class="m-t"><h3>' + d.t + "</h3><p>" + d.p + '</p><span class="m-btn">' + d.cta + '</span></div></div><div class="m-c"><h4>' + d.l + '</h4><ul class="m-l">' +
        d.x.map(function (x) { return "<li><b>" + x[0] + "</b><i>" + x[1] + "</i><em>" + x[2] + "</em></li>"; }).join("") + '</ul></div><p class="m-pied">' + d.b + "</p>";
    },
    salon: function (d, n, g) {
      return haut(d, n) + '<div class="m-top"><div class="m-t"><h3>' + d.t + "</h3><p>" + d.p + '</p></div><img src="' + IMG + 'salon.webp" alt=""></div><div class="m-c"><h4>' + d.l + '</h4><ul class="m-l">' +
        d.x.map(function (x) { return "<li><b>" + x[0] + "</b><i>" + x[1] + "</i><em>" + x[2] + "</em></li>"; }).join("") + "</ul><h4>" + d.j + '</h4><div class="m-ch">' + choix(d.h, 2, g) + '</div><span class="m-btn" data-cta="' + esc(d.cta) + '">' + d.cta.replace("{h}", d.h[2]) + "</span></div>";
    },
    boutique: function (d, n, g) {
      return haut(d, n, d.pan + ' <u class="m-pan">0</u>') + '<div class="m-top"><h3>' + d.t + "</h3><p>" + d.p + '</p></div><ul class="m-g">' +
        d.x.map(function (x, i) { return '<li><span class="m-ph" style="--p:' + i + '"></span><b>' + x[0] + "</b><em>" + x[1] + "</em>" + (g ? '<span class="m-add">' + d.add + "</span>" : '<button type="button" class="m-add" data-ok="' + d.ok + '">' + d.add + '<span class="vh"> ' + x[0] + "</span></button>") + "</li>"; }).join("") + "</ul>";
    },
    cabinet: function (d, n, g) {
      return haut(d, n) + '<div class="m-top"><div class="m-t"><h3>' + d.t + "</h3><p>" + d.p + '</p></div><img src="' + IMG + 'cabinet.webp" alt=""></div><div class="m-c"><h4>' + d.l + '</h4><div class="m-ch m-col">' + choix(d.x.map(function (x) { return x[0] + "|" + x[1]; }), 0, g) + "</div><h4>" + d.l2 + '</h4><div class="m-ch" data-lie>' + choix(d.h, 1, g) + '</div><span class="m-btn" data-cta="' + esc(d.cta) + '">' + d.cta.replace("{h}", d.h[1]) + '</span></div><p class="m-pied">' + d.b + "</p>";
    },
    cours: function (d, n, g) {
      return haut(d, n) + '<div class="m-top"><div class="m-t"><h3>' + d.t + "</h3><p>" + d.p + '</p><span class="m-btn">' + d.cta + '</span></div><img src="' + IMG + 'cours.webp" alt=""></div><div class="m-c"><h4>' + d.l + '</h4><ol class="m-l">' +
        d.x.map(function (x) { return "<li><b>" + x[0] + "</b><i>" + x[1] + "</i><em>" + x[2] + "</em></li>"; }).join("") + "</ol></div>";
    }
  };
  function choix(a, k, g) {
    return a.map(function (x, i) {
      var q = x.split("|"), c = esc(q[0]) + (q[1] ? "<i>" + q[1] + "</i>" : "");
      return g ? "<span" + (i === k ? ' class="on"' : "") + ">" + c + "</span>" : '<button type="button" aria-pressed="' + (i === k) + '" data-v="' + esc(q[0]) + '">' + c + "</button>";
    }).join("");
  }

  window.MINI = {
    data: D,
    nom: function (e) { return e.nom || D[e.metier][e.langue].nom; },
    /* remplit un conteneur ; g : version ordinateur, decorative */
    rend: function (el, e, g) {
      var d = D[e.metier][e.langue], n = esc(e.nom || d.nom);
      el.className = "mini" + (g ? " grand" : "") + " m-" + e.metier;
      el.lang = e.langue; el.dir = e.langue === "ar" ? "rtl" : "ltr";
      el.innerHTML = FAIRE[e.metier](d, n, g);
    },
    ecoute: function (el) {
      el.addEventListener("click", function (ev) {
        var b = ev.target.closest("button"); if (!b) return;
        if (b.classList.contains("m-add")) {
          var p = el.querySelector(".m-pan"), v = b.firstChild; p.textContent = +p.textContent + 1;
          var t = v.textContent; if (t !== b.dataset.ok) { v.textContent = b.dataset.ok; b.classList.add("on"); setTimeout(function () { v.textContent = t; b.classList.remove("on"); }, 1300); }
          return;
        }
        var g = b.parentElement; g.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        var c = el.querySelector("[data-cta]"); if (c && (g.hasAttribute("data-lie") || !el.querySelector("[data-lie]"))) c.textContent = c.dataset.cta.replace("{h}", b.dataset.v);
      });
    },
    /* la meme chose en petit, peinte pour l’ecran de la vitrine 3D */
    peint: function (cv, e, img) {
      var W = 516, H = 900, c, d = D[e.metier][e.langue], n = e.nom || d.nom, ar = e.langue === "ar" || /[\u0600-\u06FF]/.test(n);
      cv.width = W; cv.height = H; c = cv.getContext("2d");
      c.fillStyle = "#f7f6f2"; c.fillRect(0, 0, W, H);
      if (img && img.width) { var s = Math.max(W / img.width, 500 / img.height), w = img.width * s, h = img.height * s; c.drawImage(img, (W - w) / 2, (500 - h) / 2, w, h); }
      else { c.fillStyle = "#d9d6cd"; c.fillRect(0, 0, W, 500); }
      c.fillStyle = e.teinte; c.fillRect(0, 500, W, 400);
      c.direction = ar ? "rtl" : "ltr"; c.textAlign = ar ? "right" : "left"; var x = ar ? W - 38 : 38;
      c.fillStyle = "#fff"; c.textBaseline = "alphabetic";
      var f = ar ? '600 {}px "Babora Arabe",sans-serif' : '{}px "Babora Titres",Georgia,serif', k = 74, L = [n];
      function m(t, q) { c.font = f.replace("{}", q); return c.measureText(t).width; }
      if (m(n, k) > W - 76 && n.indexOf(" ") > 0) { var mots = n.split(" "), b = 1, best = 1e9, j; for (j = 1; j < mots.length; j++) { var g = Math.max(m(mots.slice(0, j).join(" "), k), m(mots.slice(j).join(" "), k)); if (g < best) { best = g; b = j; } } L = [mots.slice(0, b).join(" "), mots.slice(b).join(" ")]; }
      L.forEach(function (t) { while (m(t, k) > W - 76 && k > 26) k -= 2; });
      c.font = f.replace("{}", k); var y = 500 + 52 + k * .82; L.forEach(function (t) { c.fillText(t, x, y); y += k * 1.06; });
      c.fillStyle = "#fff"; var by = 900 - 52 - 74, bw = 300; c.beginPath(); if (c.roundRect) c.roundRect(ar ? W - 38 - bw : 38, by, bw, 74, [24, 24, 5, 5]); else c.rect(38, by, bw, 74); c.fill();
      c.fillStyle = e.teinte; c.font = (ar ? '600 32px "Babora Arabe"' : '600 33px "Babora Texte"') + ",sans-serif"; c.textAlign = "center"; c.fillText(D[e.metier][ar ? "ar" : "fr"].s, (ar ? W - 38 - bw : 38) + bw / 2, by + 48);
      return cv;
    }
  };
})();
