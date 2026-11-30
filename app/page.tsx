import Image from "next/image";
import { ChatWidget } from "@/components/chat/chat-widget";
import { BoutonPastilleAxi } from "@/components/chat/bouton-pastille";
import { SiteHeader } from "@/components/site/header";
import { BandeauAxiSolver } from "./_components/bandeau-axisolver";

type IconProps = { className?: string };

/** Fléchette manuscrite + « cliquez ici » à GAUCHE de la pastille,
 *  pointant vers la droite (vers le bouton). */
function FlecheClicGauche({ className = "" }: { className?: string }) {
  return (
    <div className={`items-center gap-2 text-2xl text-amber-700 ${className}`}>
      <span className="[font-family:var(--font-manuscrit),cursive] md:text-4xl">
        cliquez ici
      </span>
      {/* SVG : flèche biscornue arrondie qui part en haut à gauche
       *  et vient en bas pointer la pastille à droite. */}
      <svg
        viewBox="0 0 110 60"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-12 w-20 md:h-14 md:w-24"
        aria-hidden
      >
        <path d="M4 10 C 30 4, 60 8, 85 30 C 95 38, 100 46, 102 52" />
        <path d="M92 42 L 102 52 L 94 58" />
      </svg>
    </div>
  );
}

/** Fléchette manuscrite + « cliquez ici » à DROITE de la pastille,
 *  pointant vers la gauche (vers le bouton). */
function FlecheClicDroite({ className = "" }: { className?: string }) {
  return (
    <div className={`items-center gap-2 text-2xl text-amber-700 ${className}`}>
      <svg
        viewBox="0 0 110 60"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-12 w-20 md:h-14 md:w-24"
        aria-hidden
      >
        <path d="M106 10 C 80 4, 50 8, 25 30 C 15 38, 10 46, 8 52" />
        <path d="M18 42 L 8 52 L 16 58" />
      </svg>
      <span className="[font-family:var(--font-manuscrit),cursive] md:text-4xl">
        cliquez ici
      </span>
    </div>
  );
}

