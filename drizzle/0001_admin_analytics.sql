CREATE TABLE "analytics_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"ts" timestamp with time zone DEFAULT now() NOT NULL,
	"anon_id" uuid NOT NULL,
	"user_id" text,
	"session_id" text,
	"name" text NOT NULL,
	"path" text NOT NULL,
	"locale" text,
	"event_slug" text,
	"props" jsonb NOT NULL,
	"source" text NOT NULL,
	"medium" text,
	"campaign" text,
	"device" text NOT NULL,
	"country" text
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text,
	"who" text NOT NULL,
	"action" text NOT NULL,
	"entity" text NOT NULL,
	"entity_id" text NOT NULL,
	"before" jsonb,
	"after" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_events" (
	"slug" text PRIMARY KEY NOT NULL,
	"status" text NOT NULL,
	"date" text NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_faqs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sort" integer NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"data" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_polls" (
	"id" text PRIMARY KEY NOT NULL,
	"status" text NOT NULL,
	"celebration_id" uuid,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_posts" (
	"slug" text PRIMARY KEY NOT NULL,
	"status" text NOT NULL,
	"publish_at" timestamp with time zone NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "daily_stats" (
	"day" text NOT NULL,
	"name" text NOT NULL,
	"path" text NOT NULL,
	"locale" text NOT NULL,
	"device" text NOT NULL,
	"source" text NOT NULL,
	"count" integer NOT NULL,
	CONSTRAINT "daily_stats_day_name_path_locale_device_source_pk" PRIMARY KEY("day","name","path","locale","device","source")
);
--> statement-breakpoint
CREATE TABLE "identity_links" (
	"anon_id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"url" text NOT NULL,
	"name" text NOT NULL,
	"type" text NOT NULL,
	"bytes" integer NOT NULL,
	"uploaded_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "submissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_slug" text NOT NULL,
	"kind" text NOT NULL,
	"url" text NOT NULL,
	"note" text,
	"amount" integer,
	"status" text DEFAULT 'pending' NOT NULL,
	"user_id" text,
	"decided_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "visitor_profiles" (
	"key" text PRIMARY KEY NOT NULL,
	"first_seen" timestamp with time zone NOT NULL,
	"last_seen" timestamp with time zone NOT NULL,
	"visits" integer NOT NULL,
	"locale" text,
	"device" text,
	"help_mode" jsonb NOT NULL,
	"viewed_events" text[] NOT NULL,
	"donated_count" integer NOT NULL,
	"pledged_count" integer NOT NULL,
	"volunteered_count" integer NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "celebration_requests" ADD COLUMN "admin_note" text;--> statement-breakpoint
ALTER TABLE "celebration_requests" ADD COLUMN "event_slug" text;--> statement-breakpoint
ALTER TABLE "contact_messages" ADD COLUMN "handled" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "donations" ADD COLUMN "anon_id" uuid;--> statement-breakpoint
ALTER TABLE "item_pledges" ADD COLUMN "assigned_to" text;--> statement-breakpoint
ALTER TABLE "content_polls" ADD CONSTRAINT "content_polls_celebration_id_celebration_requests_id_fk" FOREIGN KEY ("celebration_id") REFERENCES "public"."celebration_requests"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_uploaded_by_user_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_decided_by_user_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ae_user_idx" ON "analytics_events" USING btree ("user_id","ts");--> statement-breakpoint
CREATE INDEX "ae_anon_idx" ON "analytics_events" USING btree ("anon_id","ts");--> statement-breakpoint
CREATE INDEX "ae_name_idx" ON "analytics_events" USING btree ("name","ts");--> statement-breakpoint
CREATE INDEX "audit_entity_idx" ON "audit_log" USING btree ("entity","entity_id");--> statement-breakpoint
CREATE INDEX "content_events_status_idx" ON "content_events" USING btree ("status","date");--> statement-breakpoint
CREATE INDEX "identity_user_idx" ON "identity_links" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "submissions_status_idx" ON "submissions" USING btree ("status");--> statement-breakpoint
ALTER TABLE "item_pledges" ADD CONSTRAINT "item_pledges_assigned_to_user_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;