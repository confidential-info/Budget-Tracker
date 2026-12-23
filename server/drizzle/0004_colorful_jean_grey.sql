ALTER TABLE "expenses" DROP CONSTRAINT "expenses_BUDGET_ID_budgets_ID_fk";
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "expenses" ADD CONSTRAINT "expenses_BUDGET_ID_budgets_ID_fk" FOREIGN KEY ("BUDGET_ID") REFERENCES "public"."budgets"("ID") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "expenses_budget_id_idx" ON "expenses" USING btree ("BUDGET_ID");