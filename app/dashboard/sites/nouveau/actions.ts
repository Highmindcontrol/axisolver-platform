"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import {
  sites,
  siteConfigs,
  siteOptionsAccueil,
  workspaces,
  workspaceMembers,
} from "@/lib/db/schema";
import { getSecteur } from "@/lib/axi-solver/catalogue-secteurs";
import { archetypeParDefautPourSecteur } from "@/lib/axi-solver/archetypes-layout";

/**
 * Server action de création d'un nouveau site AxiSolver.
 *
 * Crée en une transaction logique :
 *   · la ligne sites (owner_user_id = user authentifié)
 *   · la ligne site_configs par défaut (secteur, ton suggéré)
 *   · les options d'accueil templatées pour le secteur choisi
 *
 * Redirect vers /dashboard/sites/{slug} après succès.
 */

export type EtatCreationSite = {
  erreur: string | null;
};

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{2,48}[a-z0-9]$/;
const DOMAINE_REGEX = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;

function slugDepuisDomaine(domaine: string): string {
  return domaine
    .toLowerCase()
    .replace(/^www\./, "")
    .replace(/\.[a-z]{2,}$/i, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;
const PICTO_REGEX = /^[a-z0-9-]{1,32}$/;

export async function creerSiteAction(
  _prev: EtatCreationSite,
  formData: FormData,
): Promise<EtatCreationSite> {
  const nomSite = String(formData.get("nomSite") ?? "").trim();
  const domainePrincipal = String(formData.get("domainePrincipal") ?? "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");
  const slugDemande = String(formData.get("slug") ?? "").trim().toLowerCase();
  const secteurSlug = String(formData.get("secteur") ?? "").trim();
  const couleurBrute = String(formData.get("couleur") ?? "").trim();
  const pictoBrut = String(formData.get("picto") ?? "").trim();

  const couleur = HEX_REGEX.test(couleurBrute) ? couleurBrute : "#4f46e5";
  const picto = PICTO_REGEX.test(pictoBrut) ? pictoBrut : "globe";

  if (!nomSite || nomSite.length < 2) {
    return { erreur: "Nom du site requis (2 caractères minimum)." };
  }
  if (!domainePrincipal || !DOMAINE_REGEX.test(domainePrincipal)) {
    return {
      erreur:
        "Domaine principal invalide (ex. monsite.com, sans http:// ni chemin).",
    };
  }
  const slug = slugDemande || slugDepuisDomaine(domainePrincipal);
  if (!SLUG_REGEX.test(slug)) {
    return {
      erreur:
        "Slug invalide (lettres minuscules, chiffres, tirets, 4-50 caractères).",
    };
  }

  const secteur = getSecteur(secteurSlug);
  if (!secteur) {
    return { erreur: "Secteur invalide. Choisissez-en un dans la liste." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { erreur: "Vous devez être connecté." };

  // Création en séquence (Drizzle ne wrap pas naturellement en transaction
  // avec le pool postgres-js, mais chaque insert est idempotent via ON CONFLICT)
  try {
    /* Récupère (ou crée) le workspace personnel du user — requis
       depuis la migration 0016 qui a introduit la colonne
       `sites.workspace_id` NOT NULL (via RLS). Un user =
       1 workspace personnel par défaut, créé à la volée s'il
       n'existe pas encore. Doctrine 5 déc 2026, François : premier
       vrai client Ataraxis = premier à rencontrer ce manque. */
    const workspaceId = await obtenirOuCreerWorkspacePersonnel({
      userId: user.id,
      emailUser: user.email ?? null,
    });

    const [siteCree] = await db
      .insert(sites)
      .values({
        slug,
        ownerUserId: user.id,
        workspaceId,
        // nom_entreprise reste pour compat historique : on y copie le
        // nom du site tant qu'on ne branche pas la raison sociale
        // depuis Votre compte > Entreprise & facturation.
        nomEntreprise: nomSite,
        nomSite,
        domainePrincipal,
        domainesAutorises: [domainePrincipal, `www.${domainePrincipal}`],
        plan: "beta",
        actif: true,
      })
      .returning();

    await db.insert(siteConfigs).values({
      siteId: siteCree.id,
      nomAssistant: "AXI",
      secteur: secteur.slug,
      ton: secteur.ton,
      modePrompt: "au_service_du_site_hote",
      languesActives: ["fr"],
      langueDefaut: "fr",
      voixMode: "texte_seul",
      branding: {
        couleurPrincipale: couleur,
        couleurSecondaire: "#8b5cf6",
        logoUrl: null,
        position: "bas-droite",
        afficherPropulsePar: true,
        picto,
        archetypeLayout: archetypeParDefautPourSecteur(secteur.slug),
      },
    });

    // Insert les options d'accueil templatées
    const optionsRows = secteur.optionsAccueil.map((libelle, i) => ({
      siteId: siteCree.id,
      ordre: i,
      libelle,
      actif: true,
    }));
    if (optionsRows.length > 0) {
      await db.insert(siteOptionsAccueil).values(optionsRows);
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);

    /* Drizzle v0.45 enveloppe l'erreur Postgres dans un
       `DrizzleQueryError` qui expose `.cause` (= l'erreur originale
       de postgres-js avec `.code`, `.constraint_name`, `.detail`,
       `.column_name`, `.table_name`, etc.). Le top-level message
       n'inclut PAS le nom de la contrainte — il faut taper dans
       `.cause` pour matcher proprement. */
    const cause = (
      e && typeof e === "object" && "cause" in e
        ? (e as { cause: unknown }).cause
        : null
    ) as {
      code?: string;
      constraint_name?: string;
      column_name?: string;
      table_name?: string;
      detail?: string;
      hint?: string;
      message?: string;
    } | null;

    console.error("[creer-site] Erreur SQL", {
      message: msg,
      code: cause?.code,
      constraint: cause?.constraint_name,
      column: cause?.column_name,
      table: cause?.table_name,
      detail: cause?.detail,
      hint: cause?.hint,
    });

    /* Message user-friendly par type de contrainte violée. */
    if (cause?.constraint_name === "sites_slug_unique") {
      return {
        erreur: `Le slug « ${slug} » est déjà utilisé sur AxiSolver. Choisissez-en un autre (ex: « ${slug}-group » ou « ${slug}-vitrine »).`,
      };
    }
    if (cause?.constraint_name === "sites_domaine_principal_unique") {
      return {
        erreur: `Le domaine « ${domainePrincipal} » est déjà inscrit sur AxiSolver.`,
      };
    }
    if (cause?.code === "23502") {
      return {
        erreur: `Colonne obligatoire manquante : ${cause.column_name ?? "(inconnue)"}. Signalez ce message au support.`,
      };
    }
    if (cause?.code === "23503") {
      return {
        erreur: `Référence invalide (${cause.constraint_name ?? "FK"}). Votre compte n'est peut-être pas complètement initialisé — déconnectez-vous puis reconnectez-vous.`,
      };
    }
    /* Fallback générique — plus de dump bruit à l'écran, le détail
       est dans les logs serveur Vercel. */
    const ref = cause?.code ?? "inconnue";
    return {
      erreur: `Création impossible. Référence technique : ${ref}. Réessayez dans un instant ou contactez le support.`,
    };
  }

  redirect(`/dashboard/sites/${slug}`);
}

/**
 * Retourne l'ID du workspace personnel du user. Le crée si inexistant.
 *
 * Doctrine « workspace personnel par défaut » (5 déc 2026) : chaque
 * user a 1 workspace créé automatiquement à sa première action qui
 * en nécessite un (création d'un site). Pas d'écran d'onboarding
 * dédié tant qu'on n'a pas de besoin multi-admin par user.
 */
async function obtenirOuCreerWorkspacePersonnel({
  userId,
  emailUser,
}: {
  userId: string;
  emailUser: string | null;
}): Promise<string> {
  // 1. Priorité : workspace déjà créé par ce user
  const existants = await db
    .select({ id: workspaces.id })
    .from(workspaces)
    .where(eq(workspaces.creeParUserId, userId))
    .limit(1);
  if (existants.length > 0) return existants[0].id;

  // 2. Fallback : workspace où le user est membre (invité par un autre)
  const commeMembr = await db
    .select({ workspaceId: workspaceMembers.workspaceId })
    .from(workspaceMembers)
    .where(eq(workspaceMembers.userId, userId))
    .limit(1);
  if (commeMembr.length > 0) return commeMembr[0].workspaceId;

  // 3. Rien trouvé : création d'un workspace personnel + membership
  const nomWorkspace = emailUser
    ? `${emailUser.split("@")[0]} — compte personnel`
    : "Compte personnel";
  const [nouveau] = await db
    .insert(workspaces)
    .values({ nom: nomWorkspace, creeParUserId: userId })
    .returning({ id: workspaces.id });
  await db
    .insert(workspaceMembers)
    .values({ workspaceId: nouveau.id, userId, role: "admin" })
    .onConflictDoNothing();
  return nouveau.id;
}
