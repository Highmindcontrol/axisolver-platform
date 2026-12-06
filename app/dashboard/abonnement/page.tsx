import { redirect } from "next/navigation";
import { CreditCard, Check, AlertCircle, Clock, Eye } from "lucide-react";
import { BanniereSimulationSuperAdmin } from "@/components/dashboard/banniere-simulation-super-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { FORMULES } from "@/lib/stripe/formules";
import { consommationMois } from "@/lib/stripe/verifier-quotas";
import { planActifCourant } from "@/lib/axi-solver/plan-simulation";
import { BoutonPortailStripe } from "./bouton-portail";
import { GrilleFormules } from "./grille-formules";
import { SectionPacksSupplementaires } from "./section-packs-supp";

export const dynamic = "force-dynamic";

/**
 * Page « Mon abonnement ».
 *
 * Doctrine 6 déc 2026, François : pas d'abonnement gratuit — toute
 * personne sur /dashboard a obligatoirement une subscription active
 * (ou est super-admin). Donc plus de bloc « Aucun abonnement actif /
 * mode découverte 50 conversations ».
 *
 * Trois cas d'affichage du bloc « Plan actuel » :
 *  1. Abonnement Stripe actif → bloc Plan actuel normal (couleur indigo).
 *  2. Super-admin avec simulation d'un plan → bloc Plan actuel en mode
 *     simulation (couleur amber, ruban « Simulation »).
 *  3. Super-admin sans simulation → aucun bloc (la bannière de
 *     simulation au-dessus du main layout suffit) ; la grille des
 *     formules s'affiche directement.
 */
