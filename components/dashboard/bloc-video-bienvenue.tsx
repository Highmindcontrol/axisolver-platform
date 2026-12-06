import { PlayCircle } from "lucide-react";

/**
 * Bloc vidéo d'explication affiché sur l'accueil du dashboard.
 *
 * Doctrine 6 déc 2026, François : une vidéo d'explication en haut
 * du dashboard aide les nouveaux utilisateurs à comprendre ce qu'ils
 * peuvent faire avec AxiSolver avant de se jeter dans la config.
 *
 * V1 : placeholder visuel (`<video>` HTML avec poster). La vidéo
 * elle-même sera produite plus tard par François (narration AXI
 * Kokoro + captures d'écran + animation). L'URL se branche sur
 * la variable d'env `NEXT_PUBLIC_URL_VIDEO_ACCUEIL` quand prête.
 */
export function BlocVideoBienvenue() {
  const urlVideo = process.env.NEXT_PUBLIC_URL_VIDEO_ACCUEIL;

  return (
    <section>
      <header className="mb-4">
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
            Votre navigateur ne prend pas en charge la lecture vidéo.
          </video>
        ) : (
          <div className="relative flex aspect-video w-full flex-col items-center justify-center text-center">
            {/* Halos décoratifs */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
            >
              <div className="absolute -top-20 left-1/4 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
              <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
            </div>

            <span
              className="relative inline-flex h-20 w-20 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur"
              aria-hidden
            >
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
    </section>
  );
}
