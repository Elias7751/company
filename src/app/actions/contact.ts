"use server";

import { revalidatePath } from "next/cache";
import { ensureSchema, ContactRow } from "@/lib/db";
import { verifyAdminSession } from "@/app/actions/content";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_TEXT = 5000;

interface ContactPayload {
  name: string;
  email: string;
  discipline?: string;
  objective?: string;
}

/**
 * Public: submit a new contact message (from the homepage form).
 */
export async function submitContact(
  payload: ContactPayload
): Promise<{ success: boolean; error?: string }> {
  const name = (payload?.name || "").trim();
  const email = (payload?.email || "").trim().toLowerCase();
  const discipline = (payload?.discipline || "").trim().slice(0, 100) || null;
  const objective = (payload?.objective || "").trim().slice(0, MAX_TEXT) || null;

  if (name.length < 2 || name.length > 255) {
    return { success: false, error: "يرجى إدخال الاسم الكامل (حرفان على الأقل)" };
  }
  if (!EMAIL_RE.test(email) || email.length > 255) {
    return { success: false, error: "يرجى إدخال بريد إلكتروني صحيح" };
  }
  if (!objective || objective.length < 5) {
    return { success: false, error: "يرجى كتابة تفاصيل مشروعك أو استفسارك" };
  }

  try {
    const pool = await ensureSchema();
    await pool.execute(
      "INSERT INTO contacts (name, email, discipline, objective) VALUES (?, ?, ?, ?)",
      [name, email, discipline, objective]
    );
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    console.error("[contact] submit failed:", err);
    return {
      success: false,
      error: "تعذر حفظ رسالتك حالياً. يرجى المحاولة لاحقاً أو التواصل عبر واتساب.",
    };
  }
}

/**
 * Admin: list all contact messages (newest first).
 */
export async function fetchContacts(): Promise<{
  success: boolean;
  data?: ContactRow[];
  error?: string;
}> {
  if (!(await verifyAdminSession())) {
    return { success: false, error: "غير مصرح لك بإجراء هذه العملية" };
  }

  try {
    const pool = await ensureSchema();
    const [rows] = await pool.query(
      "SELECT id, name, email, discipline, objective, status, created_at FROM contacts ORDER BY created_at DESC, id DESC"
    );
    return { success: true, data: rows as ContactRow[] };
  } catch (err) {
    console.error("[contact] fetch failed:", err);
    return {
      success: false,
      error: "تعذر الاتصال بقاعدة البيانات. تحقق من إعدادات MySQL في بيئة النشر.",
    };
  }
}

/**
 * Admin: update the status of a message.
 */
export async function updateContactStatus(
  id: number,
  status: "new" | "read" | "replied"
): Promise<{ success: boolean; error?: string }> {
  if (!(await verifyAdminSession())) {
    return { success: false, error: "غير مصرح لك بإجراء هذه العملية" };
  }
  if (!["new", "read", "replied"].includes(status)) {
    return { success: false, error: "حالة غير صحيحة" };
  }

  try {
    const pool = await ensureSchema();
    await pool.execute("UPDATE contacts SET status = ? WHERE id = ?", [status, id]);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    console.error("[contact] status update failed:", err);
    return { success: false, error: "فشل تحديث حالة الرسالة" };
  }
}

/**
 * Admin: delete a message.
 */
export async function deleteContact(
  id: number
): Promise<{ success: boolean; error?: string }> {
  if (!(await verifyAdminSession())) {
    return { success: false, error: "غير مصرح لك بإجراء هذه العملية" };
  }

  try {
    const pool = await ensureSchema();
    await pool.execute("DELETE FROM contacts WHERE id = ?", [id]);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    console.error("[contact] delete failed:", err);
    return { success: false, error: "فشل حذف الرسالة" };
  }
}
