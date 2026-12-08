import "server-only";
import { asc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { teamMember } from "@/db/schema";

export const TEAM_TAG = "team-members";

export type PublicTeamMember = { id: string; name: string; role: string; bio: string; photo: string | null };

/** Published team members in display order. Cached until a team change in the admin area. */
export const getPublishedTeam = unstable_cache(
  async (): Promise<PublicTeamMember[]> =>
    db
      .select({ id: teamMember.id, name: teamMember.name, role: teamMember.role, bio: teamMember.bio, photo: teamMember.photo })
      .from(teamMember)
      .where(eq(teamMember.published, true))
      .orderBy(asc(teamMember.sortOrder), asc(teamMember.createdAt)),
  ["published-team"],
  { tags: [TEAM_TAG] },
);

const PHOTO = /^\/(media\/[0-9a-f-]{36}(\.webp)?|images\/[\w./-]+)$/i;

export const teamInputSchema = z.object({
  name: z.string().trim().min(2, "Enter a name.").max(120),
  role: z.string().trim().min(2, "Enter a role or job title.").max(120),
  bio: z.string().trim().max(1200, "Keep the bio under 1,200 characters."),
  photo: z
    .string()
    .trim()
    .max(200)
    .refine((v) => !v || PHOTO.test(v), "Upload the photo here rather than linking to another site."),
  published: z.boolean(),
});

export type TeamInput = z.infer<typeof teamInputSchema>;
