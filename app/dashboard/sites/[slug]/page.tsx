import { filtreSitesAccessibles } from "@/lib/services/acces-site";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { and, eq } from "drizzle-orm";
import {
  BookOpen,
  Check,
  ChevronRight,
  Circle,
  Code,
  Gauge,
  ListChecks,
  Lock,
  Mail,
  Megaphone,
  MessageSquare,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { desc } from "drizzle-orm";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import {
  sites,
  siteConfigs,
  siteOptionsAccueil,
  siteConnaissanceSources,
  securityAudits,
  securityIncidents,
  adsAudits,
} from "@/lib/db/schema";

export const dynamic = "force-dynamic";

/**
 * Page d'accueil d'un site : timeline progressive qui guide le
 * propriétaire pas-à-pas depuis la création du site jusqu'à la
 * mise en ligne.
 *
 * Doctrine 6 déc 2026, François : au lieu d'afficher toutes les
 * sous-pages au même niveau (card grid), on les organise en 2 phases
 * verticales — « Installation » (étapes séquentielles obligatoires)
 * et « Services complémentaires » (modules optionnels). Chaque étape
 * de l'installation a un état (fait / à faire / verrouillé) calculé
 * depuis la base, pour que l'utilisateur voie clairement où il en est.
 */

type EtatEtape = "fait" | "a_faire" | "verrouille";

type EtapeTimeline = {
  numero: number;
  titre: string;
  corps: string;
  etat: EtatEtape;
  href: string;
  icone: typeof Settings;
  valeurActuelle?: string;
};

export default async function PageSiteOverview({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const [site] = await db
    .select()
    .from(sites)
    .where(and(eq(sites.slug, slug), await filtreSitesAccessibles(user.id)))
    .limit(1);
  if (!site) notFound();

  const [config] = await db
    .select()
    .from(siteConfigs)
    .where(eq(siteConfigs.siteId, site.id))
    .limit(1);

  const options = await db
    .select()
    .from(siteOptionsAccueil)
    .where(eq(siteOptionsAccueil.siteId, site.id));

  const sources = await db
    .select()
    .from(siteConnaissanceSources)
    .where(eq(siteConnaissanceSources.siteId, site.id));

  const [dernierSecurityAudit] = await db
    .select({
      scoreGlobal: securityAudits.scoreGlobal,
      statut: securityAudits.statut,
    })
    .from(securityAudits)
    .where(eq(securityAudits.siteId, site.id))
    .orderBy(desc(securityAudits.creeLe))
    .limit(1);

  const incidentsOuvertsCount = await db
    .select({ id: securityIncidents.id })
    .from(securityIncidents)
    .where(
      and(
        eq(securityIncidents.siteId, site.id),
        eq(securityIncidents.statut, "ouvert"),
      ),
    );

  const [dernierAdsAudit] = await db
    .select({
      scoreGlobal: adsAudits.scoreGlobal,
      statut: adsAudits.statut,
    })
    .from(adsAudits)
    .where(eq(adsAudits.siteId, site.id))
    .orderBy(desc(adsAudits.creeLe))
    .limit(1);

  /* ─── Détection d'avancement par heuristique ────────────────────
     Chaque étape est marquée « fait » quand on détecte en base le
     signal correspondant. Les étapes aval sont verrouillées tant
     que l'étape précédente n'est pas faite (sauf installation qui
     reste accessible dès le départ). */
  const propVerifiee = site.proprieteVerifieeLe !== null;
  const configPersonnalisee =
    (config?.nomAssistant && config.nomAssistant !== "AXI") ||
    !!config?.secteur ||
    (config?.branding.couleurPrincipale &&
      config.branding.couleurPrincipale.toLowerCase() !== "#4f46e5");
  const baseConnaissancePrete = sources.some((s) => s.statut === "ingere");
  const auMoinsUneOption = options.filter((o) => o.actif).length > 0;
  const auMoinsUnRaccourci =
    (config?.branding.raccourcisAilette?.length ?? 0) > 0;

  const etapes: EtapeTimeline[] = [
    {
      numero: 1,
      titre: "Vérifier la propriété du domaine",
      corps:
        "Prouvez à AxiSolver que le domaine vous appartient avant toute action externe (audits, envoi d'emails, Shield…).",
      etat: propVerifiee ? "fait" : "a_faire",
      href: `/dashboard/sites/${slug}/propriete`,
      icone: propVerifiee ? ShieldCheck : Shield,
      valeurActuelle: propVerifiee
        ? `Vérifié via ${site.proprieteMethode ?? "méthode inconnue"}`
        : undefined,
    },
    {
      numero: 2,
      titre: "Installer le widget sur votre site",
      corps:
        "Copiez la balise <script> dans le <head> de votre site, ou transmettez-la à votre agent de codage. Guides WordPress, Shopify, GTM, Webflow fournis.",
      etat: "a_faire",
      href: `/dashboard/installation?site=${slug}`,
      icone: Code,
    },
    {
      numero: 3,
      titre: "Configurer l'identité de votre assistant",
      corps:
        "Nom affiché, ton de conversation, langues supportées, couleurs, mode d'ouverture (pastille / bandeau / modal).",
      etat: configPersonnalisee ? "fait" : "a_faire",
      href: `/dashboard/sites/${slug}/configuration`,
      icone: Settings,
      valeurActuelle: config
        ? `Assistant « ${config.nomAssistant} », ${config.languesActives.length} langue${
            config.languesActives.length > 1 ? "s" : ""
          }`
        : undefined,
    },
    {
      numero: 4,
      titre: "Nourrir la base de connaissances",
      corps:
        "Ajoutez votre site web (URL / sitemap), des PDF, ou toute source textuelle. AXI s'en servira pour répondre avec précision. Au moins une source ingérée recommandée avant la mise en ligne.",
      etat: baseConnaissancePrete
        ? "fait"
        : propVerifiee
          ? "a_faire"
          : "verrouille",
      href: `/dashboard/sites/${slug}/base-connaissances`,
      icone: BookOpen,
      valeurActuelle:
        sources.length > 0
          ? `${sources.length} source${sources.length > 1 ? "s" : ""} (${sources.filter((s) => s.statut === "ingere").length} prête${sources.filter((s) => s.statut === "ingere").length > 1 ? "s" : ""})`
          : undefined,
    },
    {
      numero: 5,
      titre: "Rédiger les suggestions d'accueil (ailette gauche)",
      corps:
        "Les phrases cliquables qui s'affichent à gauche du widget tant que le visiteur n'a pas encore parlé. Donnent le point d'entrée.",
      etat: auMoinsUneOption ? "fait" : "a_faire",
      href: `/dashboard/sites/${slug}/options-accueil`,
      icone: ListChecks,
      valeurActuelle:
        options.length > 0
          ? `${options.filter((o) => o.actif).length} option${options.filter((o) => o.actif).length > 1 ? "s" : ""} active${options.filter((o) => o.actif).length > 1 ? "s" : ""}`
          : undefined,
    },
    {
      numero: 6,
      titre: "Rédiger les raccourcis (ailette droite)",
      corps:
        "Les destinations utiles de votre site (tarifs, contact, documentation…) affichées à droite du widget. 3 à 6 raccourcis recommandés.",
      etat: auMoinsUnRaccourci ? "fait" : "a_faire",
      href: `/dashboard/sites/${slug}/configuration#ailettes`,
      icone: Sparkles,
      valeurActuelle: auMoinsUnRaccourci
        ? `${config?.branding.raccourcisAilette?.length} raccourci${(config?.branding.raccourcisAilette?.length ?? 0) > 1 ? "s" : ""}`
        : undefined,
    },
  ];

  const nbFaites = etapes.filter((e) => e.etat === "fait").length;
  const progression = Math.round((nbFaites / etapes.length) * 100);

  const servicesOptionnels: Array<{
    titre: string;
    corps: string;
    href: string;
    icone: typeof Settings;
    badge?: { libelle: string; ton: "ok" | "attention" | "info" };
  }> = [
    {
      titre: "Tickets & conversations",
      corps: "Journal des échanges visiteurs. AXI crée automatiquement un ticket pour chaque demande complexe.",
      href: `/dashboard/sites/${slug}/tickets`,
      icone: MessageSquare,
    },
    {
      titre: "Audit SEO mensuel",
      corps: "5 piliers analysés + recommandations priorisées. Audit auto le 1er du mois à 7h UTC.",
      href: `/dashboard/sites/${slug}/seo`,
      icone: Gauge,
    },
    {
      titre: "Sécurité & Shield",
      corps:
        dernierSecurityAudit?.statut === "termine"
          ? `Score ${dernierSecurityAudit.scoreGlobal}/100 au dernier audit. Monitoring 6h/jour.`
          : "6 piliers analysés (headers, TLS, exposition, cookies, contenu, réputation).",
      href: `/dashboard/sites/${slug}/securite`,
      icone: Shield,
      badge:
        incidentsOuvertsCount.length > 0
          ? {
              libelle: `${incidentsOuvertsCount.length} incident·s`,
              ton: "attention" as const,
            }
          : undefined,
    },
    {
      titre: "Publicité & Ads",
      corps:
        dernierAdsAudit?.statut === "termine"
          ? `Score ${dernierAdsAudit.scoreGlobal}/100. Trackers, consentement RGPD, visibilité SERP.`
          : "4 piliers analysés (trackers, consentement, visibilité SERP, remarketing).",
      href: `/dashboard/sites/${slug}/ads`,
      icone: Megaphone,
    },
    {
      titre: "Rapports quotidiens par email",
      corps: "Email envoyé chaque matin à 7h. Résumé des conversations, alertes sécurité, suggestions d'amélioration.",
      href: `/dashboard/sites/${slug}/rapports`,
      icone: Mail,
    },
  ];

  return (
    <div className="px-6 py-10 md:px-14 lg:px-16">
      <header className="mb-10">
        <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-indigo-700">
          <Link href="/dashboard" className="hover:underline">
            Dashboard
          </Link>
          <ChevronRight className="h-3 w-3" strokeWidth={2.5} aria-hidden />
          {site.slug}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          {site.nomSite ?? site.nomEntreprise}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          <span className="font-mono text-slate-900">
            {site.domainePrincipal}
          </span>{" "}
          · plan <strong>{site.plan}</strong>
        </p>
      </header>

      {/* ─── Barre de progression globale ─── */}
      <section className="mb-8 rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50 to-white p-5 shadow-sm md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-indigo-700">
              Mise en route
            </p>
            <p className="mt-2 text-lg font-semibold text-slate-900">
              {nbFaites === etapes.length
                ? "Votre AxiSolver est prêt. "
                : `Étape ${nbFaites + 1} sur ${etapes.length}. `}
              <span className="font-normal text-slate-600">
                {nbFaites === etapes.length
                  ? "Toutes les étapes fondamentales sont terminées."
                  : "Suivez la timeline ci-dessous pour configurer votre widget."}
              </span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold tabular-nums text-indigo-700">
              {progression}%
            </p>
            <p className="text-xs text-slate-500">
              {nbFaites}/{etapes.length} étapes
            </p>
          </div>
        </div>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-500"
            style={{ width: `${progression}%` }}
          />
        </div>
      </section>

      {/* ─── Timeline ─── */}
      <section className="mb-14">
        <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-slate-700">
          Installation guidée
        </h2>
        <ol className="relative space-y-4 border-l-2 border-slate-200 pl-6 md:pl-8">
          {etapes.map((e) => (
            <EtapeTimelineUI key={e.numero} etape={e} />
          ))}
        </ol>
      </section>

      {/* ─── Services complémentaires ─── */}
      <section>
        <h2 className="mb-1.5 text-sm font-semibold uppercase tracking-[0.18em] text-slate-700">
          Services complémentaires
        </h2>
        <p className="mb-5 text-sm text-slate-600">
          Modules optionnels activés automatiquement. Pas de configuration
          requise — consultez les rapports quand vous le souhaitez.
        </p>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {servicesOptionnels.map((s) => {
            const Icone = s.icone;
            const tonBadge =
              s.badge?.ton === "ok"
                ? "bg-emerald-100 text-emerald-800"
                : s.badge?.ton === "attention"
                  ? "bg-amber-100 text-amber-900"
                  : "bg-slate-100 text-slate-600";
            return (
              <Link
                key={s.titre}
                href={s.href}
                className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className="inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white"
                    aria-hidden
                  >
                    <Icone className="h-5 w-5" strokeWidth={2} />
                  </span>
                  {s.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${tonBadge}`}
                    >
                      {s.badge.libelle}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {s.titre}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {s.corps}
                  </p>
                </div>
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-indigo-700 group-hover:underline">
                  Ouvrir
                  <ChevronRight
                    className="h-3 w-3"
                    strokeWidth={2.5}
                    aria-hidden
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function EtapeTimelineUI({ etape }: { etape: EtapeTimeline }) {
  const Icone = etape.icone;
  const verrouillee = etape.etat === "verrouille";
  const faite = etape.etat === "fait";

  /* Pastille marqueur à gauche de la ligne — remplace le début de la
     bordure gauche avec un cercle positionné en négatif. */
  const pastille = faite ? (
    <span
      aria-hidden
      className="absolute -left-[33px] top-5 inline-flex h-7 w-7 items-center justify-center rounded-full border-4 border-white bg-emerald-500 text-white shadow md:-left-[37px]"
    >
      <Check className="h-3.5 w-3.5" strokeWidth={3} />
    </span>
  ) : verrouillee ? (
    <span
      aria-hidden
      className="absolute -left-[33px] top-5 inline-flex h-7 w-7 items-center justify-center rounded-full border-4 border-white bg-slate-300 text-slate-600 shadow md:-left-[37px]"
    >
      <Lock className="h-3 w-3" strokeWidth={2.4} />
    </span>
  ) : (
    <span
      aria-hidden
      className="absolute -left-[33px] top-5 inline-flex h-7 w-7 items-center justify-center rounded-full border-4 border-white bg-indigo-600 text-[11px] font-bold text-white shadow md:-left-[37px]"
    >
      {etape.numero}
    </span>
  );

  const contenu = (
    <li className="relative">
      {pastille}
      <div
        className={`rounded-2xl border p-4 transition-all md:p-5 ${
          verrouillee
            ? "border-slate-200 bg-slate-50 opacity-60"
            : faite
              ? "border-emerald-200 bg-emerald-50/40 hover:border-emerald-300"
              : "border-slate-200 bg-white shadow-sm hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
        }`}
      >
        <div className="flex items-start gap-4">
          <span
            className={`inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${
              faite
                ? "bg-emerald-600 text-white"
                : verrouillee
                  ? "bg-slate-300 text-slate-500"
                  : "bg-slate-900 text-white"
            }`}
            aria-hidden
          >
            <Icone className="h-5 w-5" strokeWidth={2} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3">
              <h3
                className={`text-sm font-semibold ${
                  verrouillee ? "text-slate-500" : "text-slate-900"
                }`}
              >
                {etape.titre}
              </h3>
              {faite && (
                <span className="flex-shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
                  Fait
                </span>
              )}
              {!faite && !verrouillee && (
                <span className="flex-shrink-0 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-700">
                  À faire
                </span>
              )}
              {verrouillee && (
                <span className="flex-shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                  Verrouillé
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {etape.corps}
            </p>
            {etape.valeurActuelle && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-900">
                <Circle
                  className="h-1.5 w-1.5 fill-current"
                  strokeWidth={0}
                  aria-hidden
                />
                {etape.valeurActuelle}
              </p>
            )}
            {!verrouillee && (
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700">
                {faite ? "Modifier" : "Commencer"}
                <ChevronRight
                  className="h-3 w-3"
                  strokeWidth={2.5}
                  aria-hidden
                />
              </span>
            )}
          </div>
        </div>
      </div>
    </li>
  );

  if (verrouillee) return contenu;
  return (
    <Link href={etape.href} className="block">
      {contenu}
    </Link>
  );
}
