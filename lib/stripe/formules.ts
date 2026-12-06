/**
 * Catalogue des formules AxiSolver standalone.
 *
 * Doctrine 6 déc 2026, François : bascule stratégique majeure.
 * Le TTS passe sur Kokoro self-hosted (Bridge Workstation Ataraxis),
 * coût marginal ~0 €. Conséquences :
 *   1. SUPPRESSION des formules « Text Only » — la voix est désormais
 *      incluse partout, sans surcoût fournisseur. Le client peut
 *      désactiver la voix depuis son dashboard s'il n'en veut pas.
 *   2. Grille simplifiée à 2 formules standard par volume :
 *        - AxiSolver 500   — 79 €/mois  (sites vitrines PME, 90 % des cas)
 *        - AxiSolver 1500  — 129 €/mois (e-commerce, sites actifs)
 *   3. Les Pack Web Marketing (landing pages + widget intégré) sont
 *      en statut « Prochainement » — chantier non démarré, à ouvrir
 *      après le lancement de la grille standard.
 *
 * Satisfait ou remboursé 30 jours sans question.
 *
 * Les `stripe_price_id` doivent être posés dans Vercel comme variables
 * d'env après la création des produits dans Stripe Dashboard.
 *
 * ──────── Rétro-compat enum ────────
 * Le pgEnum `plan_abonnement` contient encore les anciens slugs
 * (text-s, text-l, premium-s, premium-l, pack-web-s, pack-web-l).
 * Une migration SQL 0032 ajoutera les nouveaux slugs (standard-500,
 * standard-1500, pack-web-500, pack-web-1500) au moment d'activer
 * Stripe en prod. D'ici là, FORMULES n'expose que les nouveaux —
 * aucun user ne peut souscrire aux anciens.
 */

export type SlugPlan =
  | "standard-500"
  | "standard-1500"
  | "pack-web-500"
  | "pack-web-1500"
  /* ─── Legacy (ne plus proposer, gardés pour lecture rétrocompat
     des anciennes rows subscription — aucune en prod à ce jour). */
  | "text-s"
  | "text-l"
  | "premium-s"
  | "premium-l"
  | "pack-web-s"
  | "pack-web-l";

export type Formule = {
  slug: SlugPlan;
  nom: string;
  description: string;
  prixMensuelHt: number;
  priceIdVar: string;
  nbSitesMax: number;
  nbConversationsMoisMax: number;
  prixPackSuppHt: number;
  volumeConvPackSupp: number;
  features: string[];
  essaiJours: number;
  cta: string;
  phare?: boolean;
  /** Si true, la carte s'affiche en « Prochainement » (grisée, pas de
   *  CTA checkout). Permet de poser la suite de gamme avant de coder
   *  la fonctionnalité (liste d'attente). */
  prochainement?: boolean;
};

/**
 * Catalogue exposé publiquement sur /tarifs. L'ordre des clés = l'ordre
 * d'affichage. Les plans legacy ne sont volontairement PAS ici.
 */
