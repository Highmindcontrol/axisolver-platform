/**
 * Simulation de plan pour les super-admins.
 *
 * Doctrine 6 déc 2026, François : les super-admins (équipe Ataraxis)
 * doivent pouvoir visualiser le dashboard « comme un user payant d'un
 * plan donné » pour valider l'expérience sans sortir leur carte
 * bancaire. Mécanisme : cookie `axi_simul_plan` posé depuis l'UI,
 * lu côté serveur. Le cookie est ignoré pour les users non-super-admin.
 *
 * Usage pattern :
 *   const planActif = await planActifCourant(userId);
 *   if (planActif === "standard-1500") afficher_fonction_premium();
 *
 * Note : la simulation n'écrit JAMAIS en base. Elle modifie seulement
 * la lecture des gatings UI. L'abonnement réel (table
 * `stripe_subscriptions`) reste intact.
 */

import { cookies } from "next/headers";
import { estSuperAdmin } from "./super-admin";
import {
  etatAbonnement,
  type EtatAbonnement,
} from "@/lib/stripe/verifier-quotas";
import type { SlugPlan } from "@/lib/stripe/formules";

const NOM_COOKIE = "axi_simul_plan";

/** Slugs de plans simulables depuis l'UI super-admin. On ne propose
 *  pas les slugs legacy ni les packs « Prochainement ». */
export const PLANS_SIMULABLES: SlugPlan[] = ["standard-500", "standard-1500"];

/** Lit le cookie de simulation. Retourne null si absent ou invalide. */
export async function lirePlanSimule(): Promise<SlugPlan | null> {
  const jar = await cookies();
  const brut = jar.get(NOM_COOKIE)?.value;
  if (!brut) return null;
  if (!(PLANS_SIMULABLES as string[]).includes(brut)) return null;
  return brut as SlugPlan;
}

/**
 * Retourne le plan actif courant pour l'utilisateur :
 *   - Si super-admin ET cookie posé : le plan simulé
 *   - Sinon : le plan réel de son abonnement Stripe actif
 *   - null si pas d'abonnement
 *
 * Aussi retourne un flag `simule` pour que l'UI puisse afficher un
 * ruban « Mode simulation » quand c'est le cas.
 */
export async function planActifCourant(userId: string): Promise<{
  plan: SlugPlan | null;
  simule: boolean;
  abonnement: EtatAbonnement;
}> {
  const abonnement = await etatAbonnement(userId);

  if (estSuperAdmin(userId)) {
    const simule = await lirePlanSimule();
    if (simule) {
      return { plan: simule, simule: true, abonnement };
    }
  }

  return { plan: abonnement.plan, simule: false, abonnement };
}
