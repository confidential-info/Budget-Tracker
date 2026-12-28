CREATE TABLE IF NOT EXISTS "notifications" (
	"ID" serial PRIMARY KEY NOT NULL,
	"User_Id" integer NOT NULL,
	"Title" varchar(150) NOT NULL,
	"Message" varchar(500) NOT NULL,
	"Type" varchar(50) DEFAULT 'General' NOT NULL,
	"Metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"Is_Read" boolean DEFAULT false NOT NULL,
	"Read_At" timestamp with time zone,
	"Created_At" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "notifications" ADD CONSTRAINT "notifications_User_Id_users_ID_fk" FOREIGN KEY ("User_Id") REFERENCES "public"."users"("ID") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "notifications_user_read_idx" ON "notifications" USING btree ("User_Id","Is_Read");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "notification_user_created_at_idx" ON "notifications" USING btree ("User_Id","Created_At");