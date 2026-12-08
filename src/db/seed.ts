import "dotenv/config";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { db } from "./index";
import {
  adhkar,
  ayahs,
  bookmarks,
  hadiths,
  quizQuestions,
  readingProgress,
  reciters,
  surahs,
  userPreferences,
  users,
} from "./schema";
import { SURAHS_SEED } from "./data/surahs-meta";
import {
  ADHKAR_SEED,
  CORE_AYAHS_SEED,
  HADITHS_SEED,
  QUIZ_QUESTIONS_SEED,
  RECITERS_SEED,
} from "./data/seed-content";
import { cleanReciterName } from "../lib/arabic";
import { eq, inArray, notInArray, sql } from "drizzle-orm";

async function seed() {
  console.log("🌱 Seeding بوابة القرآن database...");

  // 1. Surahs (all 114)
  await db
    .insert(surahs)
    .values(SURAHS_SEED)
    .onConflictDoUpdate({
      target: surahs.number,
      set: {
        nameAr: sql`excluded.name_ar`,
        nameSimple: sql`excluded.name_simple`,
        nameEn: sql`excluded.name_en`,
        revelationType: sql`excluded.revelation_type`,
        ayahCount: sql`excluded.ayah_count`,
        juzStart: sql`excluded.juz_start`,
        juzEnd: sql`excluded.juz_end`,
        pageStart: sql`excluded.page_start`,
        pageEnd: sql`excluded.page_end`,
        descriptionAr: sql`excluded.description_ar`,
      },
    });
  console.log(`✓ Seeded ${SURAHS_SEED.length} surahs`);

  // 2. Core verified Uthmani ayahs
  await db
    .insert(ayahs)
    .values(CORE_AYAHS_SEED)
    .onConflictDoNothing();
  console.log(`✓ Seeded ${CORE_AYAHS_SEED.length} core ayahs`);

  // 3. Reciters (sanitized names — zero stray "ام")
  const sanitizedReciters = RECITERS_SEED.map((r) => ({
    ...r,
    nameAr: cleanReciterName(r.nameAr),
  }));
  await db
    .insert(reciters)
    .values(sanitizedReciters)
    .onConflictDoUpdate({
      target: reciters.id,
      set: {
        nameAr: sql`excluded.name_ar`,
        countryAr: sql`excluded.country_ar`,
        countryCode: sql`excluded.country_code`,
        riwayahAr: sql`excluded.riwayah_ar`,
        styleAr: sql`excluded.style_ar`,
        bioAr: sql`excluded.bio_ar`,
        avatarUrl: sql`excluded.avatar_url`,
        audioEdition: sql`excluded.audio_edition`,
        surahServerUrl: sql`excluded.surah_server_url`,
        featured: sql`excluded.featured`,
        sortOrder: sql`excluded.sort_order`,
      },
    });
  console.log(`✓ Seeded ${sanitizedReciters.length} reciters`);

  // 4. Adhkar & Supplications
  await db
    .insert(adhkar)
    .values(ADHKAR_SEED)
    .onConflictDoUpdate({
      target: adhkar.id,
      set: {
        category: sql`excluded.category`,
        titleAr: sql`excluded.title_ar`,
        textAr: sql`excluded.text_ar`,
        referenceAr: sql`excluded.reference_ar`,
        benefitAr: sql`excluded.benefit_ar`,
        repeatCount: sql`excluded.repeat_count`,
        featuredDaily: sql`excluded.featured_daily`,
        sortOrder: sql`excluded.sort_order`,
      },
    });
  console.log(`✓ Seeded ${ADHKAR_SEED.length} adhkar`);

  // 5. Hadiths
  await db
    .insert(hadiths)
    .values(HADITHS_SEED)
    .onConflictDoUpdate({
      target: hadiths.id,
      set: {
        collectionAr: sql`excluded.collection_ar`,
        topicAr: sql`excluded.topic_ar`,
        narratorAr: sql`excluded.narrator_ar`,
        textAr: sql`excluded.text_ar`,
        explanationAr: sql`excluded.explanation_ar`,
        gradeAr: sql`excluded.grade_ar`,
        referenceNumber: sql`excluded.reference_number`,
        bookSlug: sql`excluded.book_slug`,
        hadithNumber: sql`excluded.hadith_number`,
        sortOrder: sql`excluded.sort_order`,
      },
    });
  console.log(`✓ Seeded ${HADITHS_SEED.length} hadiths (with explanations + verified book/number matching keys)`);

  // Remove curated entries that are no longer verified against the live Hadith API
  const keptIds = HADITHS_SEED.map((h) => h.id);
  const staleRows = await db
    .select({ id: hadiths.id })
    .from(hadiths)
    .where(notInArray(hadiths.id, keptIds));
  if (staleRows.length > 0) {
    await db.delete(hadiths).where(inArray(hadiths.id, staleRows.map((r) => r.id)));
    console.log(`✓ Removed ${staleRows.length} unverified hadith entries`);
  }

  // 6. Quiz Questions
  await db
    .insert(quizQuestions)
    .values(QUIZ_QUESTIONS_SEED)
    .onConflictDoUpdate({
      target: quizQuestions.id,
      set: {
        category: sql`excluded.category`,
        difficulty: sql`excluded.difficulty`,
        questionAr: sql`excluded.question_ar`,
        optionsJson: sql`excluded.options_json`,
        correctIndex: sql`excluded.correct_index`,
        explanationAr: sql`excluded.explanation_ar`,
        sortOrder: sql`excluded.sort_order`,
      },
    });
  console.log(`✓ Seeded ${QUIZ_QUESTIONS_SEED.length} quiz questions`);

  // 7. Demo user account for quick exploration
  const demoEmail = "demo@quranportal.app";
  const existingDemo = await db
    .select()
    .from(users)
    .where(eq(users.email, demoEmail))
    .limit(1);

  if (existingDemo.length === 0) {
    const demoUserId = "demo-user-001";
    const passwordHash = await bcrypt.hash("Quran2026!", 10);
    await db
      .insert(users)
      .values({
        id: demoUserId,
        name: "عبدالله القارئ",
        email: demoEmail,
        passwordHash,
      })
      .onConflictDoNothing();

    await db
      .insert(userPreferences)
      .values({
        userId: demoUserId,
        theme: "light",
        fontScale: 105,
        preferredReciterId: "alafasy",
        preferredTafsir: "ar.muyassar",
        prayerCity: "مكة المكرمة",
        prayerCountry: "السعودية",
        prayerLat: 21.4225,
        prayerLng: 39.8262,
        prayerMethod: "UmmAlQura",
      })
      .onConflictDoNothing();

    await db
      .insert(readingProgress)
      .values({
        userId: demoUserId,
        surahNumber: 94,
        ayahNumber: 5,
        pageNumber: 596,
        viewMode: "text",
      })
      .onConflictDoNothing();

    await db
      .insert(bookmarks)
      .values([
        {
          id: crypto.randomUUID(),
          userId: demoUserId,
          surahNumber: 2,
          ayahNumber: 255,
          note: "آية الكرسي — ورد الصباح والمساء",
        },
        {
          id: crypto.randomUUID(),
          userId: demoUserId,
          surahNumber: 94,
          ayahNumber: 5,
          note: "فإن مع العسر يسرا",
        },
      ])
      .onConflictDoNothing();

    console.log("✓ Seeded demo account (demo@quranportal.app / Quran2026!)");
  }

  console.log("✅ Seeding completed successfully.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
