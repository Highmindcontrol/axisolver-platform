"use client";

import {
  BarChart3,
  Home,
  LifeBuoy,
  MessageSquare,
  PlayCircle,
  X,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";

/**
 * <ModuleCommunicationDashboard> — reproduction fidèle du module de
 * communication Ataraxis dans le dashboard AxiSolver.
 *
 * Doctrine 6 déc 2026, François : l'utilisateur AxiSolver a déjà pris
 * l'habitude du pattern « hero + barre AXI sticky + panneau qui bascule
 * en dessous + overlay plein hero qui se déplie depuis la barre » sur
 * ataraxis.group. On le reproduit tel quel dans le dashboard pour que
 * l'ergonomie soit unifiée réseau Ataraxis.
 *
 * Structure :
 *   - Hero visuel (placeholder gradient en V1, image à poser plus tard)
 *   - Overlay plein hero qui se déplie DEPUIS la barre vers le haut
 *     lorsque l'utilisateur clique sur AXI m'aide, Testez AXI ou
 *     Rapport AXI (les 3 modes AXI).
 *   - Barre AXI sticky noire #070b1e avec 5 boutons :
 *       Accueil · Présentation détaillée · AXI m'aide · Testez AXI · Rapport AXI
 *   - En dessous : panneau du bouton actif (section #hashtag).
 *
 * Les panneaux sont passés en props ReactNode depuis la page serveur,
 * ce qui permet aux composants panneaux de faire leurs propres queries
 * DB (sites, config, consommation, etc.) sans que le module de
 * communication (client) ait à les connaître.
 */

type ClePanneau =
  | "accueil"
  | "presentation"
  | "axi-maide"
  | "testez-axi"
  | "rapport-axi";

const CLES_PANNEAUX: ClePanneau[] = [
  "accueil",
  "presentation",
  "axi-maide",
  "testez-axi",
  "rapport-axi",
];

/** Clés dont le clic ouvre l'overlay (les 3 modes AXI). */
const CLES_AVEC_OVERLAY: ClePanneau[] = [
  "axi-maide",
  "testez-axi",
  "rapport-axi",
];

type BoutonBarre = {
  cle: ClePanneau;
  label: string;
  Icone: LucideIcon;
  gradientActif: string;
  /** Si true, l'overlay s'ouvre au clic sur ce bouton (en plus de
   *  basculer le panneau en dessous). */
  ouvreOverlay: boolean;
};

const BOUTONS: BoutonBarre[] = [
  {
    cle: "accueil",
    label: "Accueil",
    Icone: Home,
    gradientActif: "from-slate-200 to-slate-100",
    ouvreOverlay: false,
  },
  {
    cle: "presentation",
    label: "Présentation détaillée",
    Icone: PlayCircle,
    gradientActif: "from-cyan-500 to-blue-600",
    ouvreOverlay: false,
  },
  {
    cle: "axi-maide",
    label: "AXI m'aide",
    Icone: LifeBuoy,
    gradientActif: "from-sky-500 to-indigo-600",
    ouvreOverlay: true,
  },
  {
    cle: "testez-axi",
    label: "Testez AXI",
    Icone: MessageSquare,
    gradientActif: "from-indigo-600 to-violet-600",
    ouvreOverlay: true,
  },
  {
    cle: "rapport-axi",
    label: "Rapport AXI",
    Icone: BarChart3,
    gradientActif: "from-emerald-500 to-teal-600",
    ouvreOverlay: true,
  },
];

function lireClePanneauDepuisHash(): ClePanneau | null {
  if (typeof window === "undefined") return null;
  const brut = window.location.hash.replace(/^#/, "").toLowerCase();
  if ((CLES_PANNEAUX as string[]).includes(brut)) {
    return brut as ClePanneau;
  }
  return null;
}

export function ModuleCommunicationDashboard({
  nomBienvenue,
  panneauAccueil,
  panneauPresentation,
  panneauAxiMaide,
  panneauTestezAxi,
  panneauRapportAxi,
  overlayTestezAxi,
}: {
  nomBienvenue: string | null;
  panneauAccueil: ReactNode;
  panneauPresentation: ReactNode;
  panneauAxiMaide: ReactNode;
  panneauTestezAxi: ReactNode;
  panneauRapportAxi: ReactNode;
  /** Contenu à afficher dans l'overlay plein hero quand le bouton
   *  « Testez AXI » est cliqué. Pour V1 = iframe du chat natif. */
  overlayTestezAxi: ReactNode;
}) {
  const [panneauActif, setPanneauActif] = useState<ClePanneau>("accueil");
  const [overlayOuvert, setOverlayOuvert] = useState(false);
  const [overlayType, setOverlayType] = useState<ClePanneau | null>(null);

  useEffect(() => {
    const appliquer = () => {
      const cle = lireClePanneauDepuisHash();
      if (!cle) return;
      setPanneauActif(cle);
      setOverlayOuvert(false);
      requestAnimationFrame(scrollerSousBarre);
    };
    appliquer();
    window.addEventListener("hashchange", appliquer);
    return () => window.removeEventListener("hashchange", appliquer);
  }, []);

  const contenu: Record<ClePanneau, ReactNode> = {
    accueil: panneauAccueil,
    presentation: panneauPresentation,
    "axi-maide": panneauAxiMaide,
    "testez-axi": panneauTestezAxi,
    "rapport-axi": panneauRapportAxi,
  };

  function basculer(cle: ClePanneau) {
    setPanneauActif(cle);
    const ouvre = CLES_AVEC_OVERLAY.includes(cle);
    if (ouvre) {
      setOverlayType(cle);
      setOverlayOuvert(true);
    } else {
      setOverlayOuvert(false);
      setOverlayType(null);
    }
    if (typeof window !== "undefined") {
      const nouveauHash = cle === "accueil" ? "" : `#${cle}`;
      const base = window.location.pathname + window.location.search;
      window.history.replaceState(null, "", base + nouveauHash);
      requestAnimationFrame(scrollerSousBarre);
    }
  }

  function fermerOverlay() {
    setOverlayOuvert(false);
  }

  return (
    <div className="relative">
      {/* HERO + OVERLAY plein hero. L'overlay est posé en absolute
          inset-0 dans le même wrapper que le hero, avec overflow-hidden
          + rounded-t-3xl pour la découpe propre. */}
      <div className="relative overflow-hidden rounded-t-3xl">
        <HeroDashboard nomBienvenue={nomBienvenue} />
        <OverlayDashboard
          ouvert={overlayOuvert}
          type={overlayType}
          contenuTestezAxi={overlayTestezAxi}
          onFermer={fermerOverlay}
        />
      </div>

      {/* BARRE AXI — sticky. Pas de max-width interne : le wrapper
          parent (page.tsx) impose déjà la largeur centrale. */}
      <div
        data-axi-bandeau="sticky"
        className="sticky top-0 z-30 overflow-hidden rounded-b-3xl bg-[#070b1e]"
      >
        <div className="flex flex-wrap items-center justify-center gap-2 px-4 py-5 md:gap-3 md:px-8 md:py-6">
          {BOUTONS.map((b) => (
            <BoutonBarreUI
              key={b.cle}
              bouton={b}
              actif={
                (overlayOuvert && overlayType === b.cle) ||
                (!overlayOuvert && panneauActif === b.cle)
              }
              onClick={() => basculer(b.cle)}
            />
          ))}
        </div>
      </div>

      {/* PANNEAU hashtag page actif, en dessous de la barre. Pas de
          padding horizontal : le wrapper parent le porte déjà. */}
      <div className="py-10">{contenu[panneauActif]}</div>
    </div>
  );
}

function scrollerSousBarre() {
  if (typeof window === "undefined") return;
  const bandeau = document.querySelector("[data-axi-bandeau=sticky]");
  if (!bandeau) return;
  const top = bandeau.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top, behavior: "smooth" });
}

