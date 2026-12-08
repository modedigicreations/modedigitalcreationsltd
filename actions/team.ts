"use server";

import { asc, eq, max } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/db";
import { teamMember } from "@/db/schema";
import { AuthError, requireStaff } from "@/lib/session";
import { TEAM_TAG, teamInputSchema } from "@/lib/team";

type Result<T = undefined> = { ok: true; data?: T; message?: string } | { ok: false; error: string; fieldErrors?: Record<string, string> };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function fail(e: unknown, fallback: string): { ok: false; error: string } {
  if (e instanceof AuthError) return { ok: false, error: e.message };
  console.error(fallback, e);
  return { ok: false, error: fallback };
}

function refresh() {
  updateTag(TEAM_TAG);
  revalidatePath("/team");
  revalidatePath("/admin/team");
}

/** Create (no id) or update a team member. Any staff member may edit the team. */
export async function saveTeamMemberAction(id: string | null, input: unknown): Promise<Result<{ id: string }>> {
  try {
    await requireStaff();
    if (id && !UUID.test(id)) return { ok: false, error: "Team member not found." };
    const parsed = teamInputSchema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
      return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
    }
    const d = parsed.data;
    const values = { name: d.name, role: d.role, bio: d.bio, photo: d.photo || null, published: d.published, updatedAt: new Date() };
    let savedId: string;
    if (id) {
      const [row] = await db.update(teamMember).set(values).where(eq(teamMember.id, id)).returning({ id: teamMember.id });
      if (!row) return { ok: false, error: "Team member not found." };
      savedId = row.id;
    } else {
      const [{ top }] = await db.select({ top: max(teamMember.sortOrder) }).from(teamMember);
      const [row] = await db
        .insert(teamMember)
        .values({ ...values, sortOrder: (top ?? 0) + 10 })
        .returning({ id: teamMember.id });
      savedId = row.id;
    }
    refresh();
    return { ok: true, data: { id: savedId }, message: "Saved." };
  } catch (e) {
    return fail(e, "Could not save the team member.");
  }
}

export async function deleteTeamMemberAction(id: string): Promise<Result> {
  try {
    await requireStaff("admin");
    if (!UUID.test(id)) return { ok: false, error: "Team member not found." };
    const [gone] = await db.delete(teamMember).where(eq(teamMember.id, id)).returning({ id: teamMember.id });
    if (!gone) return { ok: false, error: "Team member not found." };
    refresh();
    return { ok: true, message: "Removed from the team page." };
  } catch (e) {
    return fail(e, "Could not remove the team member.");
  }
}

/** Swap a member with its neighbour, then renumber so the order stays clean. */
export async function moveTeamMemberAction(id: string, direction: "up" | "down"): Promise<Result> {
  try {
    await requireStaff();
    if (!UUID.test(id) || !["up", "down"].includes(direction)) return { ok: false, error: "Invalid request." };
    await db.transaction(async (tx) => {
      const rows = await tx.select({ id: teamMember.id }).from(teamMember).orderBy(asc(teamMember.sortOrder), asc(teamMember.createdAt));
      const i = rows.findIndex((r) => r.id === id);
      const j = direction === "up" ? i - 1 : i + 1;
      if (i < 0 || j < 0 || j >= rows.length) return;
      [rows[i], rows[j]] = [rows[j], rows[i]];
      for (const [k, r] of rows.entries()) await tx.update(teamMember).set({ sortOrder: (k + 1) * 10 }).where(eq(teamMember.id, r.id));
    });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e, "Could not reorder the team.");
  }
}
