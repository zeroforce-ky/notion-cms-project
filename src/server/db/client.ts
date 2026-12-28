import { mkdir } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// 일반 연결과 트랜잭션 모두 이 타입으로 다룬다
export type DbExecutor = PgDatabase<PgQueryResultHKT, typeof schema>;

export interface DatabaseHandle {
  db: DbExecutor;
  close: () => Promise<void>;
}

interface DatabaseOptions {
  url?: string;
  dataDir?: string;
}

export async function createDatabase({
  url,
  dataDir = ".data/pglite",
}: DatabaseOptions): Promise<DatabaseHandle> {
  if (url) {
    // 외부 PostgreSQL은 `npm run db:migrate`로 마이그레이션한다
    const sql = postgres(url);
    return { db: drizzlePostgres(sql, { schema }), close: () => sql.end() };
  }

  if (!dataDir.startsWith("memory://")) {
    await mkdir(dataDir, { recursive: true });
  }
  const client = new PGlite(dataDir);
  const db = drizzlePglite(client, { schema });
  // 내장 DB는 별도 명령 없이 바로 쓸 수 있도록 자동 마이그레이션
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  return { db, close: () => client.close() };
}
