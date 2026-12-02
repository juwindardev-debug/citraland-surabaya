"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { toggleClusterFavorite, toggleHouseTypeFavorite } from "@/lib/services/favorites";
import type { ActionResult } from "./types";

export async function toggleClusterFavoriteAction(clusterId: string): Promise<ActionResult> {
  const session = await requireUser();
  const on = await toggleClusterFavorite(session.user.id, clusterId);
  revalidatePath("/account/favorites");
  return { success: on ? "Ditambahkan ke favorit." : "Dihapus dari favorit." };
}

export async function toggleHouseTypeFavoriteAction(houseTypeId: string): Promise<ActionResult> {
  const session = await requireUser();
  const on = await toggleHouseTypeFavorite(session.user.id, houseTypeId);
  revalidatePath("/account/favorites");
  return { success: on ? "Ditambahkan ke favorit." : "Dihapus dari favorit." };
}
