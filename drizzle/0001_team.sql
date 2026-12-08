CREATE TABLE "team_member" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"role" text NOT NULL,
	"bio" text DEFAULT '' NOT NULL,
	"photo" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
-- Seed with the team as it was on launch; edit it from /admin/team afterwards.
INSERT INTO "team_member" ("name", "role", "bio", "photo", "sort_order") VALUES
  ('Davids Ogan', 'MD/CEO', 'Davids Ogan is an entrepreneur and leader with a passion for technology and innovation. With a background in Business Administration and creative writing (B.Sc. and Mini-MBA), he has founded several start-ups and has a track record of spotting market opportunities and building high-performing teams to deliver them.', '/images/team/davids-ogan.webp', 10),
  ('Olumide Ero-Phillips C.S', 'Project Director/Operations', 'An entrepreneur at heart and the driving force behind several successful enterprises spanning the public and private sectors of the Nigerian economy, known for disciplined pursuit of excellence.', '/images/team/olumide-ero-phillips.webp', 20),
  ('Tari Meli', 'Business Developer', 'A business development manager with over a decade of experience driving revenue growth and building strategic partnerships across industries, focused on new opportunities and long-term client relationships.', NULL, 30),
  ('Emmanuel Bassey Joe', 'Head, AI Development', 'Leads MODE''s AI team: research, development and delivery of AI-driven tools and automation across our products and client work, mentoring junior developers and setting how we use AI responsibly.', NULL, 40),
  ('Nwabueze Okemini Wisdom', 'Web Developer', 'A graduate of Electrical/Electronics Engineering Technology (distinction) with strong analytical and programming skills, and experience with generative AI tools and prompt engineering.', '/images/team/nwabueze-okemini.webp', 50),
  ('Obawharhe Nelson-Jnr Gbagbeke', 'Web Designer (Freelance)', 'A web designer and developer affiliated with MODE, and a Mass Communication graduate with a knack for technology.', NULL, 60);
