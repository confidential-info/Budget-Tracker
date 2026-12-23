CREATE TABLE IF NOT EXISTS "users" (
	"ID" serial PRIMARY KEY NOT NULL,
	"Clerk-User_Id" varchar(255) NOT NULL,
	"Email" varchar(320) NOT NULL,
	"Full_Name" varchar(255),
	"Created_At" timestamp with time zone DEFAULT now() NOT NULL,
	"Updated_At" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_Clerk-User_Id_unique" UNIQUE("Clerk-User_Id")
);
--> statement-breakpoint
ALTER TABLE "budgets" ADD COLUMN "User_Id" integer;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "user_email_idx" ON "users" USING btree ("Email");--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "budgets" ADD CONSTRAINT "budgets_User_Id_users_ID_fk" FOREIGN KEY ("User_Id") REFERENCES "public"."users"("ID") ON DELETE restrict ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "budgets_user_id_idx" ON "budgets" USING btree ("User_Id");