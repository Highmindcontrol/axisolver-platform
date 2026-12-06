/**
 * GET /api/sites/:slug/widget-config
 *
 * Endpoint PUBLIC — lu par `/public/v1.js` au chargement sur le
 * site hôte pour appliquer la position, le mode d'ouverture, les
 * couleurs et le flag masquerDeclencheurDefaut.
 *
 * Sert un sous-ensemble volontairement minimal de `branding` :
 *   - zéro info sensible (pas d'email notification, pas d'ID interne)
 *   - toujours cachable 60 s côté CDN (change rarement)
 *
 * CORS ouvert `*` : le script v1.js est appelé depuis n'importe
 * quel domaine client.
 */

import { NextResponse, type NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { siteConfigs, sites } from "@/lib/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EN_TETES_CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "3600",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: EN_TETES_CORS });
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!slug || slug.length < 2 || slug.length > 64) {
    return NextResponse.json(
      { erreur: "slug invalide" },
      { status: 400, headers: EN_TETES_CORS },
    );
  }

  const [site] = await db
    .select({
      slug: sites.slug,
      actif: sites.actif,
      branding: siteConfigs.branding,
    })
    .from(sites)
    .leftJoin(siteConfigs, eq(siteConfigs.siteId, sites.id))
    .where(and(eq(sites.slug, slug), eq(sites.actif, true)))
    .limit(1);

  if (!site) {
    return NextResponse.json(
      { erreur: "site introuvable ou inactif" },
      { status: 404, headers: EN_TETES_CORS },
    );
  }

  const b = site.branding ?? null;
  const payload = {
    siteId: site.slug,
    modeOuverture: b?.modeOuverture ?? "pastille",
    position: b?.position ?? "bas-droite",
    positionOffsetX: b?.positionOffsetX ?? 24,
    positionOffsetY: b?.positionOffsetY ?? 24,
    masquerDeclencheurDefaut: b?.masquerDeclencheurDefaut === true,
    couleurPrincipale: b?.couleurPrincipale ?? "#6366f1",
    couleurSecondaire: b?.couleurSecondaire ?? "#8b5cf6",
    afficherPropulsePar: b?.afficherPropulsePar ?? true,
    /* Contenu des ailettes du triptyque natif — lu par l'iframe
       /embed/[slug] (pas par v1.js), mais exposé ici pour permettre
       à des intégrations avancées (sites hôtes avec triptyque maison)
       de lire ces valeurs si besoin. */
    accrocheAileletteGauche: b?.accrocheAileletteGauche ?? null,
    accrocheAileletteDroite: b?.accrocheAileletteDroite ?? null,
    raccourcisAilette: b?.raccourcisAilette ?? [],
  };

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      ...EN_TETES_CORS,
      /* Cache 60 s CDN : la config change rarement, on allège
         le back-end pour les sites à fort trafic. */
      "Cache-Control": "public, max-age=60, s-maxage=60",
    },
  });
}
