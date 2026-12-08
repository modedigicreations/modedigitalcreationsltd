"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function AdminNav({ name, role, newMessages }: { name: string; role: "admin" | "editor"; newMessages: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const links = [
    { href: "/admin", label: "Posts", match: (p: string) => p === "/admin" || p.startsWith("/admin/posts") },
    { href: "/admin/messages", label: newMessages ? `Messages (${newMessages})` : "Messages", match: (p: string) => p.startsWith("/admin/messages") },
    { href: "/admin/team", label: "Team", match: (p: string) => p.startsWith("/admin/team") },
    { href: "/admin/subscribers", label: "Subscribers", match: (p: string) => p.startsWith("/admin/subscribers") },
    ...(role === "admin" ? [{ href: "/admin/staff", label: "Staff", match: (p: string) => p.startsWith("/admin/staff") }] : []),
    { href: "/admin/account", label: "My account", match: (p: string) => p.startsWith("/admin/account") },
  ];
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <Link href="/admin" aria-label="Admin home">
            <Image src="/images/icon.png" alt="" width={36} height={36} />
          </Link>
          <span className="text-sm text-muted">
            Signed in as <span className="font-semibold text-ink">{name}</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/" className="rounded-full px-3 py-2 text-sm text-muted hover:text-ink" target="_blank">
            View site ↗
          </Link>
          <button
            type="button"
            className="rounded-full border border-line px-3 py-2 text-sm hover:border-brand-500"
            onClick={async () => {
              await authClient.signOut();
              router.replace("/admin/login");
              router.refresh();
            }}
          >
            Sign out
          </button>
        </div>
      </div>
      <nav aria-label="Admin" className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4">
        {links.map((l) => {
          const active = l.match(pathname);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium ${active ? "border-crown-600 text-ink" : "border-transparent text-muted hover:text-ink"}`}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
