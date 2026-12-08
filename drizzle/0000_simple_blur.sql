CREATE TABLE "adhkar" (
	"id" text PRIMARY KEY NOT NULL,
	"category" text NOT NULL,
	"title_ar" text NOT NULL,
	"text_ar" text NOT NULL,
	"reference_ar" text NOT NULL,
	"benefit_ar" text NOT NULL,
	"repeat_count" integer DEFAULT 1 NOT NULL,
	"featured_daily" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ayahs" (
	"id" serial PRIMARY KEY NOT NULL,
	"global_number" integer NOT NULL,
	"surah_number" integer NOT NULL,
	"ayah_number" integer NOT NULL,
	"text_uthmani" text NOT NULL,
	"text_plain" text NOT NULL,
	"juz" integer NOT NULL,
	"page" integer NOT NULL,
	"hizb_quarter" integer DEFAULT 1 NOT NULL,
	"tafsir_muyassar" text NOT NULL,
	"tafsir_saadi" text,
	"tafsir_jalalayn" text,
	CONSTRAINT "ayahs_global_number_unique" UNIQUE("global_number")
);
--> statement-breakpoint
CREATE TABLE "bookmarks" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"surah_number" integer NOT NULL,
	"ayah_number" integer NOT NULL,
	"note" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_messages" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"subject" text NOT NULL,
	"message" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dhikr_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"dhikr_id" text NOT NULL,
	"date_key" text NOT NULL,
	"current_count" integer DEFAULT 0 NOT NULL,
	"completed" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hadiths" (
	"id" text PRIMARY KEY NOT NULL,
	"collection_ar" text NOT NULL,
	"topic_ar" text NOT NULL,
	"narrator_ar" text NOT NULL,
	"text_ar" text NOT NULL,
	"explanation_ar" text NOT NULL,
	"grade_ar" text NOT NULL,
	"reference_number" text NOT NULL,
	"book_slug" text,
	"hadith_number" text,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "newsletter_subscribers" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "newsletter_subscribers_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "quiz_attempts" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text,
	"category" text NOT NULL,
	"score" integer NOT NULL,
	"total" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quiz_questions" (
	"id" text PRIMARY KEY NOT NULL,
	"category" text NOT NULL,
	"difficulty" text NOT NULL,
	"question_ar" text NOT NULL,
	"options_json" jsonb NOT NULL,
	"correct_index" integer NOT NULL,
	"explanation_ar" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reading_progress" (
	"user_id" text PRIMARY KEY NOT NULL,
	"surah_number" integer DEFAULT 1 NOT NULL,
	"ayah_number" integer DEFAULT 1 NOT NULL,
	"page_number" integer DEFAULT 1 NOT NULL,
	"view_mode" text DEFAULT 'text' NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reciters" (
	"id" text PRIMARY KEY NOT NULL,
	"name_ar" text NOT NULL,
	"country_ar" text NOT NULL,
	"country_code" text NOT NULL,
	"riwayah_ar" text NOT NULL,
	"style_ar" text NOT NULL,
	"bio_ar" text NOT NULL,
	"avatar_url" text NOT NULL,
	"audio_edition" text NOT NULL,
	"surah_server_url" text NOT NULL,
	"sample_surah" integer DEFAULT 1 NOT NULL,
	"sample_ayah" integer DEFAULT 1 NOT NULL,
	"featured" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "surahs" (
	"number" integer PRIMARY KEY NOT NULL,
	"name_ar" text NOT NULL,
	"name_simple" text NOT NULL,
	"name_en" text NOT NULL,
	"revelation_type" text NOT NULL,
	"ayah_count" integer NOT NULL,
	"juz_start" integer NOT NULL,
	"juz_end" integer NOT NULL,
	"page_start" integer NOT NULL,
	"page_end" integer NOT NULL,
	"description_ar" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_preferences" (
	"user_id" text PRIMARY KEY NOT NULL,
	"theme" text DEFAULT 'system' NOT NULL,
	"font_scale" integer DEFAULT 100 NOT NULL,
	"preferred_reciter_id" text DEFAULT 'alafasy' NOT NULL,
	"preferred_tafsir" text DEFAULT 'muyassar' NOT NULL,
	"prayer_city" text DEFAULT 'مكة المكرمة' NOT NULL,
	"prayer_country" text DEFAULT 'السعودية' NOT NULL,
	"prayer_lat" real DEFAULT 21.4225 NOT NULL,
	"prayer_lng" real DEFAULT 39.8262 NOT NULL,
	"prayer_method" text DEFAULT 'UmmAlQura' NOT NULL,
	"prayer_notifications" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "ayahs" ADD CONSTRAINT "ayahs_surah_number_surahs_number_fk" FOREIGN KEY ("surah_number") REFERENCES "public"."surahs"("number") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookmarks" ADD CONSTRAINT "bookmarks_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookmarks" ADD CONSTRAINT "bookmarks_surah_number_surahs_number_fk" FOREIGN KEY ("surah_number") REFERENCES "public"."surahs"("number") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dhikr_logs" ADD CONSTRAINT "dhikr_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dhikr_logs" ADD CONSTRAINT "dhikr_logs_dhikr_id_adhkar_id_fk" FOREIGN KEY ("dhikr_id") REFERENCES "public"."adhkar"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_attempts" ADD CONSTRAINT "quiz_attempts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reading_progress" ADD CONSTRAINT "reading_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "adhkar_category_idx" ON "adhkar" USING btree ("category");--> statement-breakpoint
CREATE UNIQUE INDEX "ayahs_surah_ayah_uniq" ON "ayahs" USING btree ("surah_number","ayah_number");--> statement-breakpoint
CREATE INDEX "ayahs_page_idx" ON "ayahs" USING btree ("page");--> statement-breakpoint
CREATE INDEX "ayahs_juz_idx" ON "ayahs" USING btree ("juz");--> statement-breakpoint
CREATE UNIQUE INDEX "bookmarks_user_surah_ayah_uniq" ON "bookmarks" USING btree ("user_id","surah_number","ayah_number");--> statement-breakpoint
CREATE INDEX "bookmarks_user_idx" ON "bookmarks" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "dhikr_logs_user_dhikr_date_uniq" ON "dhikr_logs" USING btree ("user_id","dhikr_id","date_key");--> statement-breakpoint
CREATE INDEX "hadiths_topic_idx" ON "hadiths" USING btree ("topic_ar");--> statement-breakpoint
CREATE INDEX "hadiths_book_idx" ON "hadiths" USING btree ("book_slug");--> statement-breakpoint
CREATE INDEX "quiz_attempts_user_idx" ON "quiz_attempts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "sessions" USING btree ("user_id");