import Image from "next/image";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NavLinks } from "./nav-links";

/**
 * Header de navigation globale axisolver.app — sticky, fond noir
 * opaque pour éviter tout backdrop-blur au-dessus du fond animé
 * (voir mémoire perf 25 oct 2026).
 *
 * Server component qui lit la session Supabase pour afficher :
 *   · « Connexion » si visiteur non authentifié → /connexion
 *   · « Mon compte » si visiteur authentifié → /dashboard
 */
export async function SiteHeader() {
  let utilisateurConnecte = false;
  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getUser();
    utilisateurConnecte = Boolean(data.user);
  } catch {
    // Env vars pas encore configurées : on considère non connecté.
  }

  return (
    <header className="sticky top-0 z-40 bg-slate-50">
      <div className="px-3 md:px-6">
        {/* Padding interne horizontal px-4 md:px-7 pour que logo et
            boutons se calent visuellement sur les coins arrondis du
            module de communication (rounded-3xl = 24 px). Doctrine
            30 nov 2026, François. */}
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-4 md:px-7">
          <Link
            href="/"
            className="flex items-center gap-3 transition-opacity hover:opacity-80"
            aria-label="AxiSolver — accueil"
          >
            <Image
              src="/logo-axisolver-signature.png"
              alt="AxiSolver"
              width={2172}
              height={724}
              priority
              className="h-10 w-auto md:h-12"
            />
          </Link>

          <nav className="flex items-center gap-1 md:gap-2">
            <NavLinks />
            {utilisateurConnecte ? (
              <Link
                href="/dashboard"
                className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 hover:text-amber-700 md:text-base"
              >
                Mon compte
              </Link>
            ) : (
              <Link
                href="/connexion"
                className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 hover:text-amber-700 md:text-base"
              >
                Connexion
              </Link>
            )}
            <Link
              href="/parametrage-et-tarifs"
              className="ml-2 rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold uppercase tracking-wider text-zinc-950 shadow-sm shadow-amber-400/30 transition-colors hover:bg-amber-300 md:ml-3 md:px-5"
            >
              Paramétrer
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