function BoutonBarreUI({
  bouton,
  actif,
  onClick,
}: {
  bouton: BoutonBarre;
  actif: boolean;
  onClick: () => void;
}) {
  const texteSombre = bouton.cle === "accueil";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={actif}
      className={`group inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition md:px-4 md:py-2 md:text-sm ${
        actif
          ? `bg-gradient-to-r ${bouton.gradientActif} shadow-md ring-1 ring-white/20 ${
              texteSombre ? "!text-slate-900" : ""
            }`
          : "border border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10"
      }`}
    >
      <bouton.Icone className="h-4 w-4" strokeWidth={2} />
      <span className="hidden md:inline">{bouton.label}</span>
      <span className="md:hidden">
        {bouton.label.split(" ")[0]}
      </span>
    </button>
  );
}

function HeroDashboard({ nomBienvenue }: { nomBienvenue: string | null }) {
  /* Taille strictement identique au HeroSlider ataraxis.group :
     h-[560px] md:h-[640px]. Image AXI qui tient un vieux chatbot
     déchiré — fournie par François, posée dans /public/dashboard/. */
  return (
    <div className="relative h-[560px] w-full overflow-hidden md:h-[640px]">
      <Image
        src="/dashboard/hero-axi-triomphe.png"
        alt="AXI, votre assistant AxiSolver, face au vieux chatbot qu'il remplace"
        fill
        priority
        sizes="(max-width: 1600px) 100vw, 1600px"
        className="object-cover object-center"
      />

      {/* Overlay sombre bas → milieu pour contraster le texte sur
          l'image (zone sombre à gauche où se tient AXI). */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
      />

      <div className="relative z-10 flex h-full max-w-2xl flex-col justify-end px-6 pb-12 text-left md:px-14 md:pb-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/80">
          AxiSolver · Votre espace
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white drop-shadow md:text-4xl lg:text-5xl">
          Bonjour {nomBienvenue ?? "à vous"}.
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/90 md:text-base">
          Votre copilote IA pour conversations, surveillance de site,
          SEO, sécurité et campagnes publicitaires — tout piloté depuis
          un seul endroit.
        </p>
      </div>
    </div>
  );
}

function OverlayDashboard({
  ouvert,
  type,
  contenuTestezAxi,
  onFermer,
}: {
  ouvert: boolean;
  type: ClePanneau | null;
  contenuTestezAxi: ReactNode;
  onFermer: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Overlay d'action AXI"
      aria-hidden={!ouvert}
      className={`absolute inset-0 origin-bottom overflow-hidden transition-transform duration-700 ease-out ${
        ouvert
          ? "pointer-events-auto scale-y-100"
          : "pointer-events-none scale-y-0"
      }`}
    >
      {/* Fond gris-blanc dégradé, pattern Coryphea */}
      <div className="relative h-full w-full bg-gradient-to-br from-slate-400 via-slate-300 to-slate-200">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 80% 70% at 50% 40%, rgba(255,255,255,1) 0%, rgba(255,255,255,0.85) 25%, rgba(255,255,255,0.4) 55%, transparent 80%)",
          }}
        />

        <button
          type="button"
          onClick={onFermer}
          aria-label="Fermer"
          className="absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-400 hover:text-slate-900 md:right-6 md:top-6"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2.2} />
          Fermer
        </button>

        {/* Contenu selon type d'overlay. V1 : seul testez-axi est câblé. */}
        <div className="relative z-10 flex h-full w-full items-center justify-center p-6">
          {type === "testez-axi" ? (
            contenuTestezAxi
          ) : (
            <div className="max-w-md text-center">
              <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-md">
                <span className="text-3xl">🚧</span>
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                Bientôt disponible
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                Cette capacité d&apos;AXI est en cours de construction.
                En attendant, vous pouvez utiliser « Testez AXI » pour
                discuter avec votre assistant.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
