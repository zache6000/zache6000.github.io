/* Le bon de commande : la devanture du client, la nuit, puis ce qu'il a demande. */
import { createElement as h } from "react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Document, Font, Image, Page, Path, StyleSheet, Svg, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { FORMULES, PHOTO, eur } from "./formules.js";
const ici = path.dirname(fileURLToPath(import.meta.url)), f = n => path.join(ici, n);
Font.register({ family: "Titres", src: f("titres.ttf") });
Font.register({ family: "Texte", fonts: [{ src: f("texte.ttf") }, { src: f("texte-600.ttf"), fontWeight: 600 }] });
Font.register({ family: "Arabe", fonts: [{ src: f("arabe.ttf") }, { src: f("arabe.ttf"), fontWeight: 600 }] });
Font.registerHyphenationCallback(m => [m]);
const CORPS = "M0 0L0 -164L20 -164L20 -106L37 -106A37 37 0 0 1 74 -69L74 0ZM87 0L87 -69A37 37 0 0 1 124 -106L161 -106L161 0ZM174 0L174 -164L194 -164L194 -106L211 -106A37 37 0 0 1 248 -69L248 0ZM261 0L261 -71A35 35 0 0 1 296 -106A35 35 0 0 1 331 -71L331 0ZM344 0L344 -106L381 -106A37 37 0 0 1 416.9 -77.95L405.26 -75.05A25 25 0 0 0 381 -94A17 25 0 0 0 364 -69L364 0ZM424.96 0L424.96 -69A37 37 0 0 1 461.96 -106L498.96 -106L498.96 0Z";
const PORTES = "M20 -10L20 -73A21 21 0 0 1 41 -94A21 21 0 0 1 62 -73L62 -10ZM99 -10L99 -73A21 21 0 0 1 120 -94A21 21 0 0 1 141 -73L141 -10ZM194 -10L194 -73A21 21 0 0 1 215 -94A21 21 0 0 1 236 -73L236 -10ZM273 -10L273 -71A23 23 0 0 1 296 -94A23 23 0 0 1 319 -71L319 -10ZM436.96 -10L436.96 -73A21 21 0 0 1 457.96 -94A21 21 0 0 1 478.96 -73L478.96 -10Z";
const Logo = ({ w, style }) => h(Svg, { width: w, height: w * 164 / 498.96, viewBox: "0 -164 498.96 164", style }, h(Path, { d: CORPS, fill: "#f3f3ee" }), h(Path, { d: PORTES, fill: "#ffc46b" }));
const L = 595.28, M = 44, K = L / 11, X = x => (x + 7.6) * K, Z = z => (4.75 - z) * K, H = 5.1 * K;
const ENCRE = "#1a1d19", GRIS = "#4a4f49", VOLET = "#23463a", TRAIT = "#d3d5cf";
const TI = ["Titres", "Texte", "Arabe"], TX = ["Texte", "Arabe"];
const s = StyleSheet.create({ page: { minHeight: 841.89, backgroundColor: "#ffffff", color: ENCRE, fontFamily: TX, fontSize: 12, lineHeight: 1.35 }, trait: { borderTopWidth: .75, borderTopColor: TRAIT } });
const arabe = t => /[\u0600-\u06ff]/.test(t);
const net = t => String(t || "").normalize("NFKC").replace(/[\p{Extended_Pictographic}\u200d\ufe0f\p{Cc}]/gu, c => c === "\n" ? c : "").trim();
const jour = d => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Casablanca" }).format(new Date(d));