export const FORMULES: Record<string, Formule> = {
  "standard-500": {
    slug: "standard-500",
    nom: "AxiSolver 500",
    description:
      "L'assistant IA complet pour les sites vitrine et PME. Voix neuronale incluse (désactivable). Idéal sous 10 000 visiteurs/mois.",
    prixMensuelHt: 79,
    priceIdVar: "STRIPE_PRICE_ID_STANDARD_500",
    nbSitesMax: 1,
    nbConversationsMoisMax: 500,
    prixPackSuppHt: 15,
    volumeConvPackSupp: 100,
    phare: true,
    features: [
      "1 site",
      "500 conversations vocales / mois",
      "Voix neuronale ultra-réaliste (désactivable au choix)",
      "Les 6 missions AxiSolver (chat + SEO + sécurité + Ads + Shield + rapports)",
      "Chat multilingue",
      "Base de connaissances URL + sitemap + PDF",
      "Rapports quotidiens par email",
      "Shield widget (rate limit + anti-injection + CORS strict)",
      "Pack supp. de 100 conv à 15 € HT",
    ],
    essaiJours: 0,
    cta: "Souscrire maintenant",
  },
  "standard-1500": {
    slug: "standard-1500",
    nom: "AxiSolver 1500",
    description:
      "Volume e-commerce ou site à forte audience. Même expérience qu'AxiSolver 500, triple quota conversations.",
    prixMensuelHt: 129,
    priceIdVar: "STRIPE_PRICE_ID_STANDARD_1500",
    nbSitesMax: 1,
    nbConversationsMoisMax: 1500,
    prixPackSuppHt: 15,
    volumeConvPackSupp: 100,
    features: [
      "1 site",
      "1 500 conversations vocales / mois",
      "Tout AxiSolver 500 inclus",
      "Volume adapté aux e-commerce et sites actifs",
      "SLA 99,9 %",
      "Onboarding dédié",
      "Mention « Propulsé par » masquable",
      "Pack supp. de 100 conv à 15 € HT",
    ],
    essaiJours: 0,
    cta: "Souscrire maintenant",
  },
  "pack-web-500": {
    slug: "pack-web-500",
    nom: "Pack Web Marketing 500",
    description:
      "AxiLanding (5 landing pages créées par IA) + AxiSolver déployé sur les 5 pages, quota mutualisé. Idéal pour prospects sans site.",
    prixMensuelHt: 149,
    priceIdVar: "STRIPE_PRICE_ID_PACK_WEB_500",
    nbSitesMax: 5,
    nbConversationsMoisMax: 500,
    prixPackSuppHt: 15,
    volumeConvPackSupp: 100,
    prochainement: true,
    features: [
      "5 landing pages créées automatiquement par AxiLanding",
      "AxiSolver déployé sur les 5 pages",
      "500 conversations vocales mutualisées / mois",
      "Voix neuronale ultra-réaliste",
      "Textes, visuels, structure générés par IA",
      "Hébergement + domaine .ataraxis.site inclus",
    ],
    essaiJours: 0,
    cta: "Me prévenir",
  },
  "pack-web-1500": {
    slug: "pack-web-1500",
    nom: "Pack Web Marketing 1500",
    description:
      "Volume campagnes publicitaires. AxiLanding + AxiSolver sur 5 pages, quota 1500 conversations.",
    prixMensuelHt: 229,
    priceIdVar: "STRIPE_PRICE_ID_PACK_WEB_1500",
    nbSitesMax: 5,
    nbConversationsMoisMax: 1500,
    prixPackSuppHt: 15,
    volumeConvPackSupp: 100,
    prochainement: true,
    features: [
      "Tout Pack Web Marketing 500 inclus",
      "1 500 conversations vocales mutualisées / mois",
      "Volume adapté aux campagnes publicitaires actives",
      "A/B testing landing pages",
    ],
    essaiJours: 0,
    cta: "Me prévenir",
  },
};

/**
 * Résout le `stripe_price_id` d'un plan via la variable d'environnement
 * correspondante. Retourne null si la variable n'est pas posée — permet
 * à l'UI d'afficher le plan comme « bientôt disponible » plutôt que
 * de planter.
 */
export function priceIdDePlan(slug: SlugPlan): string | null {
  const formule = FORMULES[slug];
  if (!formule) return null;
  return process.env[formule.priceIdVar] ?? null;
}

/**
 * Donne le plan correspondant à un stripe_price_id. Utilisé par le
 * webhook pour mapper le checkout.session.completed vers le bon plan.
 */
export function planDePriceId(priceId: string): SlugPlan | null {
  for (const slug of Object.keys(FORMULES) as SlugPlan[]) {
    if (priceIdDePlan(slug) === priceId) return slug;
  }
  return null;
}
