"use server";

import fs from "node:fs/promises";
import path from "node:path";
import { ensureSchema } from "@/lib/db";
import { verifyAdminSession } from "@/app/actions/content";

export interface SystemHealth {
  dbConfigured: boolean;
  dbConnected: boolean;
  dbMissingEnv: string[];
  dbError: string | null;
  aiConfigured: boolean;
  aiModel: string;
  contentWritable: boolean;
  contentError: string | null;
}

function shortError(err: unknown): string {
  if (!err || typeof err !== "object") return "خطأ غير معروف";
  const e = err as { code?: string; message?: string };
  if (e.code === "ECONNREFUSED") return "ECONNREFUSED — الخادم يرفض الاتصال (تأكد من المنفذ 3306)";
  if (e.code === "ENOTFOUND") return "ENOTFOUND — اسم المضيف غير صحيح (DB_HOST)";
  if (e.code === "ER_ACCESS_DENIED_ERROR") return "ER_ACCESS_DENIED_ERROR — اسم المستخدم أو كلمة المرور غير صحيحة";
  if (e.code === "ER_BAD_DB_ERROR") return "ER_BAD_DB_ERROR — قاعدة البيانات غير موجودة (DB_NAME)";
  if (e.code === "PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED" || e.code === "ER_PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED") {
    return "PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED — مصادقة MySQL 8 تحتاج allowPublicKeyRetrieval (تمت إضافتها في آخر تحديث)";
  }
  if (e.code === "ER_NOT_SUPPORTED_AUTH_MODE") {
    return "ER_NOT_SUPPORTED_AUTH_MODE — وضع مصادقة MySQL غير مدعوم";
  }
  if (e.code === "ETIMEDOUT" || e.code === "PROTOCOL_SEQUENCE_TIMEOUT") {
    return "ETIMEDOUT — انتهت مهلة الاتصال بخادم MySQL";
  }
  if (e.code === "ER_TABLEACCESS_DENIED_ERROR") {
    return "ER_TABLEACCESS_DENIED_ERROR — المستخدم لا يملك صلاحية إنشاء/قراءة الجداول";
  }
  return e.code || e.message?.slice(0, 140) || "خطأ غير معروف";
}

/**
 * Admin-only diagnostics used by the dashboard status panel.
 */
export async function getSystemHealth(): Promise<{
  success: boolean;
  data?: SystemHealth;
  error?: string;
}> {
  if (!(await verifyAdminSession())) {
    return { success: false, error: "غير مصرح لك بإجراء هذه العملية" };
  }

  const dbMissingEnv = ["DB_HOST", "DB_USER", "DB_NAME"].filter(
    (key) => !process.env[key]
  );
  const dbConfigured = dbMissingEnv.length === 0;
  let dbConnected = false;
  let dbError: string | null = null;

  if (dbConfigured) {
    try {
      const pool = await ensureSchema();
      await pool.query("SELECT 1");
      dbConnected = true;
    } catch (err) {
      dbError = shortError(err);
    }
  } else {
    dbError = `متغيرات ناقصة: ${dbMissingEnv.join(", ")}`;
  }

  let contentWritable = false;
  let contentError: string | null = null;
  try {
    const dataDir = path.join(process.cwd(), "data");
    await fs.mkdir(dataDir, { recursive: true });
    const dataFile = path.join(dataDir, "content.json");
    // Opening in append mode both creates the file on first run and verifies
    // that the unprivileged app user can actually write to the mounted volume.
    const handle = await fs.open(dataFile, "a");
    await handle.close();
    contentWritable = true;
  } catch (err) {
    contentError =
      (err as { code?: string })?.code === "EACCES"
        ? "EACCES — مجلد /app/data غير قابل للكتابة داخل الحاوية"
        : shortError(err);
  }

  return {
    success: true,
    data: {
      dbConfigured,
      dbConnected,
      dbMissingEnv,
      dbError,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
      aiModel: process.env.GEMINI_MODEL || "gemini-2.0-flash",
      contentWritable,
      contentError,
    },
  };
}
