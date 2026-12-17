import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, AiMessageRow } from "@/lib/db";
import { AiError, generateAssistantReply } from "@/lib/ai";
import { DEFAULT_CONTACT } from "@/lib/siteConfig";
import { getDynamicContent } from "@/lib/contentStore";
import type { ContactSettings } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT = 30;
const MAX_MESSAGE_LENGTH = 1500;

const rateBuckets = new Map<string, number[]>();

function hashAccessToken(token: string): Buffer {
  return createHash("sha256").update(token).digest();
}

function tokenMatches(token: unknown, storedHash: string | null): boolean {
  if (typeof token !== "string" || !storedHash || token.length !== 64) return false;
  const actual = hashAccessToken(token);
  const expected = Buffer.from(storedHash, "hex");
  return expected.length === actual.length && timingSafeEqual(actual, expected);
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (rateBuckets.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);

  if (hits.length >= RATE_LIMIT) {
    rateBuckets.set(ip, hits);
    return true;
  }

  hits.push(now);
  rateBuckets.set(ip, hits);

  // Keep the map small on long-running containers.
  if (rateBuckets.size > 5000) {
    for (const [key, value] of rateBuckets) {
      if (!value.some((t) => now - t < RATE_WINDOW_MS)) rateBuckets.delete(key);
    }
  }
  return false;
}

async function loadContact(): Promise<ContactSettings> {
  try {
    const content = await getDynamicContent();
    return content.contact || DEFAULT_CONTACT;
  } catch {
    return DEFAULT_CONTACT;
  }
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "عدد الرسائل كبير. يرجى المحاولة بعد قليل أو التواصل معنا عبر واتساب." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const message = String(body?.message || "").trim().slice(0, MAX_MESSAGE_LENGTH);

  if (!message) {
    return NextResponse.json({ error: "الرسالة فارغة." }, { status: 400 });
  }

  let pool = null;
  try {
    pool = await ensureSchema();
  } catch (err) {
    console.error("[assistant] database unavailable:", err);
  }

  let conversationPublicId: string | undefined =
    typeof body?.conversationId === "string" ? body.conversationId : undefined;
  let accessToken: string | undefined =
    typeof body?.accessToken === "string" ? body.accessToken : undefined;
  let conversationId: number | null = null;

  if (pool) {
    try {
      if (conversationPublicId) {
        const [rows] = await pool.query(
          "SELECT id, access_token_hash FROM ai_conversations WHERE public_id = ? LIMIT 1",
          [conversationPublicId]
        );
        const found = (rows as Array<{ id: number; access_token_hash: string | null }>)[0];
        if (found && tokenMatches(accessToken, found.access_token_hash)) conversationId = found.id;
        else {
          conversationPublicId = undefined;
          accessToken = undefined;
        }
      }

      if (!conversationId) {
        conversationPublicId = randomUUID();
        accessToken = randomBytes(32).toString("hex");
        const [result] = await pool.execute(
          "INSERT INTO ai_conversations (public_id, access_token_hash) VALUES (?, ?)",
          [conversationPublicId, hashAccessToken(accessToken).toString("hex")]
        );
        conversationId = (result as { insertId: number }).insertId;
      }

      await pool.execute(
        "INSERT INTO ai_messages (conversation_id, role, content) VALUES (?, 'user', ?)",
        [conversationId, message]
      );
    } catch (err) {
      console.error("[assistant] failed to persist user message:", err);
      conversationId = null;
    }
  }

  // Build the model context from the archive (authoritative) or from the client.
  const turns: Array<{ role: "user" | "assistant"; content: string }> = [];
  if (pool && conversationId) {
    try {
      const [rows] = await pool.query(
        "SELECT role, content FROM ai_messages WHERE conversation_id = ? AND role IN ('user', 'assistant') ORDER BY id DESC LIMIT 12",
        [conversationId]
      );
      const ordered = (rows as AiMessageRow[]).reverse();
      for (const row of ordered) {
        turns.push({ role: row.role === "assistant" ? "assistant" : "user", content: row.content });
      }
    } catch (err) {
      console.error("[assistant] failed to load history:", err);
    }
  }

  if (turns.length === 0) {
    const clientHistory = Array.isArray(body?.history) ? body.history.slice(-8) : [];
    for (const item of clientHistory) {
      const role = item?.role === "assistant" ? "assistant" : "user";
      const content = String(item?.content || "").trim().slice(0, MAX_MESSAGE_LENGTH);
      if (content) turns.push({ role, content });
    }
    turns.push({ role: "user", content: message });
  }

  if (turns[turns.length - 1]?.content !== message) {
    turns.push({ role: "user", content: message });
  }

  const contact = await loadContact();

  try {
    const reply = await generateAssistantReply(turns, contact);

    if (pool && conversationId) {
      try {
        await pool.execute(
          "INSERT INTO ai_messages (conversation_id, role, content) VALUES (?, 'assistant', ?)",
          [conversationId, reply]
        );
        await pool.execute(
          "UPDATE ai_conversations SET last_message_at = CURRENT_TIMESTAMP, is_read = 0 WHERE id = ?",
          [conversationId]
        );
      } catch (err) {
        console.error("[assistant] failed to persist assistant message:", err);
      }
    }

    return NextResponse.json({
      reply,
      conversationId: conversationPublicId,
      accessToken,
      archived: Boolean(pool && conversationId),
    });
  } catch (err) {
    const aiErr =
      err instanceof AiError
        ? err
        : new AiError("حدث خطأ غير متوقع في المساعد. يرجى المحاولة لاحقاً.");
    console.error("[assistant] generation failed:", err);
    return NextResponse.json(
      {
        error: aiErr.userMessage,
        conversationId: conversationPublicId,
        accessToken,
        archived: Boolean(pool && conversationId),
      },
      { status: 502 }
    );
  }
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  const authorization = req.headers.get("authorization") || "";
  const accessToken = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : null;
  if (!id || !/^[0-9a-fA-F-]{36}$/.test(id)) {
    return NextResponse.json({ error: "معرّف محادثة غير صالح" }, { status: 400 });
  }

  try {
    const pool = await ensureSchema();
    const [convRows] = await pool.query(
      "SELECT public_id, access_token_hash, is_read, created_at, last_message_at, lead_name FROM ai_conversations WHERE public_id = ? LIMIT 1",
      [id]
    );
    const conversation = (convRows as Array<{
      public_id: string;
      access_token_hash: string | null;
      is_read: number;
      created_at: string;
      last_message_at: string;
      lead_name: string | null;
    }>)[0];

    if (!conversation) {
      return NextResponse.json({ error: "المحادثة غير موجودة" }, { status: 404 });
    }
    if (!tokenMatches(accessToken, conversation.access_token_hash)) {
      return NextResponse.json({ error: "غير مصرح بقراءة هذه المحادثة" }, { status: 403 });
    }

    const [rows] = await pool.query(
      "SELECT id, role, content, created_at FROM ai_messages WHERE conversation_id = (SELECT id FROM ai_conversations WHERE public_id = ?) ORDER BY id ASC LIMIT 200",
      [id]
    );

    return NextResponse.json({
      conversationId: conversation.public_id,
      hasLead: Boolean(conversation.lead_name),
      messages: rows as AiMessageRow[],
    });
  } catch (err) {
    console.error("[assistant] history fetch failed:", err);
    return NextResponse.json(
      { error: "تعذر تحميل المحادثة السابقة." },
      { status: 503 }
    );
  }
}
