import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

let pool: Pool | null = null;
let dbInstance: ReturnType<typeof drizzle> | null = null;

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool | null;
  __arenaNextJsDb?: ReturnType<typeof drizzle> | null;
};

try {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }

  pool =
    globalForDb.__arenaNextJsPostgresqlPool ??
    new Pool({
      connectionString: databaseUrl,
    });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.__arenaNextJsPostgresqlPool = pool;
  }

  dbInstance = drizzle(pool, { schema });
} catch {
  // Database not available - will use API fallbacks
  pool = null;
  dbInstance = null;
}

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsDb = dbInstance;
}

export const db = dbInstance ?? (null as unknown as ReturnType<typeof drizzle>);
export const isDbAvailable = dbInstance !== null;
