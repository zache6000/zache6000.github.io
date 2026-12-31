/* Prix imprimes sur le bon : garder les memes que sur la page Commander. */
export const FORMULES = {
  essentiel: { nom: "Essentiel", prix: 39, quoi: ["Site d’une page", "Parfait sur téléphone", "Bouton WhatsApp", "Livraison visée en 5 jours"] },
  vitrine: { nom: "Vitrine", prix: 79, quoi: ["Jusqu’à 4 pages ou sections", "Menu, catalogue ou tarifs", "Google Maps et horaires", "Animations soignées", "Un mois de retouches offert", "Livraison visée en 7 jours"] },
  entretien: { nom: "Entretien", prix: 9, mois: true, quoi: ["Prix, photos et textes à jour", "Petites modifications", "Réponse sous 48 h", "Sans engagement"] },
  "sur-mesure": { nom: "Sur mesure", prix: null, quoi: ["Plateforme, espace membres ou réservation en ligne", "Devis gratuit sous 48 h"] }
};
export const PHOTO = { "Café ou restaurant": "cafe", "Beauté, bien-être": "salon", "Cabinet": "cabinet", "École, cours": "cours" };
export const eur = n => (n % 1 ? n.toFixed(2).replace(".", ",") : n) + "\u00a0€";
