import { BarChart3, Clock, LifeBuoy, MessageSquare, Sparkles } from "lucide-react";

/**
 * Bloc « AXI à vos côtés » — les 3 capacités d'AXI dans le dashboard.
 *
 * Doctrine 6 déc 2026, François : AXI a trois rôles distincts dans
 * l'admin, correspondant à 3 phases du cycle de vie client.
 *
 *   1. AXI m'aide         → onboarding assistant (jour 1-30)
 *   2. Testez AXI         → banc d'essai conversationnel (jour 15+)
 *   3. Rapport AXI        → briefing analytique (mois 2+)
 *
 * V1 : seul le mode « Testez AXI » est actif — accessible depuis la
 * barre « Converser avec AXI » déjà présente en haut du dashboard
 * (ToggleConversation). Les 2 autres modes sont affichés en
 * « Prochainement » pour poser la promesse et préparer l'utilisateur.
 */

type ModeAxi = {
  id: "aidez-moi" | "tester" | "rapport";
  icone: typeof LifeBuoy;
  gradient: string;
  titre: string;
  tagline: string;
  phrase: string;
  cta: string;
  actif: boolean;
};

const MODES: ModeAxi[] = [
  {
    id: "aidez-moi",
    icone: LifeBuoy,
    gradient: "from-sky-500 to-indigo-600",
    titre: "AXI m'aide",
    tagline: "Assistant d'installation",
    phrase:
      "AXI répond à vos questions sur la configuration, les choix techniques et vous guide pas à pas à travers les 6 étapes de mise en route.",
    cta: "Prochainement",
    actif: false,
  },
  {
    id: "tester",
    icone: MessageSquare,
    gradient: "from-indigo-600 to-violet-600",
    titre: "Testez AXI",
    tagline: "Banc d'essai conversationnel",
    phrase:
      "Discutez directement avec AXI pour vérifier ce qu'il a retenu de votre entreprise. Ajustez votre base de connaissances jusqu'à ce que ses réponses soient parfaites avant la mise en ligne.",
    cta: "Ouvrir le banc d'essai",
    actif: true,
  },
  {
    id: "rapport",
    icone: BarChart3,
    gradient: "from-emerald-500 to-teal-600",
    titre: "Rapport AXI",
    tagline: "Briefing analytique",
    phrase:
      "AXI vous présente l'état de votre site chaque mois : analytics visiteurs, performance SEO, incidents sécurité, pistes de campagnes publicitaires.",
    cta: "Prochainement",
    actif: false,
  },
];

export function BlocAxiTroisModes() {
  return (
    <section>
      <header className="mb-4">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          AXI à vos côtés
        </h2>
        <p className="text-xs text-slate-500">
          Trois rôles d&apos;AXI dans votre dashboard, pour chaque étape
          de votre vie avec AxiSolver.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {MODES.map((m) => (
          <CarteMode key={m.id} mode={m} />
        ))}
      </div>
    </section>
  );
}

function CarteMode({ mode }: { mode: ModeAxi }) {
  const Icone = mode.icone;
  return (
    <article
      className={`relative flex flex-col gap-4 rounded-2xl border p-5 shadow-sm transition-all ${
        mode.actif
          ? "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
          : "border-slate-200 bg-slate-50/60 opacity-80"
      }`}
    >
      {!mode.actif && (
        <span className="absolute -top-2 right-4 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
          <Clock className="h-3 w-3" strokeWidth={2.4} />
          Prochainement
        </span>
      )}

      <div className="flex items-center gap-3">
        <span
          className={`inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow ${mode.gradient}`}
          aria-hidden
        >
          <Icone className="h-5 w-5" strokeWidth={2.2} />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900">
            {mode.titre}
          </h3>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            {mode.tagline}
          </p>
        </div>
      </div>

      <p className="flex-1 text-xs leading-relaxed text-slate-600">
        {mode.phrase}
      </p>

      {mode.actif ? (
        <button
          type="button"
          /* Scroll jusqu'à la barre Converser avec AXI en haut puis la
             déclenche via un petit hint visuel. Approche la plus simple
             sans dupliquer le composant ToggleConversation. */
          data-ouvre-axi
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
        >
          <Sparkles className="h-3.5 w-3.5" strokeWidth={2.4} />
          {mode.cta}
        </button>
      ) : (
        <button
          type="button"
          disabled
          className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-500"
        >
          <Clock className="h-3.5 w-3.5" strokeWidth={2.2} />
          {mode.cta}
        </button>
      )}
    </article>
  );
}