export default async function PageAbonnement() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { plan: planActif, simule, abonnement } = await planActifCourant(
    user.id,
  );
  const consommation = await consommationMois({
    userId: user.id,
    workspaceId: abonnement.workspaceId,
  });

  const formule = planActif ? FORMULES[planActif] : null;
  const limiteConv =
    (formule?.nbConversationsMoisMax ?? 0) + abonnement.bonusConversations;
  const tauxConv =
    limiteConv > 0
      ? Math.min(
          100,
          Math.round((consommation.nbConversations / limiteConv) * 100),
        )
      : 0;

  return (
    <>
      {/* Bannière simulation super-admin — affichée uniquement sur
          cette page (doctrine 6 déc 2026, François : pas de bandeau
          sur toutes les pages, le user super-admin vient ici pour
          changer de simulation). */}
      <BanniereSimulationSuperAdmin />
      <div className="px-6 py-10 md:px-14 lg:px-16">
        <header className="mb-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-indigo-700">
            Facturation & abonnement
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Mon abonnement AxiSolver
          </h1>
        </header>

      {abonnement.actif && formule && !simule ? (
        <section className="mb-8 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-violet-50 p-8">
          <header className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-indigo-700">
                Plan actuel
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                {formule.nom}
              </h2>
              <p className="mt-1 text-sm text-slate-700">
                {formule.prixMensuelHt} € / mois HT
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                abonnement.essaiActif
                  ? "border-amber-300 bg-amber-100 text-amber-800"
                  : "border-emerald-300 bg-emerald-100 text-emerald-800"
              }`}
            >
              <Check className="h-3 w-3" strokeWidth={2.5} />
              {abonnement.essaiActif ? "Essai actif" : "Actif"}
            </span>
          </header>

          {abonnement.periodeFinLe && (
            <p className="mb-4 inline-flex items-center gap-2 text-xs text-slate-700">
              <Clock className="h-3.5 w-3.5" strokeWidth={2} />
              {abonnement.essaiActif
                ? `Essai jusqu'au ${new Date(abonnement.periodeFinLe).toLocaleDateString("fr-FR")}`
                : `Prochaine facture le ${new Date(abonnement.periodeFinLe).toLocaleDateString("fr-FR")}`}
            </p>
          )}

          <BoutonPortailStripe />
        </section>
      ) : simule && formule ? (
        <section className="mb-8 rounded-2xl border border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50 p-8">
          <header className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-amber-700">
                Plan actuel · Simulation
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                {formule.nom}
              </h2>
              <p className="mt-1 text-sm text-slate-700">
                {formule.prixMensuelHt} € / mois HT
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400 bg-amber-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-900">
              <Eye className="h-3 w-3" strokeWidth={2.5} />
              Simulation
            </span>
          </header>
          <p className="text-xs leading-relaxed text-slate-700">
            Vous visualisez le dashboard comme un utilisateur ayant
            souscrit à cette formule. Aucun abonnement Stripe réel
            n&apos;est actif pour votre compte super-admin.
          </p>
        </section>
      ) : null}

      {/* Section consommation : seulement si on a un plan (réel ou
          simulé) + donc un quota comparable. Sans plan, aucune métrique
          significative à afficher. */}
      {formule && limiteConv > 0 && (
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <header className="mb-5 flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <CreditCard className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Consommation du mois (
                {new Date(`${consommation.bucketMois}-01`).toLocaleDateString(
                  "fr-FR",
                  { month: "long", year: "numeric" },
                )}
                )
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Compteur global tous sites confondus
              </p>
            </div>
          </header>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Colonne gauche : compteur */}
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <p className="text-sm font-medium text-slate-700">
                    Conversations
                  </p>
                  <p className="text-sm text-slate-900">
                    <strong>{consommation.nbConversations}</strong> /{" "}
                    {limiteConv.toLocaleString("fr-FR")}
                  </p>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      tauxConv >= 90
                        ? "bg-rose-500"
                        : tauxConv >= 70
                          ? "bg-amber-500"
                          : "bg-indigo-500"
                    }`}
                    style={{ width: `${tauxConv}%` }}
                  />
                </div>
                {tauxConv >= 80 && (
                  <p className="mt-2 inline-flex items-start gap-1.5 text-xs text-rose-700">
                    <AlertCircle
                      className="mt-0.5 h-3.5 w-3.5 flex-shrink-0"
                      strokeWidth={2.2}
                    />
                    Vous approchez du quota mensuel. Passez à un plan
                    supérieur pour éviter la coupure du widget.
                  </p>
                )}
              </div>

              <div>
                <p className="mb-1 text-sm font-medium text-slate-700">
                  Messages échangés
                </p>
                <p className="text-sm text-slate-900">
                  <strong>
                    {consommation.nbMessages.toLocaleString("fr-FR")}
                  </strong>{" "}
                  messages visiteur traités ce mois-ci
                </p>
              </div>
            </div>

            {/* Colonne droite : rappel du fonctionnement du quota */}
            <aside className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 text-xs leading-relaxed text-slate-700">
              <p className="font-semibold text-slate-900">
                Comment fonctionne votre compteur
              </p>
              <p className="mt-2">
                Vous pouvez gérer jusqu&apos;à{" "}
                <strong>3 sites inclus</strong> avec votre forfait actuel.
                Tous vos sites piochent dans le{" "}
                <strong>
                  même quota de {formule.nbConversationsMoisMax.toLocaleString(
                    "fr-FR",
                  )}{" "}
                  conversations mensuelles
                </strong>{" "}
                — pas de limite par site, c&apos;est le volume global qui
                compte.
              </p>
              <p className="mt-2">
                Si nécessaire, vous pouvez compléter en cours de mois avec
                des <strong>packs de 100 conversations</strong> à{" "}
                {formule.prixPackSuppHt} € HT (reportables sur 3 mois),
                ou ajouter des sites supplémentaires au-delà des 3 inclus
                (+100 conversations / site / mois).
              </p>
            </aside>
          </div>
        </section>
      )}

        <SectionPacksSupplementaires planActuel={planActif} />

        <GrilleFormules
          planActuel={planActif}
          utilisateurConnecte={true}
        />
      </div>
    </>
  );
}
