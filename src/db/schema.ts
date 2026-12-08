import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  real,
  serial,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("sessions_user_idx").on(table.userId)]
);

export const surahs = pgTable("surahs", {
  number: integer("number").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameSimple: text("name_simple").notNull(),
  nameEn: text("name_en").notNull(),
  revelationType: text("revelation_type").notNull(), // 'meccan' | 'medinan'
  ayahCount: integer("ayah_count").notNull(),
  juzStart: integer("juz_start").notNull(),
  juzEnd: integer("juz_end").notNull(),
  pageStart: integer("page_start").notNull(),
  pageEnd: integer("page_end").notNull(),
  descriptionAr: text("description_ar").notNull(),
});

export const ayahs = pgTable(
  "ayahs",
  {
    id: serial("id").primaryKey(),
    globalNumber: integer("global_number").notNull().unique(),
    surahNumber: integer("surah_number")
      .notNull()
      .references(() => surahs.number, { onDelete: "cascade" }),
    ayahNumber: integer("ayah_number").notNull(),
    textUthmani: text("text_uthmani").notNull(),
    textPlain: text("text_plain").notNull(),
    juz: integer("juz").notNull(),
    page: integer("page").notNull(),
    hizbQuarter: integer("hizb_quarter").notNull().default(1),
    tafsirMuyassar: text("tafsir_muyassar").notNull(),
    tafsirSaadi: text("tafsir_saadi"),
    tafsirJalalayn: text("tafsir_jalalayn"),
  },
  (table) => [
    uniqueIndex("ayahs_surah_ayah_uniq").on(table.surahNumber, table.ayahNumber),
    index("ayahs_page_idx").on(table.page),
    index("ayahs_juz_idx").on(table.juz),
  ]
);

export const reciters = pgTable("reciters", {
  id: text("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  countryAr: text("country_ar").notNull(),
  countryCode: text("country_code").notNull(),
  riwayahAr: text("riwayah_ar").notNull(),
  styleAr: text("style_ar").notNull(),
  bioAr: text("bio_ar").notNull(),
  avatarUrl: text("avatar_url").notNull(),
  audioEdition: text("audio_edition").notNull(),
  surahServerUrl: text("surah_server_url").notNull(),
  sampleSurah: integer("sample_surah").notNull().default(1),
  sampleAyah: integer("sample_ayah").notNull().default(1),
  featured: boolean("featured").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const adhkar = pgTable(
  "adhkar",
  {
    id: text("id").primaryKey(),
    category: text("category").notNull(), // morning | evening | after_prayer | sleep | waking | quranic | prophetic
    titleAr: text("title_ar").notNull(),
    textAr: text("text_ar").notNull(),
    referenceAr: text("reference_ar").notNull(),
    benefitAr: text("benefit_ar").notNull(),
    repeatCount: integer("repeat_count").notNull().default(1),
    featuredDaily: boolean("featured_daily").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("adhkar_category_idx").on(table.category)]
);

export const hadiths = pgTable(
  "hadiths",
  {
    id: text("id").primaryKey(),
    collectionAr: text("collection_ar").notNull(),
    topicAr: text("topic_ar").notNull(),
    narratorAr: text("narrator_ar").notNull(),
    textAr: text("text_ar").notNull(),
    explanationAr: text("explanation_ar").notNull(),
    gradeAr: text("grade_ar").notNull(),
    referenceNumber: text("reference_number").notNull(),
    // Slug of the source book inside Hadith API (e.g. "sahih-bukhari") for exact matching
    bookSlug: text("book_slug"),
    // Hadith number inside its book (Hadith API `hadithNumber`) for exact matching
    hadithNumber: text("hadith_number"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [
    index("hadiths_topic_idx").on(table.topicAr),
    index("hadiths_book_idx").on(table.bookSlug),
  ]
);

export const quizQuestions = pgTable("quiz_questions", {
  id: text("id").primaryKey(),
  category: text("category").notNull(), // surahs | verses | prophets | tajweed | seerah
  difficulty: text("difficulty").notNull(), // easy | medium | hard
  questionAr: text("question_ar").notNull(),
  optionsJson: jsonb("options_json").$type<string[]>().notNull(),
  correctIndex: integer("correct_index").notNull(),
  explanationAr: text("explanation_ar").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const userPreferences = pgTable("user_preferences", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  theme: text("theme").notNull().default("system"),
  fontScale: integer("font_scale").notNull().default(100),
  preferredReciterId: text("preferred_reciter_id").notNull().default("alafasy"),
  preferredTafsir: text("preferred_tafsir").notNull().default("muyassar"),
  prayerCity: text("prayer_city").notNull().default("مكة المكرمة"),
  prayerCountry: text("prayer_country").notNull().default("السعودية"),
  prayerLat: real("prayer_lat").notNull().default(21.4225),
  prayerLng: real("prayer_lng").notNull().default(39.8262),
  prayerMethod: text("prayer_method").notNull().default("UmmAlQura"),
  prayerNotifications: boolean("prayer_notifications").notNull().default(false),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const readingProgress = pgTable("reading_progress", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  surahNumber: integer("surah_number").notNull().default(1),
  ayahNumber: integer("ayah_number").notNull().default(1),
  pageNumber: integer("page_number").notNull().default(1),
  viewMode: text("view_mode").notNull().default("text"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const bookmarks = pgTable(
  "bookmarks",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    surahNumber: integer("surah_number")
      .notNull()
      .references(() => surahs.number, { onDelete: "cascade" }),
    ayahNumber: integer("ayah_number").notNull(),
    note: text("note"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("bookmarks_user_surah_ayah_uniq").on(
      table.userId,
      table.surahNumber,
      table.ayahNumber
    ),
    index("bookmarks_user_idx").on(table.userId),
  ]
);

export const dhikrLogs = pgTable(
  "dhikr_logs",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    dhikrId: text("dhikr_id")
      .notNull()
      .references(() => adhkar.id, { onDelete: "cascade" }),
    dateKey: text("date_key").notNull(),
    currentCount: integer("current_count").notNull().default(0),
    completed: boolean("completed").notNull().default(false),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("dhikr_logs_user_dhikr_date_uniq").on(
      table.userId,
      table.dhikrId,
      table.dateKey
    ),
  ]
);

export const quizAttempts = pgTable(
  "quiz_attempts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
    category: text("category").notNull(),
    score: integer("score").notNull(),
    total: integer("total").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("quiz_attempts_user_idx").on(table.userId)]
);

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contactMessages = pgTable("contact_messages", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type SurahRow = typeof surahs.$inferSelect;
export type AyahRow = typeof ayahs.$inferSelect;
export type ReciterRow = typeof reciters.$inferSelect;
export type DhikrRow = typeof adhkar.$inferSelect;
export type HadithRow = typeof hadiths.$inferSelect;
export type QuizQuestionRow = typeof quizQuestions.$inferSelect;
export type BookmarkRow = typeof bookmarks.$inferSelect;
