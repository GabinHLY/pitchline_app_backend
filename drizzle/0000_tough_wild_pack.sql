CREATE TYPE "public"."event_category" AS ENUM('OFFENSE', 'DEFENSE', 'TRANSITION');--> statement-breakpoint
CREATE TYPE "public"."team_side" AS ENUM('US', 'OPPONENT');--> statement-breakpoint
CREATE TYPE "public"."home_away" AS ENUM('HOME', 'AWAY');--> statement-breakpoint
CREATE TYPE "public"."match_status" AS ENUM('BROUILLON', 'EN_ANALYSE', 'ANALYSE_TERMINEE');--> statement-breakpoint
CREATE TYPE "public"."video_status" AS ENUM('NONE', 'UPLOADED', 'PROCESSING', 'READY');--> statement-breakpoint
CREATE TABLE "event_types" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" varchar(50) NOT NULL,
	"label" varchar(100) NOT NULL,
	"category" "event_category",
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "event_types_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" uuid PRIMARY KEY NOT NULL,
	"match_id" uuid NOT NULL,
	"event_type_id" integer NOT NULL,
	"pitch_zone_id" integer NOT NULL,
	"player_id" uuid,
	"timestamp_sec" integer NOT NULL,
	"team_side" "team_side" NOT NULL,
	"comment" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY NOT NULL,
	"email" varchar(255) NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"full_name" varchar(255) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "teams" (
	"id" uuid PRIMARY KEY NOT NULL,
	"coach_id" uuid NOT NULL,
	"name" varchar(255) NOT NULL,
	"category" varchar(100),
	"club_name" varchar(255),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "players" (
	"id" uuid PRIMARY KEY NOT NULL,
	"team_id" uuid NOT NULL,
	"first_name" varchar(100) NOT NULL,
	"last_name" varchar(100) NOT NULL,
	"shirt_number" integer,
	"position" varchar(50),
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "matches" (
	"id" uuid PRIMARY KEY NOT NULL,
	"team_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"kickoff_at" timestamp,
	"opponent_name" varchar(255),
	"competition" varchar(255),
	"home_away" "home_away",
	"status" "match_status" DEFAULT 'BROUILLON' NOT NULL,
	"video_path" varchar(500),
	"video_status" "video_status" DEFAULT 'UPLOADED' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pitch_zones" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" varchar(50) NOT NULL,
	"label" varchar(100) NOT NULL,
	"x_index" smallint NOT NULL,
	"y_index" smallint NOT NULL,
	CONSTRAINT "pitch_zones_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "shared_reports" (
	"id" uuid PRIMARY KEY NOT NULL,
	"match_id" uuid NOT NULL,
	"public_token" varchar(100) NOT NULL,
	"expires_at" timestamp,
	"is_revoked" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_event_type_id_event_types_id_fk" FOREIGN KEY ("event_type_id") REFERENCES "public"."event_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_pitch_zone_id_pitch_zones_id_fk" FOREIGN KEY ("pitch_zone_id") REFERENCES "public"."pitch_zones"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teams" ADD CONSTRAINT "teams_coach_id_users_id_fk" FOREIGN KEY ("coach_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "players" ADD CONSTRAINT "players_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shared_reports" ADD CONSTRAINT "shared_reports_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_events_match" ON "events" USING btree ("match_id");--> statement-breakpoint
CREATE INDEX "idx_events_player" ON "events" USING btree ("player_id");--> statement-breakpoint
CREATE INDEX "idx_events_match_time" ON "events" USING btree ("match_id","timestamp_sec");--> statement-breakpoint
CREATE INDEX "idx_teams_coach" ON "teams" USING btree ("coach_id");--> statement-breakpoint
CREATE INDEX "idx_players_team" ON "players" USING btree ("team_id");--> statement-breakpoint
CREATE INDEX "idx_matches_team_date" ON "matches" USING btree ("team_id","kickoff_at");--> statement-breakpoint
CREATE INDEX "idx_reports_match" ON "shared_reports" USING btree ("match_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uniq_shared_reports_token" ON "shared_reports" USING btree ("public_token");