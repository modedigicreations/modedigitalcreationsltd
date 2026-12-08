import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type Staff = { id: string; name: string; email: string; role: "admin" | "editor" };

function toStaff(u: { id: string; name: string; email: string; role?: unknown }): Staff {
  return { id: u.id, name: u.name, email: u.email, role: u.role === "admin" ? "admin" : "editor" };
}

export async function getStaff(): Promise<Staff | null> {
  const s = await auth.api.getSession({ headers: await headers() });
  return s?.user ? toStaff(s.user as typeof s.user & { role?: string }) : null;
}

/** For pages: send signed-out visitors to the login screen. */
export async function requireStaffPage(): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  return staff;
}

export class AuthError extends Error {}

/** For server actions: throw if not signed in (or not an admin when required). */
export async function requireStaff(role?: "admin"): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) throw new AuthError("Please sign in again.");
  if (role === "admin" && staff.role !== "admin") throw new AuthError("Only an admin can do that.");
  return staff;
}
