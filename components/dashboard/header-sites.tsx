"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { DialogApparence } from "@/components/dashboard/dialog-apparence";
import { IconeSite } from "@/lib/ui/sites-apparence";

type SiteSwitcher = {
  slug: string;
  nomEntreprise: string;
  couleur: string;
  picto: string;
};

/**
 * Header switcher sites — reproduction du <HeaderEcosystemes> AxiHub.
 *
 * « Bonjour François · vous gérez X site(s) · [Site 1] [Site 2] [+ Nouveau
 * site] ». Chaque site a sa couleur signature (branding.couleurPrincipale).
 * Onglet actif = fond plein de la couleur, inactifs = texte dans la couleur
 * sur fond blanc.
 *
 * Pas d'onglet « Général » — chaque action AxiSolver est intrinsèquement
 * scopée à un site. À l'arrivée sur /dashboard, l'utilisateur est
 * automatiquement redirigé vers son premier site.
 */
export function HeaderSites({
  nomBienvenue,
  sites,
}: {
  /** Nom à afficher après « Bonjour » : prénom en priorité, sinon
   *  raison sociale saisie, sinon fallback propre. */
  nomBienvenue: string | null;
  sites: ReadonlyArray<SiteSwitcher>;
}) {
  const pathname = usePathname();
  const slugActif = extraireSlugSite(pathname);
  const nbSites = sites.length;
  const peutAjouterSite = nbSites < 3;
  const siteActif = slugActif
    ? sites.find((s) => s.slug === slugActif)
    : undefined;

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-slate-200 bg-white px-6 py-4 md:px-14 lg:px-16">
      <div className="shrink-0 text-sm text-slate-600">
        Bonjour{" "}
        <span className="font-semibold text-slate-900">
          {nomBienvenue ?? "à vous"}
        </span>
        {nbSites > 0 && (
          <>
            {" "}
            · vous gérez{" "}
            <span className="font-semibold text-slate-900">
              {nbSites} site{nbSites > 1 ? "s" : ""}
            </span>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-stretch gap-2">
        <nav className="flex items-stretch divide-x divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
          {sites.map((s) => (
            <OngletSite
              key={s.slug}
              href={`/dashboard/sites/${s.slug}`}
              actif={slugActif === s.slug}
              couleur={s.couleur}
              icone={<IconeSite valeur={s.picto} tailleClass="h-4 w-4" />}
              label={s.nomEntreprise}
            />
          ))}
        </nav>

        {siteActif && (
          <DialogApparence
            slug={siteActif.slug}
            couleurActuelle={siteActif.couleur}
            pictoActuel={siteActif.picto}
          />
        )}

        <Link
          href={
            peutAjouterSite
              ? "/dashboard/sites/nouveau"
              : "/dashboard/abonnement#sites-supplementaires"
          }
          title={
            peutAjouterSite
              ? "Ajouter un site (3 sites inclus dans votre abonnement)"
              : "3 sites inclus atteints — ajoutez un site supplémentaire (29 €/mois HT, +100 conv/mois)"
          }
          className={`inline-flex items-center gap-1 rounded-md border border-dashed px-3 py-2 text-xs font-medium transition ${
            peutAjouterSite
              ? "border-slate-300 bg-white text-slate-500 hover:border-indigo-500 hover:text-indigo-700"
              : "border-amber-300 bg-amber-50 text-amber-800 hover:border-amber-500 hover:bg-amber-100"
          }`}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden />
          {nbSites === 0
            ? "Créer mon premier site"
            : peutAjouterSite
              ? "Nouveau site"
              : "+ 1 site (29 €/mois)"}
        </Link>
      </div>
    </div>
  );
}

function OngletSite({
  href,
  actif,
  couleur,
  icone,
  label,
}: {
  href: string;
  actif: boolean;
  couleur: string;
  icone: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="relative inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold transition"
      style={
        actif
          ? { backgroundColor: couleur, color: "#ffffff" }
          : { color: couleur, backgroundColor: "#ffffff" }
      }
    >
      {icone}
      <span className="max-w-[18ch] truncate">{label}</span>
    </Link>
  );
}

function extraireSlugSite(pathname: string | null): string | null {
  if (!pathname) return null;
  const match = /\/dashboard\/sites\/([^/]+)/.exec(pathname);
  if (!match || match[1] === "nouveau") return null;
  return match[1];
}
