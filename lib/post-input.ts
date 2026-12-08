import { z } from "zod";
import { isTiptapDoc } from "@/lib/post-content";

const MEDIA_OR_IMAGES = /^\/(media\/[0-9a-f-]{36}(\.webp)?|images\/[\w./-]+)$/i;

export const postInputSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(200),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only."),
  category: z.string().trim().min(2).max(40),
  authorName: z.string().trim().min(2).max(80),
  excerpt: z.string().trim().max(300).optional().or(z.literal("")),
  metaTitle: z.string().trim().max(70).optional().or(z.literal("")),
  metaDescription: z.string().trim().max(170).optional().or(z.literal("")),
  featuredImage: z
    .string()
    .trim()
    .max(200)
    .refine((v) => !v || MEDIA_OR_IMAGES.test(v), "Upload the image here rather than linking to another site.")
    .optional()
    .or(z.literal("")),
  status: z.enum(["draft", "published"]),
  publishedAt: z.string().optional().or(z.literal("")),
  content: z
    .string()
    .max(2_000_000, "This post is too long.")
    .transform((s, ctx) => {
      try {
        const v = JSON.parse(s);
        if (isTiptapDoc(v)) return v;
      } catch {}
      ctx.addIssue({ code: "custom", message: "The post body could not be read. Please try again." });
      return z.NEVER;
    }),
});

export type PostInput = z.infer<typeof postInputSchema>;
