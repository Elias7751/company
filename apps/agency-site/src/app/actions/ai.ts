"use server";

import { revalidatePath } from "next/cache";
import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { ensureSchema, AiConversationSummary, AiMessageRow } from "@/lib/db";
import { verifyAdminSession } from "@/app/actions/content";

interface LeadPayload {
  conversationId?: string | null;
  accessToken?: string | null;
  name: string;
  contact: string;
  note?: string;
}

/**
 * Public: save a visitor's contact details from inside the assistant chat.
 */
export async function saveAiLead(
  payload: LeadPayload
): Promise<{ success: boolean; error?: string; conversationId?: string; accessToken?: string }> {
  const name = (payload?.name || "").trim().slice(0, 255);
  const contact = (payload?.contact || "").trim().slice(0, 255);
  const note = (payload?.note || "").trim().slice(0, 2000) || null;

  if (name.length < 2) {
    return { success: false, error: "يرجى إدخال الاسم" };
  }
  if (contact.length < 3) {
    return { success: false, error: "يرجى إدخال رقم جوال أو بريد إلكتروني صحيح" };
  }

  try {
    const pool = await ensureSchema();
    let publicId = payload?.conversationId || null;
    let conversationId: number | null = null;
    let accessToken = payload?.accessToken || null;

    if (publicId) {
      const [rows] = await pool.query(
        "SELECT id, access_token_hash FROM ai_conversations WHERE public_id = ? LIMIT 1",
        [publicId]
      );
      const found = (rows as Array<{ id: number; access_token_hash: string | null }>)[0];
      if (found) {
        if (!accessToken || !found.access_token_hash) {
          return { success: false, error: "انتهت صلاحية المحادثة. ابدأ محادثة جديدة ثم أعد إرسال بياناتك." };
        }
        const supplied = createHash("sha256").update(accessToken).digest();
        const stored = Buffer.from(found.access_token_hash, "hex");
        if (stored.length !== supplied.length || !timingSafeEqual(stored, supplied)) {
          return { success: false, error: "تعذر التحقق من المحادثة. ابدأ محادثة جديدة ثم أعد إرسال بياناتك." };
        }
        conversationId = found.id;
      }
    }

    if (!conversationId) {
      publicId = randomUUID();
      accessToken = randomBytes(32).toString("hex");
      const [result] = await pool.execute(
        "INSERT INTO ai_conversations (public_id, access_token_hash, lead_name, lead_contact, lead_note, lead_at) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)",
        [publicId, createHash("sha256").update(accessToken).digest("hex"), name, contact, note]
      );
      conversationId = (result as { insertId: number }).insertId;
    } else {
      await pool.execute(
        "UPDATE ai_conversations SET lead_name = ?, lead_contact = ?, lead_note = ?, lead_at = CURRENT_TIMESTAMP, is_read = 0, last_message_at = CURRENT_TIMESTAMP WHERE id = ?",
        [name, contact, note, conversationId]
      );
    }

    await pool.execute(
      "INSERT INTO ai_messages (conversation_id, role, content) VALUES (?, 'system', ?)",
      [conversationId, "تم استلام بيانات التواصل من الزائر عبر نموذج «اترك بياناتك»."]
    );

    revalidatePath("/dashboard");
    return { success: true, conversationId: publicId || undefined, accessToken: accessToken || undefined };
  } catch (err) {
    console.error("[ai] save lead failed:", err);
    return {
      success: false,
      error: "تعذر حفظ البيانات حالياً. يرجى المحاولة لاحقاً أو التواصل عبر واتساب.",
    };
  }
}

/**
 * Admin: list all assistant conversations, newest activity first.
 */
export async function fetchAiConversations(): Promise<{
  success: boolean;
  data?: AiConversationSummary[];
  error?: string;
}> {
  if (!(await verifyAdminSession())) {
    return { success: false, error: "غير مصرح لك بإجراء هذه العملية" };
  }

  try {
    const pool = await ensureSchema();
    const [rows] = await pool.query(`
      SELECT
        c.id,
        c.public_id,
        c.lead_name,
        c.lead_contact,
        c.lead_note,
        c.lead_at,
        c.is_read,
        c.created_at,
        c.last_message_at,
        (SELECT m.content FROM ai_messages m WHERE m.conversation_id = c.id ORDER BY m.id DESC LIMIT 1) AS last_message,
        (SELECT COUNT(*) FROM ai_messages m WHERE m.conversation_id = c.id) AS message_count
      FROM ai_conversations c
      ORDER BY c.last_message_at DESC, c.id DESC
      LIMIT 200
    `);

    const data = (rows as AiConversationSummary[]).map((row) => ({
      ...row,
      message_count: Number(row.message_count) || 0,
    }));

    return { success: true, data };
  } catch (err) {
    console.error("[ai] fetch conversations failed:", err);
    return {
      success: false,
      error: "تعذر تحميل المحادثات. تحقق من إعدادات MySQL في بيئة النشر.",
    };
  }
}

/**
 * Admin: read one full conversation (also marks it as read).
 */
export async function fetchAiConversation(
  publicId: string
): Promise<{
  success: boolean;
  data?: { conversation: AiConversationSummary; messages: AiMessageRow[] };
  error?: string;
}> {
  if (!(await verifyAdminSession())) {
    return { success: false, error: "غير مصرح لك بإجراء هذه العملية" };
  }

  try {
    const pool = await ensureSchema();
    const [convRows] = await pool.query(
      `SELECT
        c.id, c.public_id, c.lead_name, c.lead_contact, c.lead_note, c.lead_at,
        c.is_read, c.created_at, c.last_message_at,
        (SELECT m.content FROM ai_messages m WHERE m.conversation_id = c.id ORDER BY m.id DESC LIMIT 1) AS last_message,
        (SELECT COUNT(*) FROM ai_messages m WHERE m.conversation_id = c.id) AS message_count
       FROM ai_conversations c
       WHERE c.public_id = ?
       LIMIT 1`,
      [publicId]
    );

    const conversation = (convRows as AiConversationSummary[])[0];
    if (!conversation) {
      return { success: false, error: "المحادثة غير موجودة" };
    }
    conversation.message_count = Number(conversation.message_count) || 0;

    const [messageRows] = await pool.query(
      "SELECT id, role, content, created_at FROM ai_messages WHERE conversation_id = ? ORDER BY id ASC LIMIT 500",
      [conversation.id]
    );

    if (!conversation.is_read) {
      await pool.execute("UPDATE ai_conversations SET is_read = 1 WHERE id = ?", [
        conversation.id,
      ]);
      conversation.is_read = 1;
    }

    return {
      success: true,
      data: {
        conversation,
        messages: messageRows as AiMessageRow[],
      },
    };
  } catch (err) {
    console.error("[ai] fetch conversation failed:", err);
    return { success: false, error: "تعذر تحميل المحادثة" };
  }
}

/**
 * Admin: delete a conversation and all of its messages.
 */
export async function deleteAiConversation(
  id: number
): Promise<{ success: boolean; error?: string }> {
  if (!(await verifyAdminSession())) {
    return { success: false, error: "غير مصرح لك بإجراء هذه العملية" };
  }

  try {
    const pool = await ensureSchema();
    await pool.execute("DELETE FROM ai_conversations WHERE id = ?", [id]);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    console.error("[ai] delete conversation failed:", err);
    return { success: false, error: "فشل حذف المحادثة" };
  }
}
