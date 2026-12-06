import { filtreSitesAccessibles } from "@/lib/services/acces-site";
import { redirect } from "next/navigation";
import Link from "next/link";
import { and, eq, sql } from "drizzle-orm";
import { Plus, Sparkles } from "lucide-react";

import { HeaderSites } from "@/components/dashboard/header-sites";
import { ModuleCommunicationDashboard } from "@/components/dashboard/module-communication-dashboard";
import {
  PanneauAccueil,
  PanneauAxiMaide,
  PanneauPresentation,
  PanneauRapportAxi,
  PanneauTestezAxi,
  type RecapSite,
} from "@/components/dashboard/panneaux-dashboard";
import { afficherNomBienvenue } from "@/lib/auth/afficher-prenom";
import { db } from "@/lib/db";
import { siteConfigs, sites, usageConversations } from "@/lib/db/schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * /dashboard — page d'accueil, aucun site sélectionné.
 *
 * Doctrine 6 déc 2026, François : reproduction du module de communication
 * Ataraxis (hero + barre AXI sticky + panneaux hashtag). 5 boutons :
 * Accueil, Présentation détaillée, AXI m'aide, Testez AXI, Rapport AXI.
 * Les 3 modes AXI ouvrent un overlay plein hero qui se déplie depuis
 * la barre, comme le bouton AXI Solver sur ataraxis.group.
 */
export default async function PageDashboard() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const mesSites = await db
    .select({
      id: sites.id,
      slug: sites.slug,
      nomEntreprise: sites.nomEntreprise,
      nomSite: sites.nomSite,
      domainePrincipal: sites.domainePrincipal,
      proprieteVerifieeLe: sites.proprieteVerifieeLe,
      branding: siteConfigs.branding,
    })
    .from(sites)
    .leftJoin(siteConfigs, eq(siteConfigs.siteId, sites.id))
    .where(await filtreSitesAccessibles(user.id))
    .orderBy(sites.creeLe);

  // Nombre de conversations ce mois par site (lecture tolérante).
  const conversationsParSite = new Map<string, number>();
  try {
    const bucketMois = formatterBucketMois(new Date());
    const rows = await db
      .select({
        siteId: usageConversations.siteId,
        total: sql<number>`coalesce(sum(${usageConversations.nbConversations}), 0)::int`,
      })
      .from(usageConversations)
      .where(
        and(
          eq(usageConversations.userId, user.id),
          eq(usageConversations.bucketMois, bucketMois),
        ),
      )
      .groupBy(usageConversations.siteId);
    for (const r of rows) {
      conversationsParSite.set(r.siteId, r.total);
    }
  } catch {
    // Table pas encore créée en prod, on affichera 0 partout.
  }

  const sitesHeader = mesSites.map((s) => ({
    slug: s.slug,
    nomEntreprise: s.nomSite ?? s.nomEntreprise,
    couleur: s.branding?.couleurPrincipale ?? "#4f46e5",
    picto: s.branding?.picto ?? "globe",
  }));

  const sitesRecap: RecapSite[] = mesSites.map((s) => ({
    slug: s.slug,
    nomEntreprise: s.nomSite ?? s.nomEntreprise,
    domainePrincipal: s.domainePrincipal,
    verifie: s.proprieteVerifieeLe !== null,
    couleur: s.branding?.couleurPrincipale ?? "#4f46e5",
    picto: s.branding?.picto ?? "globe",
    conversationsMois: conversationsParSite.get(s.id) ?? 0,
  }));

  const nomBienvenue = afficherNomBienvenue(user);

  // Cas « 0 site » → hero d'onboarding, pas de module complet.
  if (mesSites.length === 0) {
    return <HeroZeroSite prenomCap={nomBienvenue} />;
  }

  return (
    <div className="flex flex-col">
      <HeaderSites nomBienvenue={nomBienvenue} sites={sitesHeader} />

      <div className="flex-1 bg-slate-50 pb-10 pt-5 md:pt-7">
        {/* Doctrine 6 déc 2026, François : sur grand écran, on
            rapproche le module du menu de gauche (pas mx-auto) pour
            éviter la sensation de flottement sur un 27-32 pouces.
            Petit padding droit pour aérer la bordure droite. */}
        <div className="max-w-[1600px] px-3 pr-6 md:px-6 md:pr-10">
          <ModuleCommunicationDashboard
            nomBienvenue={nomBienvenue}
            panneauAccueil={<PanneauAccueil sites={sitesRecap} />}
            panneauPresentation={<PanneauPresentation />}
            panneauAxiMaide={<PanneauAxiMaide />}
            panneauTestezAxi={<PanneauTestezAxi sites={sitesRecap} />}
            panneauRapportAxi={<PanneauRapportAxi />}
            /* Contenu de l'overlay plein hero quand on clique Testez
               AXI. V1 : placeholder expliquant que le chat banc
               d'essai s'ouvre depuis le site sélectionné (on branchera
               l'iframe native /embed/[slug]?transparent=1 dans un 2ᵉ
               pass). */
            overlayTestezAxi={<OverlayTestezAxiPlaceholder />}
          />
        </div>
      </div>
    </div>
  );
}

function OverlayTestezAxiPlaceholder() {
  return (
    <div className="max-w-md text-center">
      <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-md">
        <Sparkles className="h-7 w-7 text-indigo-600" strokeWidth={2.2} />
      </div>
      <h2 className="text-lg font-semibold text-slate-900">
        Choisissez un site à tester
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">
        Le banc d&apos;essai conversationnel s&apos;ouvre directement
        depuis chaque site. Fermez cet overlay, puis cliquez sur le
        site que vous voulez tester dans la liste ci-dessous.
      </p>
    </div>
  );
}

function HeroZeroSite({ prenomCap }: { prenomCap: string | null }) {
  return (
    <div className="relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden px-6 py-16 text-center md:px-14">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-slate-50 to-violet-50" />
        <div className="absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-indigo-300/30 blur-3xl" />
        <div className="absolute top-1/3 right-1/4 h-80 w-80 rounded-full bg-violet-300/25 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-xl">
        <span
          className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-indigo-700 text-white shadow-lg shadow-indigo-500/30"
          aria-hidden
        >
          <Sparkles className="h-5 w-5" strokeWidth={2.2} />
        </span>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-slate-900">
          Bonjour{prenomCap ? ` ${prenomCap}` : ""}.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Pour démarrer, enregistrez votre premier site. Vous pourrez
          en gérer jusqu&apos;à trois depuis cette interface, avec des
          crédits de conversation partagés entre tous.
        </p>
        <Link
          href="/dashboard/sites/nouveau"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:brightness-110"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden />
          Créer mon premier site
        </Link>
      </div>
    </div>
  );
}

function formatterBucketMois(d: Date): string {
  const annee = d.getUTCFullYear();
  const mois = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${annee}-${mois}`;
}
