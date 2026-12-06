import { Eye, ShieldCheck, X } from "lucide-react";
import { appliquerSimulationPlanAction } from "@/app/dashboard/actions-simulation";
import {
  PLANS_SIMULABLES,
  planActifCourant,
} from "@/lib/axi-solver/plan-simulation";
import { FORMULES } from "@/lib/stripe/formules";
import { estSuperAdmin } from "@/lib/axi-solver/super-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Bannière affichée en tête du dashboard UNIQUEMENT aux super-admins.
 *
 * Doctrine 6 déc 2026, François : permet de simuler l'expérience d'un
 * user payant pour valider l'UX de chaque tier sans passer par Stripe.
 * Le cookie est posé/retiré via `appliquerSimulationPlanAction`, lu
 * côté serveur par `planActifCourant`.
 *
 * - Si super-admin SANS simulation : ruban discret vert « Mode
 *   Ataraxis Interne · voir comme un utilisateur ».
 * - Si super-admin AVEC simulation : ruban orange plus visible « Vous
 *   voyez le dashboard comme un user Standard 500/1500 ».
 * - Si pas super-admin : rien ne s'affiche (composant retourne null).
 */
export async function BanniereSimulationSuperAdmin() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !estSuperAdmin(user.id)) return null;

  const { plan, simule } = await planActifCourant(user.id);

  if (simule && plan) {
    const nom = FORMULES[plan]?.nom ?? plan;
    return (
      <div className="border-b border-amber-300 bg-amber-50">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 px-6 py-2.5 text-xs md:px-10">
          <span className="inline-flex items-center gap-2 font-semibold text-amber-900">
            <Eye className="h-4 w-4" strokeWidth={2.2} />
            Mode simulation — vous voyez le dashboard comme un utilisateur
            <strong className="rounded-full bg-amber-500 px-2 py-0.5 text-white">
              {nom}
            </strong>
          </span>
          <form action={appliquerSimulationPlanAction} className="inline-flex">
            <input type="hidden" name="plan" value="reset" />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-full border border-amber-400 bg-white px-3 py-1 font-medium text-amber-800 hover:bg-amber-100"
            >
              <X className="h-3 w-3" strokeWidth={2.4} />
              Revenir en mode interne
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="border-b border-emerald-300 bg-emerald-50">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 px-6 py-2.5 text-xs md:px-10">
        <span className="inline-flex items-center gap-2 font-semibold text-emerald-900">
          <ShieldCheck className="h-4 w-4" strokeWidth={2.2} />
          Mode Ataraxis Interne — accès gratuit, toutes fonctionnalités
          actives
        </span>
        <form
          action={appliquerSimulationPlanAction}
          className="inline-flex items-center gap-2"
        >
          <label className="text-emerald-800">Simuler un plan :</label>
          <select
            name="plan"
            defaultValue=""
            className="rounded-full border border-emerald-400 bg-white px-3 py-1 font-medium text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          >
            <option value="" disabled>
              Choisir…
            </option>
            {PLANS_SIMULABLES.map((slug) => (
              <option key={slug} value={slug}>
                {FORMULES[slug]?.nom ?? slug}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 font-medium text-white hover:bg-emerald-700"
          >
            Voir
          </button>
        </form>
      </div>
    </div>
  );
}
