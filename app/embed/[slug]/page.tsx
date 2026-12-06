import { notFound } from "next/navigation";
import { chargerConfigSite } from "@/lib/axi-solver/charger-config-site";
import { WidgetChat } from "@/components/embed/widget-chat";

export const dynamic = "force-dynamic";

/**
 * Route embed d'AxiSolver — servie dans l'iframe injectée par le
 * loader public/v1.js sur les sites tiers.
 *
 * URL : https://axisolver.app/embed/{slug}
 *
 * Query params optionnels :
 *   · ?transparent=1 — supprime le fond blanc du chat pour qu'il
 *     vive directement sur le fond parent (utile en mode triptyque
 *     Coryphea / overlay plein hero où le chat se pose sur un fond
 *     gris-blanc traversant). Doctrine 6 déc 2026, François.
 *
 * Vérifie que le slug existe dans la base, charge la config
 * complète (branding, options d'accueil, nom assistant, langues),
 * et rend le WidgetChat plein écran. Pas de header site Ataraxis.
 */
export default async function PageEmbed({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ transparent?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const transparent = sp.transparent === "1" || sp.transparent === "true";

  const config = await chargerConfigSite(slug).catch(() => null);
  if (!config) notFound();

  return (
    <WidgetChat
      slug={slug}
      nomAssistant={config.config.nomAssistant}
      nomEntreprise={config.nomEntreprise}
      optionsAccueil={config.optionsAccueil}
      branding={config.config.branding}
      langueDefaut={config.config.langueDefaut}
      afficherPropulsePar={config.config.branding.afficherPropulsePar}
      gaugistaActif={config.config.gaugistaActif}
      transparent={transparent}
    />
  );
}
