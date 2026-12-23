CREATE TABLE IF NOT EXISTS "budgets" (
	"ID" serial PRIMARY KEY NOT NULL,
	"NAME" varchar NOT NULL,
	"AMOUNT" numeric NOT NULL,
	"ICON" varchar,
	"MONTH" integer,
	"YEAR" integer,
	"CREATED_BY" varchar NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "expenses" (
	"ID" serial PRIMARY KEY NOT NULL,
	"NAME" varchar NOT NULL,
	"AMOUNT" numeric DEFAULT 0 NOT NULL,
	"BUDGET_ID" integer NOT NULL,
	"CREATED_AT" varchar NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "expenses" ADD CONSTRAINT "expenses_BUDGET_ID_budgets_ID_fk" FOREIGN KEY ("BUDGET_ID") REFERENCES "public"."budgets"("ID") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