export function fichier(o) {
  const F = FORMULES[o.formule], nom = net(o.commerce) || "Votre commerce", ar = arabe(nom), n = [...nom].length, deux = n > 17 && /\s/.test(nom);
  const corps = Math.min(deux ? .42 : .70, (ar ? 6.6 : 7.9) / (deux ? n * .62 : n)) * K, ecr = { w: .832 * K, h: 1.451 * K, x: X(-.6153 - .416), y: Z(1.4533 + .7257) };
  const photo = PHOTO[o.activite] || "boutique", prix = F.prix === null ? "Sur devis" : eur(F.prix) + (F.mois ? " par mois" : "");
  const bloc = (t, v) => h(View, { key: t, style: { width: "50%", paddingRight: 18, marginTop: 11 } }, h(Text, { style: { color: GRIS, fontSize: 10.5 } }, t), h(Text, { style: { fontWeight: 600, textAlign: "left" } }, net(v)));
  const ligne = (t, v) => h(View, { style: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 } }, h(Text, null, t), h(Text, { style: { fontWeight: 600 } }, v));
  return h(Document, { title: `Bon de commande ${o.ref}`, author: "Babora", creator: "Babora", producer: "Babora", language: "fr" },
    h(Page, { size: { width: L }, wrap: false, style: s.page },
      h(View, { style: { height: H, backgroundColor: "#23261b" } },
        h(Image, { src: f("devanture.jpg"), style: { position: "absolute", left: 0, top: 0, width: L, height: H } }),
        h(Logo, { w: 158, style: { position: "absolute", left: M, top: 40 } }),
        h(Text, { style: { position: "absolute", left: M, top: 104, width: 210, color: "#f3f3ee", fontSize: 13 } }, "Le site de votre commerce"),
        /* le nom du client sur l'enseigne, son futur site dans la vitrine */
        h(View, { style: { position: "absolute", left: X(-2.45), top: Z(4.12), width: 4.9 * K, height: .92 * K, justifyContent: "center" } }, h(Text, { style: { fontFamily: ar ? ["Arabe", "Titres"] : TI, fontSize: corps, lineHeight: deux ? 1.02 : 1.15, textAlign: "center", color: "#142f26", maxLines: deux ? 2 : 1 } }, nom)),
        h(View, { style: { position: "absolute", left: ecr.x, top: ecr.y, width: ecr.w, height: ecr.h, borderRadius: 3.5, overflow: "hidden", backgroundColor: "#3b5a4c" } },
          h(Image, { src: f(photo + ".jpg"), style: { width: ecr.w, height: ecr.h * .58, objectFit: "cover" } }),
          h(Text, { style: { fontFamily: ar ? ["Arabe", "Titres"] : TI, color: "#ffffff", fontSize: Math.min(6.5, 58 / n), marginTop: 5, marginHorizontal: 4, textAlign: ar ? "right" : "left", maxLines: 1 } }, nom),
          h(View, { style: { width: 21, height: 6, marginTop: 7, marginLeft: ar ? ecr.w - 25 : 4, backgroundColor: "#ffffff", borderTopLeftRadius: 2, borderTopRightRadius: 2 } }))),
      h(View, { style: { paddingHorizontal: M, paddingTop: 24 } },
        h(View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" } },
          h(Text, { style: { fontFamily: TI, fontSize: 34, lineHeight: 1.1 } }, "Bon de commande"),
          h(View, null, h(Text, { style: { fontWeight: 600, textAlign: "right" } }, o.ref), h(Text, { style: { color: GRIS, fontSize: 10.5, textAlign: "right" } }, "Demande reçue le " + jour(o.le)))),
        h(View, { style: [s.trait, { flexDirection: "row", flexWrap: "wrap", marginTop: 14, paddingTop: 1 }] }, bloc("Commerce", o.commerce), bloc("Demandé par", o.nom), bloc("Activité", o.activite), bloc("Ville", o.ville), bloc("Démarrage souhaité", o.debut)),
        h(View, { style: [s.trait, { marginTop: 18, paddingTop: 14 }] },
          h(View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" } }, h(Text, { style: { fontFamily: TI, fontSize: 24, lineHeight: 1.15 } }, "Formule " + F.nom), h(Text, { style: { fontFamily: TI, fontSize: 24, lineHeight: 1.15 } }, prix)),
          h(View, { style: { flexDirection: "row", flexWrap: "wrap", marginTop: 7 } }, F.quoi.map(q => h(View, { key: q, style: { width: "50%", flexDirection: "row", alignItems: "center", paddingVertical: 2.5, paddingRight: 12 } }, h(View, { style: { width: 6, height: 9, marginRight: 8, backgroundColor: "#e9a63f", borderTopLeftRadius: 3, borderTopRightRadius: 3 } }), h(Text, { style: { flex: 1 } }, q))))),
        net(o.details) ? h(View, { style: { marginTop: 18, backgroundColor: "#f1f1ee", borderTopLeftRadius: 16, borderTopRightRadius: 16, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, paddingHorizontal: 18, paddingTop: 13, paddingBottom: 15 } }, h(Text, { style: { fontFamily: TI, fontSize: 17, lineHeight: 1.2, marginBottom: 6 } }, "Le projet"), h(Text, { style: { textAlign: arabe(o.details) ? "right" : "left" } }, net(o.details))) : null,
        F.prix === null ? null : h(View, { style: [s.trait, { marginTop: 18, paddingTop: 9 }] }, F.mois ? ligne("Premier mois, à payer pour démarrer", eur(F.prix)) : [h(View, { key: 1 }, ligne("Acompte au démarrage (50 %)", eur(F.prix / 2))), h(View, { key: 2 }, ligne("Solde, quand le site vous plaît", eur(F.prix / 2)))])),
      h(View, { style: { flexGrow: 1, minHeight: 24 } }),
      h(View, { style: { backgroundColor: VOLET, color: "#f3f3ee", paddingHorizontal: M, paddingTop: 18, paddingBottom: 20 } },
        h(Text, { style: { fontFamily: TI, fontSize: 21, lineHeight: 1.2 } }, "Merci, la suite se passe sur WhatsApp."),
        h(Text, { style: { marginTop: 8 } }, F.prix === null ? "Vous recevez un devis écrit. Rien n’est à payer avant votre accord." : "La commande est confirmée quand vous validez le récapitulatif et réglez le premier paiement."),
        h(Text, { style: { marginTop: 5, fontSize: 10.5, color: "#c9d6cf" } }, "Ce bon reprend votre demande. Il ne vaut ni facture ni preuve de paiement.     babora.vercel.app"))));
}
export const pdf = o => renderToBuffer(fichier(o));
