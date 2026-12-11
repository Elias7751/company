"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { WHATSAPP_MESSAGE } from "@/lib/siteConfig";

/**
 * Floating WhatsApp button.
 * الرقم يأتي من بيانات التواصل القابلة للتعديل في لوحة التحكم.
 */
export const WhatsAppButton: React.FC<{ number: string }> = ({ number }) => {
  const digits = (number || "").replace(/\D/g, "");
  if (!digits) return null;

  const href = `https://wa.me/${digits}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل معنا عبر واتساب"
      className="fixed bottom-5 left-5 sm:bottom-7 sm:left-7 z-40 group flex items-center gap-2"
    >
      <span className="hidden sm:inline-flex items-center px-3 py-2 rounded-full bg-white text-[#131423] text-xs font-bold shadow-lg border border-[#131423]/10 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
        تحدث معنا الآن
      </span>
      <span className="relative w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-xl shadow-[#25D366]/35 hover:scale-110 active:scale-95 transition-transform duration-200">
        <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-20" />
        <MessageCircle className="w-7 h-7 relative z-10 fill-current" />
      </span>
    </a>
  );
};
