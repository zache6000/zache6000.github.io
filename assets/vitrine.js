/* Babora - la vitrine.
   Une photographie de synthese dont chaque lumiere est une couche separee.
   Ce script les melange selon l'heure, repeint la boutique et pose le nom
   du visiteur en relief sur le mur. Aucune bibliotheque externe. */
(function () {
  "use strict";

  /* ---------- geometrie de la scene, en metres ---------- */
  var SCENE = { x0: -7.6, x1: 3.4, z0: -1.0, z1: 9.0, cam: [-0.2, 12.5, 1.55] };
  var ENSEIGNE = { x: 0, z: 3.665, w: 4.35, h: 0.60, marge: 0.52 };
  var ECRAN = { x: -0.63, z0: 0.70, w: 0.86, h: 1.50, y: 0.418, r: 0.072 };
  var N_SOLEIL = 33;

  /* r0 : rapport soleil / ciel sur un pan de mur jamais a l'ombre */
  var VS = "#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 a;out vec2 p;flat out float r0;uniform sampler2D tSolA,tSolB;uniform float uMix;uniform vec4 uCadre;" +
    "float l(vec2 q){vec2 u=vec2(q.x-uCadre.x,uCadre.y-q.y)/uCadre.zw;float r=mix(textureLod(tSolA,u,2.).r,textureLod(tSolB,u,2.).r,uMix);return r*r*9.;}" +
    "void main(){r0=max(l(vec2(2.8,1.4)),max(l(vec2(2.8,5.4)),max(l(vec2(-3.5,5.2)),l(vec2(-2.9,3.4)))));p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}";

  var FS = [
    "#version 300 es",
    "precision highp float;precision highp sampler2D;",
    "in vec2 p;flat in float r0;out vec4 o;",
    "uniform vec4 uVue,uCadre,uNom,uEc;",
    "uniform sampler2D tCiel,tInter,tLampe,tSolA,tSolB,tMasque,tNom,tEcran,tVent;",
    "uniform float uMix,uInter,uLampe,uHalo,uPx,uT,uVentOn,uEcOn,uNomOn,uFondu,uGrain;",
    "uniform vec3 uCiel,uSoleil,uPeint,uSun;",
    "uniform vec2 uOmbre;",
    "const vec3 CAM=vec3(-.2,12.5,1.55);",
    "vec3 dec(vec3 c,float m,float g){return pow(c,vec3(g))*m;}",
    "float rec(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}",
    "float sd(vec2 q){vec2 u=vec2(q.x-uNom.x,uNom.y-q.y)/uNom.zw;",
    " vec2 c=clamp(u,.002,.998);float e=length((u-c)*uNom.zw);return texture(tNom,c).r+e;}",
    "vec3 neutre(vec3 c){float s=.76,de=.15;float x=min(c.r,min(c.g,c.b));float f=(x<.08?x-6.25*x*x:.04)*.30;c-=f;",
    " float k=max(c.r,max(c.g,c.b));if(k<s)return c;float d=1.-s;float n=1.-d*d/(k+d-s);c*=n/k;",
    " float g=1.-1./(de*(k-n)+1.);return mix(c,vec3(n),g);}",
    "vec3 srgb(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}",
    "float h12(vec2 q){vec3 a=fract(vec3(q.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}",
    "void main(){",
    " vec2 P=vec2(uVue.x+p.x*uVue.z,uVue.y-p.y*uVue.w);",
    " vec2 uv=vec2(P.x-uCadre.x,uCadre.y-P.y)/uCadre.zw;",
    /* bords : le mur continue en miroir */
    " if(uv.x<0.)uv.x=-uv.x;if(uv.x>1.)uv.x=2.-uv.x;if(uv.y<0.)uv.y=-uv.y;if(uv.y>1.)uv.y=2.-uv.y;",
    " vec2 us=uv;",
    " if(uVentOn>0.){vec3 w=texture(tVent,uv).rgb;",
    "  float s1=sin(uT*.9+P.x*1.7+P.y*1.1),s2=sin(uT*2.3+P.y*4.3+P.x*2.),s3=sin(uT*3.7+P.x*9.);",
    "  float raf=.55+.45*sin(uT*.37)*sin(uT*.23+1.);",
    "  vec2 dv=vec2(w.r*(s1*.013+s2*.0045+s3*.0016)*raf,w.r*s2*.003);",
    "  dv+=w.g*vec2(sin(uT*1.3+P.x*2.1)*.008+sin(uT*2.9+P.x*5.)*.003,(sin(uT*1.9+P.x*3.3)*.006))*raf;",
    "  dv.y-=w.b*(.5+.5*sin(uT*1.55))*.0065;",
    "  uv+=dv*uVentOn/uCadre.zw;",
    "  float o=smoothstep(-2.2,-3.6,P.x)*smoothstep(1.2,3.2,P.y);",
    "  us=uv+o*uVentOn*raf*vec2(sin(uT*.7+P.y*.9)*.030+sin(uT*1.9+P.x*2.4+P.y*1.3)*.010,sin(uT*.8+P.x*1.1)*.016)/uCadre.zw;}",
    " vec3 K=dec(texture(tCiel,uv).rgb,1.6,2.2);",
    " float r=mix(texture(tSolA,us).r,texture(tSolB,us).r,uMix);r=r*r*9.;",
    /* au-dela de l'image, le mur continue mais les ombres s'effacent */
    " float dehors=smoothstep(0.,.9,uCadre.x-P.x)*step(.54,P.y)+smoothstep(0.,.9,P.y-uCadre.y);r=mix(r,max(r,r0),min(dehors,1.));",
    " vec3 I=dec(texture(tInter,uv).rgb,8.,3.),L=dec(texture(tLampe,uv).rgb,8.,3.);",
    " float m=texture(tMasque,uv).r;",
    " vec3 T=1.-m+m*uPeint/.25;",
    " vec3 cS=K*uCiel,cL=K*r*uSoleil,cI=I*uInter,cA=L*uLampe;",
    " vec3 c;",
    " float zN=step(uNom.x,P.x)*step(P.x,uNom.x+uNom.z)*step(uNom.y-uNom.w,P.y)*step(P.y,uNom.y)*uNomOn;",
    " if(zN>0.){",
    "  float d=sd(P);",
    /* ombre portee du relief, soleil */
    "  float oc=0.;for(int i=0;i<7;i++){float s=mix(.020,.056,float(i)/6.);oc=max(oc,smoothstep(uPx*.75,-uPx*.75,sd(P+uOmbre*s)));}",
    /* ombre douce des lampes, vers le bas */
    "  float ol=0.;for(int i=0;i<6;i++){float s=mix(.020,.056,float(i)/5.);ol+=smoothstep(.013,-.013,sd(P+vec2(0.,.60)*s));}ol/=6.;",
    "  float ao=1.-.40*exp(-max(sd(P+vec2(0.,.012)),0.)/.030);",
    "  vec3 K5=dec(textureLod(tCiel,uv,4.).rgb,1.6,2.2);",
    "  vec3 grain=clamp(K/max(K5,1e-3),.7,1.3);",
    "  float hz=.95*exp(-max(d,0.)/.040)+.30*exp(-max(d,0.)/.150);hz*=smoothstep(.50,.16,d);",
    "  vec3 mur=cS*ao+cL*(1.-oc)+cI*ao+cA*(1.-.82*ol)*mix(1.,ao,.5)+uHalo*vec3(1.,.70,.40)*hz*grain;",
    "  mur*=T;",
    /* face et tranches des lettres */
    "  vec2 V=CAM.xz-P;float px=uPx*.62;",
    "  float cf=smoothstep(px,-px,sd(P+V*.056/12.5));",
    "  float cs=0.;for(int i=0;i<4;i++){float s=mix(.022,.050,float(i)/3.);cs=max(cs,smoothstep(px,-px,sd(P+V*s/12.5)));}",
    "  float rl=textureLod(tSolA,us,1.5).r;rl=mix(rl,textureLod(tSolB,us,1.5).r,uMix);rl=rl*rl*9.;",
    "  vec3 Es=K5*uCiel/.78,El=K5*rl*uSoleil/.78,Ea=dec(textureLod(tLampe,uv,3.).rgb,8.,3.)*uLampe/.78;",
    "  float e=.006;vec2 g=vec2(sd(P+vec2(e,0.))-sd(P-vec2(e,0.)),sd(P+vec2(0.,e))-sd(P-vec2(0.,e)));g/=max(length(g),1e-4);",
    "  float bz=smoothstep(-.0095,-.001,sd(P+V*.056/12.5));",
    "  float ls=max(dot(vec3(g.x,0.,g.y),uSun),0.)/max(-uSun.y,.18);",
    "  vec3 face=uPeint*(Es+El*mix(1.,.55+.75*ls,bz)+Ea*mix(1.,.5+1.3*max(g.y,0.),bz)+Es*bz*.5*g.y)+.018*(Es+El);",
    "  vec3 cote=uPeint*(Es*(.55+.30*g.y)+El*ls+Ea*(.18+1.1*max(g.y,0.)))+uHalo*vec3(1.,.70,.40)*uPeint*.35;",
    "  c=mix(mix(mur,cote,cs),face,cf);",
    " }else c=(cS+cL+cI+cA)*T;",
    /* l'ecran dans la vitrine */
    " if(uEcOn>0.){vec2 q=P-uEc.xy;float e=rec(q,uEc.zw,.0697);if(e<uPx){",
    "  vec2 t=vec2(q.x/uEc.z*.5+.5,.5-q.y/uEc.w*.5);vec3 s=pow(texture(tEcran,t).rgb,vec3(2.2));",
    "  float a=smoothstep(uPx*.6,-uPx*.6,e);c+=s*a*uEcOn;}}",
    " c=srgb(neutre(max(c,0.)));",
    " c=clamp((c-.5)*1.08+.5,0.,1.);",
    " c+=(h12(gl_FragCoord.xy+fract(uGrain)*61.)-.5)*(1.6/255.);",
    " o=vec4(c*uFondu,uFondu);}"
  ].join("\n");

  /* ---------- couleurs de la lumiere selon la hauteur du soleil ---------- */
  var CIEL = [[-18, .052, .058, .064], [-10, .084, .094, .108], [-5, .172, .188, .222], [-1, .352, .350, .384], [3, .590, .585, .655], [10, .72, .79, .95], [30, .91, 1.0, 1.13]];
  var SOLEIL = [[0, 0, 0, 0], [3, .60, .30, .13], [8, .90, .60, .36], [16, .95, .79, .62], [28, .945, .892, .835], [45, .94, .912, .885]];
  var INTER = [[-3, 1.0], [2, .82], [12, .42], [30, .28]];
  var LAMPE = [[-3, 1.0], [.2, .82], [2.6, 0]];
  function interp(t, x) {
    var i, a, b, k, r = [], n = t.length;
    if (x <= t[0][0]) return t[0].slice(1);
    if (x >= t[n - 1][0]) return t[n - 1].slice(1);
    for (i = 1; i < n; i++) if (x <= t[i][0]) break;
    a = t[i - 1]; b = t[i]; k = (x - a[0]) / (b[0] - a[0]);
    for (n = 1; n < a.length; n++) r.push(a[n] + (b[n] - a[n]) * k);
    return r;
  }
  function lin(hex) {
    var n = parseInt(hex.slice(1), 16), v = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    return v.map(function (x) { x /= 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); });
  }
  /* meme trajectoire que dans la scene 3D */
  function arc(u) { return { az: -78 + 156 * u, h: Math.max(3, 52 * Math.pow(Math.sin(Math.PI * u), .9)) }; }

  /* ---------- champ de distance du nom (EDT exacte, Felzenszwalb) ---------- */
  var INF = 1e20;
  function edt1(f, o, pas, n, d, v, z) {
    var q, k = 0, s;
    v[0] = 0; z[0] = -INF; z[1] = INF;
    for (q = 0; q < n; q++) d[q] = f[o + q * pas];
    for (q = 1; q < n; q++) {
      do { var r = v[k]; s = (d[q] - d[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    for (q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; var w = v[k], e = q - w; f[o + q * pas] = d[w] + e * e; }
  }
  function edt(g, w, h) {
    var m = Math.max(w, h), d = new Float64Array(m), v = new Uint16Array(m), z = new Float64Array(m + 1), i;
    for (i = 0; i < w; i++) edt1(g, i, w, h, d, v, z);
    for (i = 0; i < h; i++) edt1(g, i * w, 1, w, d, v, z);
  }

  var AR = /[\u0600-\u06FF\u0750-\u077F]/;
  function dessinerNom(texte, cv, largeur) {
    /* dessine le nom en blanc sur noir ; renvoie le rectangle en metres */
    var M = ENSEIGNE.marge, Wm = ENSEIGNE.w + 2 * M, Hm = ENSEIGNE.h + 2 * M;
    var w = largeur, h = Math.round(w * Hm / Wm), k = w / Wm;
    cv.width = w; cv.height = h;
    var c = cv.getContext("2d", { willReadFrequently: true });
    c.fillStyle = "#000"; c.fillRect(0, 0, w, h);
    var ar = AR.test(texte), fam = ar ? '"Babora Arabe",sans-serif' : '"Babora Titres",Georgia,serif';
    var corps = (ar ? .70 : .74) * k, max = ENSEIGNE.w * k;
    c.font = (ar ? "600 " : "") + corps + "px " + fam;
    c.direction = ar ? "rtl" : "ltr";
    if ("letterSpacing" in c && !ar) c.letterSpacing = (.012 * corps) + "px";
    var l = c.measureText(texte).width;
    if (l > max) { corps *= max / l; c.font = (ar ? "600 " : "") + corps + "px " + fam; if ("letterSpacing" in c && !ar) c.letterSpacing = (.012 * corps) + "px"; }
    var b = c.measureText(texte);
    c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = "#fff";
    /* centrage optique sur la hauteur des capitales */
    var ref = c.measureText(ar ? "ل" : "H"), cap = ref.actualBoundingBoxAscent;
    c.fillText(texte, w / 2, h / 2 + cap / 2);
    return { x: ENSEIGNE.x - Wm / 2, z: ENSEIGNE.z + Hm / 2, w: Wm, h: Hm, k: k, larg: b.width / k };
  }

  function Vitrine(canvas, opts) {
    this.cv = canvas; this.o = opts || {};
    this.base = this.o.base || "/assets/scene/";
    this.nom = ""; this.peinture = "#33564a";
    this.etat = { u: .5, h: 40 }; this.vue = { x: SCENE.x0, z: 5.6, w: 11, h: 6.6 };
    this.fondu = 1; this.vent = 0; this.t = 0; this.pret = false;
    this.sol = new Array(N_SOLEIL); this.demande = {};
    this.cvNom = document.createElement("canvas");
    this.cvEcran = null; this.sale = false; this.halo = null;
  }
  var V = Vitrine.prototype;
  Vitrine.SCENE = SCENE; Vitrine.ENSEIGNE = ENSEIGNE; Vitrine.ECRAN = ECRAN; Vitrine.arc = arc;
  Vitrine.interp = interp;
  Vitrine.TABLES = { CIEL: CIEL, SOLEIL: SOLEIL, INTER: INTER, LAMPE: LAMPE }; Vitrine.lin = lin;

  V.init = function () {
    var gl = this.cv.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power", preserveDrawingBuffer: !!this.o.capture });
    if (!gl) return Promise.reject(new Error("webgl2"));
    this.gl = gl;
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr); this.pr = pr;
    var bu = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bu); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS), i, q; this.U = {};
    for (i = 0; i < n; i++) { q = gl.getActiveUniform(pr, i); this.U[q.name] = gl.getUniformLocation(pr, q.name); }
    ["tCiel", "tInter", "tLampe", "tSolA", "tSolB", "tMasque", "tNom", "tEcran", "tVent"].forEach(function (t, k) { gl.uniform1i(this.U[t], k); }, this);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.getExtension("EXT_color_buffer_float");
    this.T = {}; var self = this;
    this.cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); self.pret = false; if (self.o.perdu) self.o.perdu(); });
    var noir = this.tex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); this.T.noir = noir;
    var f = this.o.cadre || { x0: SCENE.x0, z1: SCENE.z1, w: SCENE.x1 - SCENE.x0, h: SCENE.z1 - SCENE.z0 }; this.cadre = f;
    return Promise.all([
      this.charge("ciel", true).then(function (t) { self.T.ciel = t; }),
      this.charge("inter").then(function (t) { self.T.inter = t; }),
      this.charge("lampe", true).then(function (t) { self.T.lampe = t; }),
      this.charge("masque", false, true).then(function (t) { self.T.masque = t; }),
      this.charge("vent").then(function (t) { self.T.vent = t; }, function () { self.T.vent = null; })
    ]);
  };
  V.tex = function () {
    var gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  };
  function image(url) {
    /* decodage hors du fil principal quand c'est possible */
    if (window.createImageBitmap && window.fetch) {
      return fetch(url).then(function (r) { if (!r.ok) throw new Error(url); return r.blob(); })
        .then(function (b) { return createImageBitmap(b, { colorSpaceConversion: "none", premultiplyAlpha: "none" }).catch(function () { return createImageBitmap(b); }); });
    }
    return new Promise(function (ok, ko) { var i = new Image(); i.decoding = "async"; i.onload = function () { ok(i); }; i.onerror = ko; i.src = url; });
  }
  V.charge = function (nom, mip, gris) {
    var self = this;
    return image(this.base + nom + "." + (this.o.ext || "webp")).then(function (im) { return self.monte(im, mip, gris); });
  };
  V.monte = function (im, mip, gris) {
    var gl = this.gl, t = this.tex();
    if (gris) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
    if (im.close) im.close();
    return t;
  };
  /* images du soleil : u = .03 + .94 k / 32 */
  V.indice = function (u) { return Math.max(0, Math.min(N_SOLEIL - 1, (u - .03) / .94 * (N_SOLEIL - 1))); };
  V.uDe = function (k) { return .03 + .94 * k / (N_SOLEIL - 1); };
  V.soleil = function (k) {
    var self = this;
    if (this.sol[k]) return Promise.resolve();
    if (!this.demande[k]) this.demande[k] = this.charge("s" + (k < 10 ? "0" : "") + k, true, true).then(function (t) { self.sol[k] = t; self.sale = true; }, function () { delete self.demande[k]; });
    return this.demande[k];
  };
  V.toutSoleil = function () {
    var self = this, ordre = [], v = {}, p, i;
    [8, 4, 2, 1].forEach(function (p) { for (i = 0; i < N_SOLEIL; i += p) if (!v[i]) { v[i] = 1; ordre.push(i); } });
    function suite() { var k = ordre.shift(); if (k === undefined) return Promise.resolve(); return self.soleil(k).then(suite); }
    return Promise.all([suite(), suite(), suite(), suite()]);
  };
  /* un premier tour d'horizon, leger : une image sur quatre */
  V.quelquesSoleils = function () { var self = this, k = 0; (function suite() { if (k >= N_SOLEIL) return; var n = k; k += 4; self.soleil(n).then(suite, suite); })(); };
  V.voisins = function (x) {
    /* les deux images chargees qui encadrent x */
    var a = Math.floor(x), b = a, k;
    while (a >= 0 && !this.sol[a]) a--;
    b = Math.ceil(x); if (b === a) b = a; while (b < N_SOLEIL && !this.sol[b]) b++;
    if (a < 0) a = b; if (b >= N_SOLEIL) b = a;
    if (a >= N_SOLEIL || a < 0) return null;
    k = b === a ? 0 : (x - a) / (b - a);
    return { a: a, b: b, k: Math.max(0, Math.min(1, k)) };
  };

  V.setNom = function (t) {
    t = (t || "").replace(/\s+/g, " ").trim(); if (t === this.nom && this.T.nom) return;
    this.nom = t; if (!this.gl) return;
    var gl = this.gl, w = this.o.largeurNom || 1400;
    if (!t) { this.nomOn = 0; this.sale = true; return; }
    var r = dessinerNom(t, this.cvNom, w), h = this.cvNom.height, d = this.cvNom.getContext("2d").getImageData(0, 0, w, h).data;
    var n = w * h, ex = new Float64Array(n), inn = new Float64Array(n), i, v;
    for (i = 0; i < n; i++) {
      v = d[i * 4] / 255;
      if (v >= .996) { ex[i] = 0; inn[i] = INF; } else if (v <= .004) { ex[i] = INF; inn[i] = 0; }
      else { var s = .5 - v; ex[i] = s > 0 ? s * s : 0; inn[i] = s < 0 ? s * s : 0; }
    }
    edt(ex, w, h); edt(inn, w, h);
    var f = new Float32Array(n);
    for (i = 0; i < n; i++) f[i] = (Math.sqrt(Math.min(ex[i], 1e7)) - Math.sqrt(Math.min(inn[i], 1e7))) / r.k;
    if (!this.T.nom) this.T.nom = this.tex(); gl.activeTexture(gl.TEXTURE0 + 6); gl.bindTexture(gl.TEXTURE_2D, this.T.nom);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, f);
    this.nomR = r; this.nomOn = 1; this.sale = true;
  };
  V.setEcran = function (cv) {
    var gl = this.gl; if (!gl) return; this.cvEcran = cv;
    if (!this.T.ecran) this.T.ecran = this.tex(); gl.activeTexture(gl.TEXTURE0 + 7); gl.bindTexture(gl.TEXTURE_2D, this.T.ecran);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); this.sale = true;
  };
  V.setPeinture = function (hex) { this.peinture = hex; this.sale = true; };
  V.taille = function (w, h) { if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } this.sale = true; };

  V.dessine = function () {
    var gl = this.gl, U = this.U, T = this.T, e = this.etat; if (!gl || !T.ciel) return;
    var s = arc(Math.max(.0, Math.min(1, e.u))), jour = e.h > 0;
    var vo = jour ? this.voisins(this.indice(e.u)) : null, h = jour && !vo ? Math.min(e.h, 2) : e.h;
    var ci = interp(CIEL, h), so = vo ? interp(SOLEIL, h) : [0, 0, 0], az = s.az * Math.PI / 180, el = s.h * Math.PI / 180;
    gl.viewport(0, 0, this.cv.width, this.cv.height);
    function lie(k, t) { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t || T.noir); }
    lie(0, T.ciel); lie(1, T.inter); lie(2, T.lampe); lie(3, vo && this.sol[vo.a]); lie(4, vo && this.sol[vo.b]); lie(5, T.masque); lie(6, T.nom); lie(7, T.ecran); lie(8, T.vent);
    var v = this.vue, c = this.cadre, n = this.nomR, k = 12.5 / (12.5 + ECRAN.y);
    gl.uniform4f(U.uVue, v.x, v.z, v.w, v.h); gl.uniform4f(U.uCadre, c.x0, c.z1, c.w, c.h);
    if (n) gl.uniform4f(U.uNom, n.x, n.z, n.w, n.h);
    gl.uniform4f(U.uEc, -.2 + (ECRAN.x + .2) * k, 1.55 + (ECRAN.z0 + ECRAN.h / 2 - 1.55) * k, ECRAN.w / 2 * k, ECRAN.h / 2 * k);
    gl.uniform1f(U.uMix, vo ? vo.k : 0); gl.uniform3fv(U.uCiel, ci); gl.uniform3fv(U.uSoleil, so);
    gl.uniform1f(U.uInter, interp(INTER, h)[0]); var la = interp(LAMPE, h)[0]; gl.uniform1f(U.uLampe, la);
    gl.uniform1f(U.uHalo, this.halo === null ? la * .62 : this.halo);
    gl.uniform3fv(U.uPeint, lin(this.peinture)); gl.uniform1f(U.uPx, v.w / this.cv.width);
    gl.uniform2f(U.uOmbre, Math.tan(az), Math.tan(el) / Math.cos(az));
    gl.uniform3f(U.uSun, Math.sin(az) * Math.cos(el), -Math.cos(az) * Math.cos(el), Math.sin(el));
    gl.uniform1f(U.uT, this.t); gl.uniform1f(U.uVentOn, T.vent ? this.vent : 0); gl.uniform1f(U.uNomOn, this.nomOn && T.nom ? 1 : 0);
    gl.uniform1f(U.uEcOn, T.ecran ? (jour ? .80 : .92) : 0); gl.uniform1f(U.uFondu, this.fondu); gl.uniform1f(U.uGrain, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); this.sale = false;
  };
  /* couleur moyenne du mur a l'ecran, pour accorder la page (sRGB) */
  V.mur = function () { return Vitrine.mur(this.etat); };
  Vitrine.mur = function (e) {
    var c = interp(CIEL, e.h), s = interp(SOLEIL, e.h), k = .2475, r = 2.42, la = interp(LAMPE, e.h)[0];
    var v = [0, 1, 2].map(function (i) { return k * c[i] + k * r * s[i] * (e.h > 0 ? 1 : 0); });
    v[0] += la * .012; v[1] += la * .010; v[2] += la * .008;
    var x = Math.min.apply(0, v), f = (x < .08 ? x - 6.25 * x * x : .04) * .3; v = v.map(function (q) { return q - f; });
    var m = Math.max.apply(0, v); if (m >= .76) { var d = .24, n = 1 - d * d / (m + d - .76), g = 1 - 1 / (.15 * (m - n) + 1); v = v.map(function (q) { return q * n / m * (1 - g) + n * g; }); }
    return v.map(function (q) { q = q <= .0031308 ? q * 12.92 : 1.055 * Math.pow(q, 1 / 2.4) - .055; return Math.round(255 * Math.max(0, Math.min(1, (q - .5) * 1.08 + .5))); });
  };
  window.Vitrine = Vitrine;
})();
