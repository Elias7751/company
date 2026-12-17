"use client";

import React, { useEffect, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";

interface WhatsAppForm {
  name: string;
  contact: string;
  details: string;
}

/** نموذج مختصر يجهّز تفاصيل العميل في رسالة واتساب إلى الرقم المسجل. */
export const WhatsAppButton: React.FC<{ number: string }> = ({ number }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<WhatsAppForm>({ name: "", contact: "", details: "" });
  const digits = (number || "").replace(/\D/g, "");

  useEffect(() => {
    if (!isOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  if (digits.length < 8) return null;

  const sendToWhatsApp = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = [
      "مرحباً aptdev، أود التواصل بخصوص مشروع.",
      `الاسم: ${form.name.trim()}`,
      form.contact.trim() ? `رقم الهاتف أو البريد: ${form.contact.trim()}` : "",
      `تفاصيل الطلب: ${form.details.trim()}`,
    ]
      .filter(Boolean)
      .join("\n");

    window.open(
      `https://wa.me/${digits}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
    setIsOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="تواصل معنا عبر واتساب"
        className="fixed bottom-5 left-5 sm:bottom-7 sm:left-7 z-40 group flex items-center gap-2"
      >
        <span className="hidden sm:inline-flex items-center px-3 py-2 rounded-full bg-white text-[#131423] text-xs font-bold shadow-lg border border-[#131423]/10 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
          اكتب تفاصيل طلبك
        </span>
        <span className="relative w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-xl shadow-[#25D366]/35 hover:scale-110 active:scale-95 transition-transform duration-200">
          <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-20" />
          <MessageCircle className="w-7 h-7 relative z-10 fill-current" />
        </span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#131423]/40 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="whatsapp-dialog-title"
            dir="rtl"
            className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/70 bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between bg-gradient-to-l from-[#0069b0] to-[#422991] px-5 py-4 text-white">
              <div>
                <h2 id="whatsapp-dialog-title" className="font-bold">تواصل معنا عبر واتساب</h2>
                <p className="mt-1 text-xs text-white/80">اكتب تفاصيل طلبك وسنكون سعداء بمساعدتك</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="إغلاق النموذج"
                className="rounded-full p-2 transition hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <form onSubmit={sendToWhatsApp} className="space-y-4 p-5 sm:p-6">
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-[#131423]">الاسم</span>
                <input
                  required
                  autoFocus
                  maxLength={100}
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="اكتب اسمك"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#0069b0] focus:bg-white focus:ring-4 focus:ring-[#0069b0]/10"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-[#131423]">رقم التواصل أو البريد <span className="font-normal text-slate-400">(اختياري)</span></span>
                <input
                  type="text"
                  maxLength={150}
                  value={form.contact}
                  onChange={(event) => setForm({ ...form, contact: event.target.value })}
                  placeholder="كيف يمكننا التواصل معك؟"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#0069b0] focus:bg-white focus:ring-4 focus:ring-[#0069b0]/10"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-[#131423]">تفاصيل المشروع أو استفسارك</span>
                <textarea
                  required
                  minLength={5}
                  maxLength={2000}
                  rows={5}
                  value={form.details}
                  onChange={(event) => setForm({ ...form, details: event.target.value })}
                  placeholder="اكتب ما تحتاجه، وسنستقبل التفاصيل في واتساب..."
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-[#0069b0] focus:bg-white focus:ring-4 focus:ring-[#0069b0]/10"
                />
              </label>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 font-bold text-white shadow-lg shadow-[#25D366]/20 transition hover:bg-[#20bd5a] active:scale-[.99]"
              >
                <Send className="h-4 w-4" />
                متابعة وإرسال عبر واتساب
              </button>
              <p className="text-center text-xs text-slate-500">ستفتح واتساب برسالتك جاهزة، ثم اضغط إرسال لإيصالها.</p>
            </form>
          </section>
        </div>
      )}
    </>
  );
};
