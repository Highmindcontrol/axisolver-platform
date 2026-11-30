import Link from "next/link";

/**
 * <BandeauAxiSolver> — barre noire sous le hero de la home, dans
 * la bulle arrondie partagée.
 *
 * Doctrine 28 nov 2026, François : pattern commun à tout
 * l'écosystème Ataraxis (DeepFounding `BandeauDeepFounding`, QDD
 * `module-communication`, Coryphea `bandeau-chat-axi`, Ataraxis
 * Group `BandeauAtaraxis`). Fond `bg-slate-950/95` + border-y
 * blancs translucides, baseline à gauche, trois boutons d'entrée
 * à droite vers les pages clés de la vitrine AxiSolver.
 */
export function BandeauAxiSolver() {
  return (
    <div className="border-y border-white/10 bg-slate-950/95">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-6 py-5 md:gap-5 md:px-10 md:py-6">
        <p className="font-display text-lg font-semibold tracking-tight text-white md:text-xl">
          Le{" "}
          <span className="text-amber-400">
            remplaçant des chatbots
          </span>
          , pour toute entreprise avec un site web.
        </p>
        <div className="flex flex-wrap items-center gap-2 md:gap-3">
          <Link
            href="/presentation-detaillee"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition hover:border-white/40 hover:bg-white/10 md:px-4 md:py-2 md:text-sm"
          >
            Présentation
          </Link>
          <Link
            href="/cas-usage"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition hover:border-white/40 hover:bg-white/10 md:px-4 md:py-2 md:text-sm"
          >
            Cas d&apos;usage
          </Link>
          <Link
            href="/tarifs"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 px-3 py-1.5 text-xs font-semibold text-white shadow-md ring-1 ring-white/20 transition hover:brightness-110 md:px-4 md:py-2 md:text-sm"
          >
            Tarifs
          </Link>
        </div>
      </div>
    </div>
  );
}
