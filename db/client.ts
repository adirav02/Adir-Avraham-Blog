import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";

export const Newsletter = sqliteTable("Newsletter", {
  id: text().primaryKey(),
  fullName: text().notNull(),
  email: text().notNull(),
});

async function connect() {
  const url = process.env.ASTRO_DB_REMOTE_URL ?? import.meta.env.ASTRO_DB_REMOTE_URL;
  const authToken = process.env.ASTRO_DB_APP_TOKEN ?? import.meta.env.ASTRO_DB_APP_TOKEN;
  if (!url && !import.meta.env.DEV) {
    throw new Error("Set ASTRO_DB_REMOTE_URL to connect to the newsletter database");
  }

  const client = createClient({ url: url ?? ":memory:", authToken });
  if (!url) {
    await client.execute(
      'CREATE TABLE Newsletter (id TEXT PRIMARY KEY NOT NULL, fullName TEXT NOT NULL, email TEXT NOT NULL)',
    );
  }
  return drizzle({ client });
}

let connection: ReturnType<typeof connect> | undefined;

export function getDb() {
  connection ??= connect().catch((error) => {
    connection = undefined;
    throw error;
  });
  return connection;
}
