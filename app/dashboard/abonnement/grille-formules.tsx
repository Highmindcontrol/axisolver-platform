"use client";

import { useActionState } from "react";
import {
  ArrowUpRight,
  Check,
  Clock,
  Crown,
  Layers,
  Loader2,
  Mail,
} from "lucide-react";
import { FORMULES, type SlugPlan } from "@/lib/stripe/formules";
import { souscrirePlanAction, type EtatSouscription } from "@/app/tarifs/actions";

const INIT: EtatSouscription = { erreur: null };

/**
 * Grille des formules AxiSolver affichée dans le dashboard, page
 * Abonnement. Doctrine 6 déc 2026, François :
 *
 *   - Grille simplifiée : AxiSolver 500 + AxiSolver 1500 (voix
 *     incluse grâce à Kokoro self-hosted, plus de tier text-only).
 *   - Packs Web Marketing 500 / 1500 affichés en « Prochainement »
 *     (chantier non démarré, CTA liste d'attente par email).
 *   - Vouvoiement systématique (destinataire = client payant AxiSolver).
 */
export function GrilleFormules({
  planActuel,
  utilisateurConnecte,
}: {
  planActuel: SlugPlan | null;
  utilisateurConnecte: boolean;
}) {
  const slugs = Object.keys(FORMULES) as SlugPlan[];

  return (
    <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="mb-6 flex items-center gap-3">
        <span
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white"
          aria-hidden
        >
          <Layers className="h-5 w-5" strokeWidth={2} />
        </span>
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Toutes les formules AxiSolver
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {planActuel
              ? "Changez de formule à tout moment — Stripe gère le prorata automatiquement."
              : "Choisissez une formule pour activer AxiSolver sur votre site."}
          </p>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {slugs.map((slug) => (
          <CarteFormule
            key={slug}
            plan={FORMULES[slug]}
            planActuel={planActuel}
            utilisateurConnecte={utilisateurConnecte}
          />
        ))}
      </div>
    </section>
  );
}

function CarteFormule({
  plan,
  planActuel,
  utilisateurConnecte,
}: {
  plan: (typeof FORMULES)[SlugPlan];
  planActuel: SlugPlan | null;
  utilisateurConnecte: boolean;
}) {
  const estActuel = planActuel === plan.slug;
  const prochainement = plan.prochainement === true;
  const prixActuel = planActuel ? FORMULES[planActuel]?.prixMensuelHt ?? 0 : 0;
  const estSuperieur = plan.prixMensuelHt > prixActuel && !estActuel;
  const estInferieur = planActuel && plan.prixMensuelHt < prixActuel;

  const libelleCta = prochainement
    ? plan.cta /* « Me prévenir » */
    : estActuel
      ? "Votre plan actuel"
      : estSuperieur
        ? "Passer à ce plan"
        : estInferieur
          ? "Redescendre à ce plan"
          : plan.cta;

  return (
    <div
      className={`relative flex flex-col rounded-xl border p-5 ${
        estActuel
          ? "border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-200"
          : prochainement
            ? "border-slate-200 bg-slate-50/40"
            : plan.phare
              ? "border-violet-300 bg-gradient-to-br from-violet-50/60 to-indigo-50/60"
              : "border-slate-200 bg-white"
      }`}
    >
      {plan.phare && !estActuel && !prochainement && (
        <span className="absolute -top-2 right-4 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
          <Crown className="h-3 w-3" strokeWidth={2.4} />
          Recommandé
        </span>
      )}
      {estActuel && (
        <span className="absolute -top-2 right-4 inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
          <Check className="h-3 w-3" strokeWidth={2.4} />
          Actuel
        </span>
      )}
      {prochainement && (
        <span className="absolute -top-2 right-4 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
          <Clock className="h-3 w-3" strokeWidth={2.4} />
          Prochainement
        </span>
      )}

      <h4
        className={`text-sm font-bold ${
          prochainement ? "text-slate-600" : "text-slate-900"
        }`}
      >
        {plan.nom}
      </h4>
      <p
        className={`mt-1 text-xs leading-relaxed ${
          prochainement ? "text-slate-500" : "text-slate-600"
        }`}
      >
        {plan.description}
      </p>

      <p className="mt-3 flex items-baseline gap-1">
        <span
          className={`text-3xl font-bold ${
            prochainement ? "text-slate-600" : "text-slate-900"
          }`}
        >
          {plan.prixMensuelHt}
        </span>
        <span className="text-sm text-slate-500">€ HT / mois</span>
      </p>

      <ul className="mt-4 flex-1 space-y-1.5">
        {plan.features.map((f, i) => (
          <li
            key={i}
            className={`flex items-start gap-1.5 text-xs ${
              prochainement ? "text-slate-500" : "text-slate-700"
            }`}
          >
            <Check
              className={`mt-0.5 h-3 w-3 flex-shrink-0 ${
                prochainement ? "text-slate-400" : "text-emerald-600"
              }`}
              strokeWidth={2.4}
            />
            {f}
          </li>
        ))}
      </ul>

      <div className="mt-5">
        {prochainement ? (
          <a
            href={`mailto:contact@ataraxis.group?subject=${encodeURIComponent(`Liste d'attente ${plan.nom}`)}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600"
          >
            <Mail className="h-3.5 w-3.5" strokeWidth={2.4} />
            {libelleCta}
          </a>
        ) : (
          <FormulaireChoix
            slug={plan.slug}
            libelle={libelleCta}
            variante={
              estActuel ? "actuel" : plan.phare ? "phare" : "standard"
            }
            utilisateurConnecte={utilisateurConnecte}
          />
        )}
      </div>
    </div>
  );
}

function FormulaireChoix({
  slug,
  libelle,
  variante,
  utilisateurConnecte,
}: {
  slug: SlugPlan;
  libelle: string;
  variante: "actuel" | "phare" | "standard";
  utilisateurConnecte: boolean;
}) {
  const [etat, action, pending] = useActionState(souscrirePlanAction, INIT);

  if (variante === "actuel") {
    return (
      <button
        type="button"
        disabled
        className="w-full cursor-not-allowed rounded-full border border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700"
      >
        {libelle}
      </button>
    );
  }

  const classeBtn =
    variante === "phare"
      ? "bg-gradient-to-br from-violet-600 to-indigo-600 text-white hover:brightness-110"
      : "bg-slate-900 text-white hover:brightness-110";

  return (
    <form action={action} className="space-y-1.5">
      <input type="hidden" name="plan" value={slug} />
      <button
        type="submit"
        disabled={pending || !utilisateurConnecte}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${classeBtn}`}
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.2} />
            Redirection…
          </>
        ) : (
          <>
            {libelle}
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.4} />
          </>
        )}
      </button>
      {etat.erreur && (
        <p className="text-[11px] text-rose-700">{etat.erreur}</p>
      )}
    </form>
  );
}
