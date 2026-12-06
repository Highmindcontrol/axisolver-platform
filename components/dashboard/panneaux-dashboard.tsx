import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Clock,
  Compass,
  LifeBuoy,
  ListChecks,
  MessageSquare,
  PlayCircle,
  Plus,
  Shield,
  Sparkles,
} from "lucide-react";

import { IconeSite } from "@/lib/ui/sites-apparence";

/**
 * Panneaux hashtag-page du module de communication dashboard.
 *
 * Doctrine 6 déc 2026, François : chaque bouton de la barre AXI du
 * dashboard bascule un panneau en dessous — pattern ataraxis.group.
 * Les 5 panneaux ci-dessous sont des composants serveur simples qui
 * reçoivent les données déjà fetched côté page.tsx.
 */

export type RecapSite = {
  slug: string;
  nomEntreprise: string;
  domainePrincipal: string;
  verifie: boolean;
  couleur: string;
  picto: string;
  conversationsMois: number;
};

/* ─── #accueil ───────────────────────────────────────────────── */

export function PanneauAccueil({ sites }: { sites: RecapSite[] }) {
  return (
    <section className="space-y-6">
      <header>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Vos sites
        </h2>
        <p className="text-xs text-slate-500">
          Cliquez sur un site pour en prendre le pilotage. AXI consignera
          ici au fil des jours ce qui s&apos;est passé sur chacun.
        </p>
      </header>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sites.map((s) => (
          <li key={s.slug}>
            <Link
              href={`/dashboard/sites/${s.slug}`}
              className="group flex h-full flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-white shadow"
                  style={{ backgroundColor: s.couleur }}
                  aria-hidden
                >
                  <IconeSite valeur={s.picto} tailleClass="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {s.nomEntreprise}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {s.domainePrincipal}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-[11px]">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
                    s.verifie
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  <Shield className="h-3 w-3" strokeWidth={2.2} aria-hidden />
                  {s.verifie ? "Propriété vérifiée" : "À vérifier"}
                </span>
                <span className="text-slate-500">
                  {s.conversationsMois} conv. ce mois
                </span>
              </div>

              <p className="mt-auto text-xs italic text-slate-500">
                Journal d&apos;activité du site à venir.
              </p>
            </Link>
          </li>
        ))}

        <li>
          <Link
            href="/dashboard/sites/nouveau"
            className="flex h-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-5 text-sm font-medium text-slate-500 transition-colors hover:border-indigo-400 hover:bg-white hover:text-indigo-700"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden />
            Ajouter un site
          </Link>
        </li>
      </ul>
    </section>
  );
}

/* ─── #presentation ──────────────────────────────────────────── */

export function PanneauPresentation() {
  const urlVideo = process.env.NEXT_PUBLIC_URL_VIDEO_ACCUEIL;
  return (
    <section className="space-y-8">
      <header>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Découvrir AxiSolver en 2 minutes
        </h2>
        <p className="text-xs text-slate-500">
          Les grandes capacités du produit et les étapes à suivre pour
          mettre votre assistant en ligne.
        </p>
      </header>

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 shadow-sm">
        {urlVideo ? (
          <video
            controls
            preload="metadata"
            className="aspect-video w-full"
            poster="/dashboard/video-accueil-poster.jpg"
          >
            <source src={urlVideo} type="video/mp4" />
          </video>
        ) : (
          <div className="relative flex aspect-video w-full flex-col items-center justify-center text-center">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
            >
              <div className="absolute -top-20 left-1/4 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
              <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
            </div>
            <span className="relative inline-flex h-20 w-20 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur">
              <PlayCircle className="h-10 w-10" strokeWidth={1.6} />
            </span>
            <p className="relative mt-5 text-sm font-semibold text-white/90">
              Vidéo d&apos;accueil
            </p>
            <p className="relative mt-1.5 text-xs text-white/60">
              Bientôt disponible. En attendant, suivez la timeline de
              chaque site pour installer AxiSolver en 6 étapes guidées.
            </p>
          </div>
        )}
      </div>

      <Link
        href="/dashboard/guide"
        className="group flex items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 shadow-sm transition-colors hover:border-indigo-400 hover:bg-indigo-50"
      >
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow"
            aria-hidden
          >
            <Compass className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Guide d&apos;AXI
            </h3>
            <p className="text-xs text-slate-600">
              Les fondamentaux, le workflow type, les capacités d&apos;AXI
              par site et les bonnes pratiques issues du terrain.
            </p>
          </div>
        </div>
        <ArrowRight
          className="h-5 w-5 flex-shrink-0 text-indigo-600 transition-transform group-hover:translate-x-0.5"
          strokeWidth={2.2}
          aria-hidden
        />
      </Link>
    </section>
  );
}

/* ─── #axi-maide ─────────────────────────────────────────────── */

