import { type NextRequest } from "next/server";
import { updateSupabaseSession } from "@/lib/supabase/session";
import { checkPreviewAuth } from "@/lib/preview-auth";

/**
 * Middleware racine — rafraîchit la session Supabase sur chaque
 * requête utilisateur pour que les tokens n'expirent jamais
 * silencieusement.
 *
 * Le matcher exclut :
 *   · les assets statiques (_next/static, _next/image, favicon)
 *   · les routes API publiques du widget (chat, synthese-vocale,
 *     transcrire, embed) — elles font leur propre auth via site_id
 *     + Origin check au lieu de la session utilisateur
 *   · le loader v1.js + la page /embed + /api/sites/* (widget-config)
 *     — ces routes DOIVENT rester publiques cross-origin pour que
 *     les sites clients tiers puissent charger le widget. Les mettre
 *     derrière Basic Auth preview casse CORS (401 sans headers
 *     Access-Control-Allow-Origin → fetch bloqué chez tous les clients).
 */
export async function proxy(request: NextRequest) {
  const gate = checkPreviewAuth(request);
  if (gate) return gate;
  return updateSupabaseSession(request);
}

export const config = {
  matcher: [
    /*
     * Match toutes les requêtes sauf :
     *   - _next/static (fichiers de build)
     *   - _next/image (optimisation d'images)
     *   - favicon.ico, icon.png, images publiques
     *   - /api/chat, /api/synthese-vocale, /api/transcrire (API widget publique)
     *   - /api/embed (embed widget côté sites tiers)
     *   - /api/sites/* (widget-config lu en CORS par v1.js)
     *   - /embed/* (page iframe servie dans les sites clients)
     *   - /v1.js (loader distribuable)
     */
    "/((?!_next/static|_next/image|favicon.ico|icon.png|.*\\.png|.*\\.jpg|.*\\.svg|api/chat|api/synthese-vocale|api/transcrire|api/embed|api/sites|embed|v1\\.js).*)",
  ],
};
