"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { estSuperAdmin } from "@/lib/axi-solver/super-admin";
import { PLANS_SIMULABLES } from "@/lib/axi-solver/plan-simulation";

const NOM_COOKIE = "axi_simul_plan";

/**
 * Pose (ou retire) le cookie `axi_simul_plan` qui simule un plan
 * pour les super-admins. Refuse silencieusement si l'utilisateur
 * n'est pas super-admin (défense en profondeur côté serveur).
 *
 * Valeur spéciale `"reset"` = retirer le cookie, revenir au plan réel.
 */
export async function appliquerSimulationPlanAction(
  formData: FormData,
): Promise<void> {
  const brut = String(formData.get("plan") ?? "").trim();

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !estSuperAdmin(user.id)) return;

  const jar = await cookies();
  if (brut === "reset" || !brut) {
    jar.delete(NOM_COOKIE);
  } else if ((PLANS_SIMULABLES as string[]).includes(brut)) {
    jar.set(NOM_COOKIE, brut, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 jours
    });
  }

  revalidatePath("/dashboard");
}
