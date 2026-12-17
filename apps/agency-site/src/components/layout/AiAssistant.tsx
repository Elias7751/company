"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bot,
  X,
  Send,
  Loader2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  UserRound,
} from "lucide-react";
import { saveAiLead } from "@/app/actions/ai";
import type { ContactSettings } from "@/types";

const STORAGE_KEY = "aptdev_ai_conversation";
const TOKEN_STORAGE_KEY = "aptdev_ai_access_token";

interface ChatMessage {
  key: string;
  role: "user" | "assistant" | "system";
  content: string;
}

const SUGGESTIONS = [
  "ما الخدمات التي تقدمونها؟",
  "كم تكلفة تصميم موقع؟",
  "أريد عرض سعر لمشروعي",
  "كيف أتواصل معكم؟",
];

const GREETING =
  "مرحباً 👋 أنا مساعد aptdev الذكي. أقدر أساعدك في معرفة خدماتنا، مناقشة فكرتك، أو توجيهك للفريق المناسب. كيف أقدر أساعدك اليوم؟";

export const AiAssistant: React.FC<{ contact: ContactSettings }> = ({ contact }) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [hasLead, setHasLead] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);

  const [leadOpen, setLeadOpen] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadContact, setLeadContact] = useState("");
  const [leadNote, setLeadNote] = useState("");
  const [leadSaving, setLeadSaving] = useState(false);
  const [leadError, setLeadError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setConversationId(stored);
      const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (storedToken) setAccessToken(storedToken);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!open || historyLoaded || !conversationId) return;
    setHistoryLoaded(true);

    fetch(`/api/assistant?id=${encodeURIComponent(conversationId)}`, {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("history");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data.messages) && data.messages.length > 0) {
          setMessages(
            data.messages.map((m: { id: number; role: ChatMessage["role"]; content: string }) => ({
              key: `db-${m.id}`,
              role: m.role,
              content: m.content,
            }))
          );
        }
        if (data.hasLead) setHasLead(true);
      })
      .catch(() => {
        // Start a fresh chat if the stored conversation is unavailable.
        try {
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem(TOKEN_STORAGE_KEY);
        } catch {
          // ignore
        }
        setConversationId(null);
        setAccessToken(null);
      });
  }, [open, historyLoaded, conversationId, accessToken]);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, sending, open, leadOpen]);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 250);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const sendMessage = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || sending) return;

    setError("");
    setInput("");
    const userKey = `local-user-${Date.now()}`;
    const nextMessages = [
      ...messages,
      { key: userKey, role: "user" as const, content: text },
    ];
    setMessages(nextMessages);
    setSending(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          conversationId,
          accessToken,
          history: nextMessages
            .filter((m) => m.role !== "system")
            .slice(-8)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json().catch(() => null);

      if (data?.conversationId) {
        setConversationId(data.conversationId);
        if (data.accessToken) setAccessToken(data.accessToken);
        try {
          localStorage.setItem(STORAGE_KEY, data.conversationId);
          if (data.accessToken) localStorage.setItem(TOKEN_STORAGE_KEY, data.accessToken);
        } catch {
          // ignore
        }
      }

      if (!res.ok || !data?.reply) {
        setError(
          data?.error || "تعذر الحصول على رد حالياً. حاول مرة أخرى أو تواصل عبر واتساب."
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          key: `local-bot-${Date.now()}`,
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch {
      setError("تعذر الاتصال بالمساعد. تحقق من اتصالك بالإنترنت وحاول مرة أخرى.");
    } finally {
      setSending(false);
    }
  };

  const submitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError("");
    setLeadSaving(true);
    try {
      const res = await saveAiLead({
        conversationId,
        accessToken,
        name: leadName,
        contact: leadContact,
        note: leadNote,
      });
      if (!res.success) {
        setLeadError(res.error || "تعذر حفظ البيانات. حاول مرة أخرى.");
        return;
      }
      if (res.conversationId) {
        setConversationId(res.conversationId);
        if (res.accessToken) setAccessToken(res.accessToken);
        try {
          localStorage.setItem(STORAGE_KEY, res.conversationId);
          if (res.accessToken) localStorage.setItem(TOKEN_STORAGE_KEY, res.accessToken);
        } catch {
          // ignore
        }
      }
      setHasLead(true);
      setLeadOpen(false);
      setLeadName("");
      setLeadContact("");
      setLeadNote("");
      setMessages((prev) => [
        ...prev,
        {
          key: `local-system-${Date.now()}`,
          role: "system",
          content: "تم استلام بياناتك بنجاح ✅ سيتواصل معك فريق aptdev في أقرب وقت.",
        },
      ]);
    } catch {
      setLeadError("تعذر حفظ البيانات. حاول مرة أخرى.");
    } finally {
      setLeadSaving(false);
    }
  };

  const resetConversation = () => {
    setMessages([]);
    setConversationId(null);
    setAccessToken(null);
    setHasLead(false);
    setError("");
    setLeadOpen(false);
    setHistoryLoaded(true);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <>
      {/* Floating launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "إغلاق المساعد الذكي" : "فتح المساعد الذكي"}
        className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 w-14 h-14 rounded-full bg-gradient-to-tr from-[#0069b0] to-[#422991] text-white flex items-center justify-center shadow-xl shadow-[#0069b0]/30 hover:scale-110 active:scale-95 transition-transform duration-200"
      >
        {open ? (
          <X className="w-6 h-6" />
        ) : (
          <>
            <span className="absolute inset-0 rounded-full bg-[#0069b0]/40 animate-ping opacity-20" />
            <Bot className="w-7 h-7 relative z-10" />
            <span className="absolute -top-0.5 -left-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white" />
          </>
        )}
      </button>

      {/* Panel */}
      {open && (
        <div
          dir="rtl"
          className="fixed bottom-24 right-3 left-3 sm:left-auto sm:right-7 sm:w-[400px] z-40 rounded-3xl bg-[#fcfeff] border border-[#131423]/10 shadow-2xl overflow-hidden flex flex-col h-[min(72vh,560px)]"
        >
          {/* Header */}
          <div className="relative bg-gradient-to-l from-[#0069b0] to-[#422991] text-white px-4 py-3.5 shrink-0">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4.5 h-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-tight">مساعد aptdev الذكي</p>
                  <p className="text-[10px] text-white/75 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                    متصل الآن — ردود فورية
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={resetConversation}
                  className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
                  title="محادثة جديدة"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
                  aria-label="إغلاق"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3.5 py-4 flex flex-col gap-3 bg-[#fcfeff]">
            {messages.length === 0 && (
              <div className="flex items-start gap-2">
                <span className="w-8 h-8 rounded-full bg-[#e7f4ff] text-[#0069b0] flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </span>
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-white border border-[#131423]/10 px-3.5 py-2.5 text-[13px] leading-relaxed text-[#131423] shadow-sm whitespace-pre-wrap">
                  {GREETING}
                </div>
              </div>
            )}

            {messages.map((msg) => {
              if (msg.role === "system") {
                return (
                  <div
                    key={msg.key}
                    className="mx-auto flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1.5 text-center max-w-[90%]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{msg.content}</span>
                  </div>
                );
              }

              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.key}
                  className={`flex items-start gap-2 ${isUser ? "flex-row-reverse" : ""}`}
                >
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      isUser
                        ? "bg-[#e7f4ff] text-[#0069b0]"
                        : "bg-[#f0f0ff] text-[#422991]"
                    }`}
                  >
                    {isUser ? <UserRound className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </span>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? "bg-gradient-to-l from-[#0069b0] to-[#422991] text-white rounded-tr-sm shadow-md"
                        : "bg-white border border-[#131423]/10 text-[#131423] rounded-tl-sm shadow-sm"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-[#f0f0ff] text-[#422991] flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </span>
                <div className="bg-white border border-[#131423]/10 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0069b0] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0069b0] animate-bounce [animation-delay:120ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0069b0] animate-bounce [animation-delay:240ms]" />
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {messages.length === 0 && !sending && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendMessage(s)}
                    className="px-2.5 py-1.5 rounded-full bg-white border border-[#131423]/10 text-[11px] font-medium text-[#535461] hover:text-[#0069b0] hover:border-[#0069b0]/40 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Lead form */}
          {leadOpen && (
            <form
              onSubmit={submitLead}
              className="shrink-0 border-t border-[#131423]/10 bg-[#f6f9fc] px-3.5 py-3 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#131423]">
                  اترك بياناتك وسنتواصل معك
                </span>
                <button
                  type="button"
                  onClick={() => setLeadOpen(false)}
                  className="p-1 rounded-md text-[#535461] hover:text-[#131423]"
                  aria-label="إغلاق النموذج"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                type="text"
                required
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                placeholder="الاسم الكامل"
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#131423]/10 text-xs text-[#131423] focus:outline-none focus:border-[#0069b0]"
              />
              <input
                type="text"
                required
                value={leadContact}
                onChange={(e) => setLeadContact(e.target.value)}
                placeholder="رقم الجوال أو البريد الإلكتروني"
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#131423]/10 text-xs text-[#131423] focus:outline-none focus:border-[#0069b0]"
              />
              <textarea
                rows={2}
                value={leadNote}
                onChange={(e) => setLeadNote(e.target.value)}
                placeholder="وصف مختصر للمشروع (اختياري)"
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#131423]/10 text-xs text-[#131423] focus:outline-none focus:border-[#0069b0] resize-none"
              />
              {leadError && (
                <span className="text-[10px] text-rose-600">{leadError}</span>
              )}
              <button
                type="submit"
                disabled={leadSaving}
                className="w-full py-2 rounded-lg bg-gradient-to-l from-[#0069b0] to-[#422991] text-white text-[11px] font-bold hover:opacity-95 transition-opacity disabled:opacity-60 flex items-center justify-center gap-1.5"
              >
                {leadSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>جاري الإرسال...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>إرسال البيانات</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Composer */}
          <div className="shrink-0 border-t border-[#131423]/10 bg-white px-3 py-2.5 flex flex-col gap-1.5">
            {!hasLead && !leadOpen && (
              <button
                type="button"
                onClick={() => setLeadOpen(true)}
                className="self-start text-[10px] font-bold text-[#0069b0] hover:text-[#422991] flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" />
                اترك بياناتك ليتم التواصل معك
              </button>
            )}
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                maxLength={1500}
                placeholder="اكتب رسالتك..."
                className="flex-1 px-3.5 py-2.5 rounded-full bg-[#f6f9fc] border border-[#131423]/10 text-xs text-[#131423] placeholder-[#9aa3b2] focus:outline-none focus:border-[#0069b0] focus:ring-2 focus:ring-[#0069b0]/15"
              />
              <button
                type="button"
                onClick={() => sendMessage()}
                disabled={sending || !input.trim()}
                aria-label="إرسال"
                className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#0069b0] to-[#422991] text-white flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-transform disabled:opacity-50 disabled:hover:scale-100"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 rtl:-scale-x-100" />
                )}
              </button>
            </div>
            <p className="text-[9px] text-[#9aa3b2] text-center">
              مدعوم بالذكاء الاصطناعي — للتواصل الرسمي: {contact.email}
            </p>
          </div>
        </div>
      )}
    </>
  );
};