function IconChat({ className }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function IconSearch({ className }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}
function IconShield({ className }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    </svg>
  );
}
function IconBarChart({ className }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <line x1="12" x2="12" y1="20" y2="10" />
      <line x1="18" x2="18" y1="20" y2="4" />
      <line x1="6" x2="6" y1="20" y2="16" />
    </svg>
  );
}
function IconTarget({ className }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}
function IconShieldCheck({ className }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
function IconMonitor({ className }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect width="20" height="14" x="2" y="3" rx="2" />
      <line x1="8" x2="16" y1="21" y2="21" />
      <line x1="12" x2="12" y1="17" y2="21" />
    </svg>
  );
}
function IconClipboard({ className }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M9 12h6" />
      <path d="M9 16h6" />
    </svg>
  );
}
function IconLayers({ className }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />
      <path d="m22 12.08-9.17 4.18a2 2 0 0 1-1.66 0L2 12.08" />
      <path d="m22 17.08-9.17 4.18a2 2 0 0 1-1.66 0L2 17.08" />
    </svg>
  );
}
function IconSparkles({ className }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="m12 3-1.9 5.8-5.8 1.9 5.8 1.9L12 18l1.9-5.4 5.8-1.9-5.8-1.9z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}

// ─── Données ────────────────────────────────────────────────────── //

const CAPACITES: Array<{
  numero: string;
  titre: string;
  resume: string;
  Icon: (p: IconProps) => React.JSX.Element;
  avenir?: boolean;
}> = [
  {
    numero: "01",
    titre: "Accueil visiteur",
    resume:
      "24 heures sur 24 et 7 jours sur 7, voix et écrit, toutes langues. Comprend, résout, qualifie, transmet.",
    Icon: IconChat,
  },
  {
    numero: "02",
    titre: "Veille SEO",
    resume:
      "Audit à l'installation, re-check hebdomadaire, rapport mensuel narratif.",
    Icon: IconSearch,
  },
  {
    numero: "03",
    titre: "Veille sécurité",
    resume:
      "Failles, plugins obsolètes, CVE actives, headers manquants. Alerte immédiate.",
    Icon: IconShield,
  },
  {
    numero: "04",
    titre: "Veille Analytics",
    resume:
      "Chaque mois, votre trafic raconté en langage humain. Pages de fuite, parcours brisés.",
    Icon: IconBarChart,
  },
  {
    numero: "05",
    titre: "SEO + Ads intelligents",
    resume:
      "Préparation complète de vos campagnes AdWords et AdSense. Vous validez d'un clic.",
    Icon: IconTarget,
  },
  {
    numero: "06",
    titre: "Bouclier défensif",
    resume:
      "Comme un antivirus actif. Blocage temps réel des bots, injections et intrusions.",
    Icon: IconShieldCheck,
  },
];

const FEATURES_SIGNATURE: Array<{
  Icon: (p: IconProps) => React.JSX.Element;
  titre: string;
  description: string;
}> = [
  {
    Icon: IconMonitor,
    titre: "Interface vivante",
    description:
      "Vos visiteurs ne parlent plus à une boîte noire. Ils voient leur fiche se remplir, tapent leur email de leur main, confirment leur demande.",
  },
  {
    Icon: IconClipboard,
    titre: "Rapport triple-voie",
    description:
      "Chaque faille vient avec trois issues : agence partenaire, voie dev interne, ou méthode pas-à-pas en 15 minutes.",
  },
  {
    Icon: IconLayers,
    titre: "Six missions, un tarif",
    description:
      "Vos concurrents paient six prestataires. Vous, un seul produit indivisible.",
  },
  {
    Icon: IconSparkles,
    titre: "Et sait aussi s'amuser",
    description:
      "À la fin d'une conversation résolue, AxiSolver propose parfois une partie de morpion. Les grandes idées se diffusent par les détails inattendus.",
  },
];

// ─── Composant ──────────────────────────────────────────────────── //

export default function Page() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      {/* ─────────── HERO — encapsulé dans le module de communication
           standard Ataraxis. Doctrine 30 nov 2026, François : même
           format que DeepFounding / QDD / Coryphea / Ataraxis Group.
           Wrapper max-w-[1600px] + px-3 md:px-6 + pt-5 md:pt-7 +
           ombre `module-hero-ombre`, bulle intérieure
           `overflow-clip rounded-3xl ring-1 ring-black/5`. Hero
           hauteur fixe h-[560px] md:h-[640px]. Barre AXI
           (BandeauAxiSolver) dans la bulle sous le hero. ─────────── */}
      <div className="mx-auto max-w-[1600px] px-3 pt-5 module-hero-ombre md:px-6 md:pt-7">
        <div className="overflow-clip rounded-3xl ring-1 ring-black/5">
          <section className="relative h-[560px] overflow-hidden md:h-[640px]">
            {/* Image hero en Next.js Image — optimisée en WebP/AVIF
                (taille servie ~500 Ko au lieu des 1,7 Mo du PNG
                brut). Fix perf 30 nov 2026, François : l'ancienne
                version utilisait `background-image: url(...)` qui
                force le browser à décoder 1,7 Mo synchrone à
                chaque repaint → affichage pouvant prendre 30-60 s
                sur MacBook Pro. */}
            <Image
              src="/hero-mascotte-demo.png"
              alt=""
              fill
              priority
              sizes="(max-width: 1600px) 100vw, 1600px"
              className="object-cover object-center"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-b from-zinc-950/50 via-zinc-950/15 to-zinc-950/70"
            />

            <div className="relative z-10 flex h-full flex-col justify-between py-10 md:py-16">
              {/* Accroche collée à gauche, pas de centrage */}
              <div className="max-w-3xl pl-4 pt-2 pr-6 md:pl-10 md:pt-6">
                <h1 className="text-left text-3xl font-semibold leading-[1.1] tracking-tight text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)] md:text-5xl lg:text-6xl">
                  Votre site va prendre{" "}
                  <span className="text-amber-400">
                    un sacré coup de jeune
                  </span>
                  …
                </h1>
              </div>

              <div aria-hidden />
            </div>
          </section>
          <BandeauAxiSolver />
        </div>
      </div>

      {/* ─────────── MUR DES SIX CAPACITÉS ─────────── */}
      <section className="relative bg-slate-50 px-6 py-20 md:px-10 md:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 max-w-3xl md:mb-20">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-700">
              Les six capacités
            </p>
            <h2
              className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tight text-slate-900 md:text-6xl lg:text-7xl"
            >
              Un seul AxiSolver.{" "}
              <span className="text-amber-400">
                Six territoires simultanés.
              </span>
            </h2>
            <p className="mt-6 text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
              Aucun équivalent sur le marché.
            </p>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 md:text-lg">
              La métamorphose de votre présence en ligne, dans un seul
              produit indivisible. Pas de version Lite. Pas de pack à
              composer. Juste AxiSolver, qui fait tout.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {CAPACITES.map((c) => (
              <article key={c.numero} className="group">
                <div className="flex items-start gap-5">
                  <c.Icon className="h-10 w-10 flex-shrink-0 text-amber-400 transition-transform group-hover:scale-110" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-[11px] font-medium tracking-widest text-slate-500">
                        {c.numero}
                      </span>
                      <h3 className="text-xl font-semibold tracking-tight text-slate-900">
                        {c.titre}
                      </h3>
                      {c.avenir && (
                        <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-amber-700">
                          À venir
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {c.resume}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────── AXI VOUS INVITE — moment éditorial avec grosse pastille ─────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-100 via-slate-50 to-slate-100 px-6 py-24 md:px-10 md:py-40">
        {/* Halo doré subtil derrière la pastille */}
        <div
          aria-hidden
          className="absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/8 blur-3xl"
        />

        <div className="relative mx-auto max-w-4xl">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.28em] text-amber-700">
            La voix d&apos;AXI
          </p>

          {/* Grosse pastille centrale encadrée par deux fléchettes
              manuscrites « cliquez ici » qui invitent à l'action. */}
          <div className="mt-16 flex items-center justify-center gap-4 md:gap-10">
            {/* Fléchette gauche + libellé — cachée en mobile pour
                garder la pastille lisible */}
            <FlecheClicGauche className="hidden md:flex" />

            <BoutonPastilleAxi
              tailleRem={10}
              className="md:[&>button]:scale-[1.4] md:[&>span]:scale-[1.4]"
            />

            <FlecheClicDroite className="hidden md:flex" />
          </div>

          {/* Variante mobile : une seule flèche sous la pastille */}
          <p className="mt-4 flex items-center justify-center gap-2 text-xl text-amber-700 [font-family:var(--font-manuscrit),cursive] md:hidden">
            <span aria-hidden>↑</span> cliquez ici{" "}
            <span aria-hidden>↑</span>
          </p>

          {/* Pivot émotionnel : question d'invite sous la pastille */}
          <div className="mt-16 flex flex-col items-center gap-6 text-center md:mt-24">
            <p className="max-w-2xl text-balance text-2xl font-medium leading-snug text-amber-700 md:text-3xl lg:text-4xl">
              Et si vous me laissiez vous expliquer tout ça
              moi-même&nbsp;?
            </p>
            <p className="text-xs uppercase tracking-widest text-slate-500">
              Vocal ou écrit · Toutes langues · Zéro engagement
            </p>
          </div>
        </div>
      </section>

      {/* ─────────── FEATURES SIGNATURE ─────────── */}
      <section className="bg-slate-50 px-6 py-20 md:px-10 md:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 max-w-3xl md:mb-20">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-700">
              Signatures
            </p>
            <h2
              className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tight text-slate-900 md:text-6xl"
            >
              Ce qui n&apos;existe{" "}
              <span className="text-amber-400">
                nulle part ailleurs.
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-x-10 gap-y-14 md:grid-cols-2">
            {FEATURES_SIGNATURE.map((f) => (
              <article
                key={f.titre}
                className="group border-t border-slate-200 pt-8"
              >
                <f.Icon className="h-9 w-9 text-amber-400 transition-transform group-hover:scale-110" />
                <h3 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">
                  {f.titre}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-slate-600">
                  {f.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────── CTA FINAL ─────────── */}
      <section className="bg-slate-50 px-6 py-24 md:px-10 md:py-40">
        <div className="mx-auto max-w-3xl text-center">
          <h2
            className="text-4xl font-semibold leading-[1.05] tracking-tight text-slate-900 md:text-6xl"
          >
            Prêt à transformer{" "}
            <span className="text-amber-400">
              votre présence en ligne&nbsp;?
            </span>
          </h2>
          <p className="mx-auto mt-8 max-w-xl text-base leading-relaxed text-slate-700 md:text-lg">
            Choisissez votre formule, ajustez le volume de visiteurs
            de votre site et obtenez votre tarif en direct.
          </p>
          <div className="mt-12">
            <a
              href="/parametrage-et-tarifs"
              className="inline-flex items-center gap-3 rounded-full bg-amber-400 px-8 py-4 text-base font-semibold uppercase tracking-[0.14em] text-zinc-950 shadow-lg shadow-amber-400/20 transition-all hover:bg-amber-300 hover:shadow-amber-400/50 md:text-lg"
            >
              Paramétrer votre AxiSolver
              <span aria-hidden>→</span>
            </a>
          </div>
        </div>
      </section>

      {/* ─────────── FOOTER ─────────── */}
      <footer className="border-t border-slate-200 bg-slate-50 px-6 py-10">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 text-sm text-slate-600 md:flex-row">
          <div>
            Édité par{" "}
            <a
              href="https://ataraxis.group"
              className="font-medium text-amber-700 hover:text-amber-200"
            >
              Ataraxis Studio
            </a>
            {" — groupe Ataraxis"}
          </div>
          <div className="flex gap-6">
            <a
              href="https://axihub.live"
              className="hover:text-amber-700"
            >
              AxiHub
            </a>
            <a
              href="https://ataraxis.group/mentions-legales"
              className="hover:text-amber-700"
            >
              Mentions légales
            </a>
          </div>
        </div>
      </footer>

      {/* Widget AxiSolver — pastille flottante + modal centré au clic. */}
      <ChatWidget masquerBoutonFlottant />
    </main>
  );
}
