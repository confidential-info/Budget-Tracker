ALTER TABLE "budgets" ALTER COLUMN "MONTH" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "budgets" ALTER COLUMN "MONTH" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "budgets" ALTER COLUMN "YEAR" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "budgets" ALTER COLUMN "YEAR" SET NOT NULL;