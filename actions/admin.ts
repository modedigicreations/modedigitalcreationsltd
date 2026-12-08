"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { account, contactMessage, session, subscriber, user } from "@/db/schema";
import { auth } from "@/lib/auth";
import { AuthError, requireStaff } from "@/lib/session";

type Result = { ok: true; message?: string } | { ok: false; error: string };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function fail(e: unknown, fallback: string): Result {
  if (e instanceof AuthError) return { ok: false, error: e.message };
  console.error(fallback, e);
  return { ok: false, error: fallback };
}

export async function setMessageStatusAction(id: string, status: "new" | "read" | "archived"): Promise<Result> {
  try {
    await requireStaff();
    if (!UUID.test(id) || !["new", "read", "archived"].includes(status)) return { ok: false, error: "Invalid request." };
    await db.update(contactMessage).set({ status }).where(eq(contactMessage.id, id));
    revalidatePath("/admin/messages");
    return { ok: true };
  } catch (e) {
    return fail(e, "Could not update the message.");
  }
}

export async function deleteMessageAction(id: string): Promise<Result> {
  try {
    await requireStaff("admin");
    if (!UUID.test(id)) return { ok: false, error: "Invalid request." };
    await db.delete(contactMessage).where(eq(contactMessage.id, id));
    revalidatePath("/admin/messages");
    return { ok: true, message: "Message deleted." };
  } catch (e) {
    return fail(e, "Could not delete the message.");
  }
}

export async function removeSubscriberAction(id: string): Promise<Result> {
  try {
    await requireStaff("admin");
    if (!UUID.test(id)) return { ok: false, error: "Invalid request." };
    await db.delete(subscriber).where(eq(subscriber.id, id));
    revalidatePath("/admin/subscribers");
    return { ok: true, message: "Subscriber removed." };
  } catch (e) {
    return fail(e, "Could not remove the subscriber.");
  }
}

const newStaffSchema = z.object({
  name: z.string().trim().min(2, "Enter a name.").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email.").max(200),
  role: z.enum(["admin", "editor"]),
  password: z.string().min(10, "Temporary password must be at least 10 characters.").max(128),
});

export async function createStaffAction(input: { name: string; email: string; role: string; password: string }): Promise<Result> {
  try {
    await requireStaff("admin");
    const parsed = newStaffSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
    const d = parsed.data;
    const exists = await db.query.user.findFirst({ where: eq(user.email, d.email) });
    if (exists) return { ok: false, error: "There is already an account with that email." };
    const ctx = await auth.$context;
    const created = await ctx.internalAdapter.createUser({ email: d.email, name: d.name, emailVerified: true, role: d.role }, { method: "admin" });
    await ctx.internalAdapter.linkAccount({ userId: created.id, providerId: "credential", accountId: created.id, password: await ctx.password.hash(d.password) });
    revalidatePath("/admin/staff");
    return { ok: true, message: `${d.name} can now sign in. Share the temporary password privately and ask them to change it.` };
  } catch (e) {
    return fail(e, "Could not create the account.");
  }
}

export async function removeStaffAction(id: string): Promise<Result> {
  try {
    const me = await requireStaff("admin");
    if (id === me.id) return { ok: false, error: "You can't remove your own account." };
    const target = await db.query.user.findFirst({ where: eq(user.id, id) });
    if (!target) return { ok: false, error: "Account not found." };
    const kept = await db.transaction(async (tx) => {
      if (target.role === "admin") {
        // Lock the admin rows so two admins removing each other at once can't leave none.
        const admins = await tx.select({ id: user.id }).from(user).where(eq(user.role, "admin")).for("update");
        if (admins.filter((a) => a.id !== id).length < 1) return false;
      }
      await tx.delete(session).where(eq(session.userId, id));
      await tx.delete(account).where(eq(account.userId, id));
      await tx.delete(user).where(eq(user.id, id));
      return true;
    });
    if (!kept) return { ok: false, error: "Keep at least one admin." };
    revalidatePath("/admin/staff");
    return { ok: true, message: "Account removed." };
  } catch (e) {
    return fail(e, "Could not remove the account.");
  }
}

export async function changePasswordAction(input: { currentPassword: string; newPassword: string }): Promise<Result> {
  try {
    await requireStaff();
    if (typeof input.newPassword !== "string" || input.newPassword.length < 10) return { ok: false, error: "New password must be at least 10 characters." };
    await auth.api.changePassword({
      headers: await headers(),
      body: { currentPassword: String(input.currentPassword ?? ""), newPassword: input.newPassword, revokeOtherSessions: true },
    });
    return { ok: true, message: "Password changed. Other devices have been signed out." };
  } catch (e) {
    if (e instanceof AuthError) return { ok: false, error: e.message };
    return { ok: false, error: "Current password is incorrect." };
  }
}