export function PanneauAxiMaide() {
  return (
    <PanneauProchainement
      icone={LifeBuoy}
      titre="AXI m'aide — Assistant d'installation"
      phrase="AXI répond à vos questions sur la configuration, les choix techniques et vous guide pas à pas à travers les 6 étapes de mise en route."
      details={[
        "Assistance en langage naturel sur toutes les étapes d'installation",
        "Suggestions personnalisées selon votre secteur et vos pages",
        "Explication technique à la demande (DNS, snippet, base de connaissances…)",
      ]}
      gradient="from-sky-500 to-indigo-600"
    />
  );
}

/* ─── #testez-axi ───────────────────────────────────────────── */

export function PanneauTestezAxi({ sites }: { sites: RecapSite[] }) {
  return (
    <section className="space-y-6">
      <header>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Testez AXI — Banc d&apos;essai conversationnel
        </h2>
        <p className="text-xs text-slate-500">
          Discutez directement avec AXI pour vérifier ce qu&apos;il a
          retenu de votre entreprise. Ajustez votre base de connaissances
          jusqu&apos;à ce que ses réponses soient parfaites avant la mise
          en ligne.
        </p>
      </header>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <span
            className="inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow"
            aria-hidden
          >
            <MessageSquare className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-slate-900">
              Choisissez le site à tester
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              L&apos;overlay s&apos;ouvre déjà sur le site actif. Pour
              basculer vers un autre site, cliquez simplement sur son
              nom ci-dessous.
            </p>
          </div>
        </div>

        {sites.length === 0 ? (
          <p className="mt-5 text-sm italic text-slate-500">
            Vous n&apos;avez pas encore de site configuré. Créez-en un
            depuis l&apos;onglet Accueil.
          </p>
        ) : (
          <ul className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {sites.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/dashboard/sites/${s.slug}#testez-axi`}
                  className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
                >
                  <span
                    className="inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-white"
                    style={{ backgroundColor: s.couleur }}
                    aria-hidden
                  >
                    <IconeSite valeur={s.picto} tailleClass="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900">
                    {s.nomEntreprise}
                  </span>
                  <Sparkles
                    className="h-3.5 w-3.5 flex-shrink-0 text-indigo-600 transition-transform group-hover:scale-110"
                    strokeWidth={2.4}
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 text-xs leading-relaxed text-slate-700">
        <div className="flex items-start gap-3">
          <ListChecks
            className="mt-0.5 h-4 w-4 flex-shrink-0 text-indigo-700"
            strokeWidth={2.2}
            aria-hidden
          />
          <div>
            <p className="font-semibold text-slate-900">
              Astuce : ce que vous tapez ici alimente votre ressenti, pas
              votre base de connaissances.
            </p>
            <p className="mt-1.5">
              Pour nourrir AXI de nouvelles informations, ajoutez une
              URL, un sitemap ou un PDF dans l&apos;étape 4{" "}
              <strong>Base de connaissances</strong> du site concerné,
              puis relancez le test ici.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── #rapport-axi ──────────────────────────────────────────── */

export function PanneauRapportAxi() {
  return (
    <PanneauProchainement
      icone={BarChart3}
      titre="Rapport AXI — Briefing analytique"
      phrase="AXI vous présente chaque mois l'état de votre site : analytics visiteurs, performance SEO, incidents sécurité, pistes de campagnes publicitaires."
      details={[
        "Synthèse narrative lisible en 2 minutes au lieu de 10 tableaux",
        "Alertes prioritaires si régression détectée depuis le mois précédent",
        "Pistes d'action concrètes (SEO, ads, Shield) hiérarchisées par ROI estimé",
        "Export PDF / envoi email à votre équipe",
      ]}
      gradient="from-emerald-500 to-teal-600"
    />
  );
}

/* ─── Helper commun pour panneaux « Prochainement » ──────────── */

function PanneauProchainement({
  icone: Icone,
  titre,
  phrase,
  details,
  gradient,
}: {
  icone: typeof LifeBuoy;
  titre: string;
  phrase: string;
  details: string[];
  gradient: string;
}) {
  return (
    <section className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <span
            className={`inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow ${gradient}`}
            aria-hidden
          >
            <Icone className="h-6 w-6" strokeWidth={2.2} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                {titre}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                <Clock className="h-3 w-3" strokeWidth={2.4} />
                Prochainement
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {phrase}
            </p>
          </div>
        </div>
      </header>

      <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6">
        <h3 className="mb-3 text-sm font-semibold text-slate-900">
          Au programme
        </h3>
        <ul className="space-y-2">
          {details.map((d, i) => (
            <li
              key={i}
              className="flex items-start gap-2 text-xs leading-relaxed text-slate-700"
            >
              <BookOpen
                className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-slate-500"
                strokeWidth={2.2}
                aria-hidden
              />
              <span>{d}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
