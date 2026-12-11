import mysql from "mysql2/promise";

let pool: mysql.Pool | null = null;

/**
 * Get (or lazily create) the MySQL connection pool.
 * Returns null when the database is not configured, so pages can degrade
 * gracefully instead of crashing the whole site.
 */
export function getPool(): mysql.Pool | null {
  if (!process.env.DB_HOST) return null;
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "aptdev",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: "utf8mb4",
      connectTimeout: 10000,
      dateStrings: true,
    });
  }
  return pool;
}

let schemaReady = false;

/**
 * Create the contacts table the first time the database is used.
 */
export async function ensureSchema(): Promise<mysql.Pool> {
  const p = getPool();
  if (!p) {
    throw new Error("قاعدة البيانات غير مُهيأة (DB_HOST غير موجود)");
  }
  if (!schemaReady) {
    await p.query(`
      CREATE TABLE IF NOT EXISTS contacts (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        discipline VARCHAR(100) DEFAULT NULL,
        objective TEXT,
        status ENUM('new', 'read', 'replied') NOT NULL DEFAULT 'new',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    schemaReady = true;
  }
  return p;
}

export interface ContactRow {
  id: number;
  name: string;
  email: string;
  discipline: string | null;
  objective: string | null;
  status: "new" | "read" | "replied";
  created_at: string;
}
