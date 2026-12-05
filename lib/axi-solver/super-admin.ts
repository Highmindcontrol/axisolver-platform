/**
 * Liste des super-admins Ataraxis — users qui bypassent le paywall
 * de création de site.
 *
 * Doctrine 5 déc 2026, François : paywall strict dès l'inscription
 * pour tous les utilisateurs normaux. Exception pour les membres
 * de l'équipe Ataraxis (dont François), qui doivent pouvoir
 * administrer AxiSolver et créer des sites internes (ataraxis.group,
 * coryphea.com, questiondedroit.com…) sans jamais passer par la
 * caisse — Ataraxis est son propre premier client mais ne se
 * facture pas lui-même.
 *
 * Mécanisme : variable d'env `SUPER_ADMIN_USER_IDS` sur Vercel,
 * liste d'UUIDs Supabase Auth séparés par virgules ou points-
 * virgules. Zéro UUID = aucun super-admin (comportement par
 * défaut, tout le monde passe par le paywall).
 *
 * Usage :
 *   if (estSuperAdmin(user.id)) {
 *     // bypass paywall
 *   }
 */

let cache: Set<string> | null = null;

/** Retourne la liste des UUIDs super-admins déclarés en env. */
function lireUuidsSuperAdmins(): Set<string> {
  if (cache) return cache;
  const brut = process.env.SUPER_ADMIN_USER_IDS ?? "";
  const uuids = brut
    .split(/[,;\s]+/)
    .map((s) => s.trim().toLowerCase())
    .filter((s) => /^[0-9a-f-]{32,36}$/i.test(s));
  cache = new Set(uuids);
  return cache;
}

/** Vide le cache — utile en test. En prod le cache tient sur la
 *  durée de vie du process serverless. */
export function reinitialiserCacheSuperAdmins(): void {
  cache = null;
}

/** Vrai si l'UUID du user fait partie des super-admins déclarés
 *  via l'env `SUPER_ADMIN_USER_IDS`. */
export function estSuperAdmin(userId: string | null | undefined): boolean {
  if (!userId) return false;
  return lireUuidsSuperAdmins().has(userId.toLowerCase());
}

/** Libellé lisible à afficher dans le dashboard quand un user est
 *  super-admin (ex: dans la page abonnement pour ne pas proposer
 *  Stripe Checkout mais afficher « Ataraxis Interne »). */
export const LIBELLE_PLAN_SUPER_ADMIN = "Ataraxis Interne · Gratuité super-admin";
