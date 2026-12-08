import { Pool } from "pg";
import * as fs from "fs";
import * as path from "path";
import "dotenv/config";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

const pool = new Pool({ connectionString: databaseUrl });

async function setupDatabase() {
  try {
    console.log("Testing database connection...");
    await pool.query("SELECT 1");
    console.log("✓ Database connection successful");

    // Read the migration file
    const migrationPath = path.join(process.cwd(), "drizzle", "0000_simple_blur.sql");
    const migrationSql = fs.readFileSync(migrationPath, "utf-8");

    console.log("Applying migration...");
    await pool.query(migrationSql);
    console.log("✓ Migration applied successfully");

    await pool.end();
    console.log("\n✓ Database setup complete!");
  } catch (error) {
    console.error("Error:", error);
    await pool.end();
    process.exit(1);
  }
}

setupDatabase();
