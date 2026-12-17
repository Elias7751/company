import mysql from "mysql2/promise";

let pool: mysql.Pool | null = null;

/**
 * Get (or lazily create) the MySQL connection pool.
 * Returns null when the database is not configured, so pages can degrade
 * gracefully instead of crashing the whole site.
 */
export function getPool(): mysql.Pool | null {
  const host = process.env.DB_HOST;
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  const database = process.env.DB_NAME;
  if (!host || !user || !database) return null;
  if (!pool) {
    pool = mysql.createPool({
      host,
      port: Number(process.env.DB_PORT || 3306),
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: "utf8mb4",
      connectTimeout: 10000,
      dateStrings: true,
      // MySQL 8 uses caching_sha2_password. Without TLS, mysql2 must request
      // the server's public key to finish authentication; otherwise it fails
      // with PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED on a fresh connection.
      allowPublicKeyRetrieval: true,
    });
  }
  return pool;
}

let schemaReady = false;

/**
 * Create the required tables the first time the database is used.
 */
export async function ensureSchema(): Promise<mysql.Pool> {
  const p = getPool();
  if (!p) {
    throw new Error("إعداد MySQL غير مكتمل. تحقق من DB_HOST وDB_USER وDB_PASSWORD وDB_NAME.");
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

    await p.query(`
      CREATE TABLE IF NOT EXISTS ai_conversations (
        id INT PRIMARY KEY AUTO_INCREMENT,
        public_id CHAR(36) NOT NULL UNIQUE,
        lead_name VARCHAR(255) DEFAULT NULL,
        lead_contact VARCHAR(255) DEFAULT NULL,
        lead_note TEXT,
        lead_at TIMESTAMP NULL DEFAULT NULL,
        is_read TINYINT(1) NOT NULL DEFAULT 0,
        last_message_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Existing deployments need a nullable column so old conversations remain
    // readable by administrators while public access requires a new capability.
    const [tokenColumns] = await p.query(
      "SHOW COLUMNS FROM ai_conversations LIKE 'access_token_hash'"
    );
    if ((tokenColumns as unknown[]).length === 0) {
      await p.query(
        "ALTER TABLE ai_conversations ADD COLUMN access_token_hash CHAR(64) DEFAULT NULL"
      );
    }

    await p.query(`
      CREATE TABLE IF NOT EXISTS ai_messages (
        id INT PRIMARY KEY AUTO_INCREMENT,
        conversation_id INT NOT NULL,
        role ENUM('user', 'assistant', 'system') NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_ai_messages_conversation (conversation_id, id),
        CONSTRAINT fk_ai_messages_conversation
          FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id)
          ON DELETE CASCADE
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

export interface AiConversationSummary {
  id: number;
  public_id: string;
  lead_name: string | null;
  lead_contact: string | null;
  lead_note: string | null;
  lead_at: string | null;
  is_read: number;
  last_message_at: string;
  created_at: string;
  last_message: string | null;
  message_count: number;
}

export interface AiMessageRow {
  id: number;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
}
