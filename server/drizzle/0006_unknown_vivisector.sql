ALTER TABLE "users" ADD COLUMN "Metadata" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN IF EXISTS "Phone";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN IF EXISTS "Bio";