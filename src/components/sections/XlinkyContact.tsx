"use client";

import React, { useState } from "react";
import {
  Send,
  Mail,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  ShieldCheck,
  Clock3,
  Phone,
  MapPin,
} from "lucide-react";
import { submitContact } from "@/app/actions/contact";
import { WHATSAPP_MESSAGE } from "@/lib/siteConfig";
import type { ContactSettings } from "@/types";

const DISCIPLINES = [
  "تطوير مواقع الويب",
  "تطبيقات الجوال",
  "الأنظمة الإدارية المؤسسية",
  "تحليل البيانات ولوحات المعلومات",
  "التصميم والمونتاج",
  "أخرى",
];

export const XlinkyContact: React.FC<{ contact: ContactSettings }> = ({ contact }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [discipline, setDiscipline] = useState(DISCIPLINES[0]);
  const [objective, setObjective] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const whatsappDigits = contact.whatsappNumber.replace(/\D/g, "");
  const phoneHref = contact.phone.replace(/[^\d+]/g, "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setResult(null);
    try {
      const res = await submitContact({ name, email, discipline, objective });
      if (res.success) {
        setResult({
          type: "success",
          message: "تم استلام رسالتك بنجاح! سيتواصل معك فريق aptdev في أقرب وقت.",
        });
        setName("");
        setEmail("");
        setObjective("");
        setDiscipline(DISCIPLINES[0]);
      } else {
        setResult({ type: "error", message: res.error || "حدث خطأ غير متوقع، حاول مرة أخرى." });
      }
    } catch {
      setResult({
        type: "error",
        message: "تعذر إرسال الرسالة. يرجى المحاولة لاحقاً أو التواصل عبر واتساب.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="contact"
      dir="rtl"
      className="relative py-20 sm:py-28 bg-[#fcfeff] border-t border-[#131423]/5 overflow-hidden"
    >
      {/* Ambient gradient accents */}
      <div className="absolute -top-24 left-1/4 w-96 h-96 bg-[#0069b0]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-[#422991]/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#e7f4ff] text-[#0069b0] text-xs font-bold mb-3 shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>تواصل معنا</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#131423]">
            لنبدأ <span className="gradient-text-xlinky">مشروعك القادم</span> معاً
          </h2>
          <p className="text-sm sm:text-base text-[#535461] mt-3 leading-relaxed">
            أرسل تفاصيل فكرتك، وسيراجع فريق aptdev رسالتك ويتواصل معك عبر بيانات الاتصال التي أدخلتها.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-10 items-start">
          {/* Info Column */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            <div className="xlinky-card rounded-3xl p-6 sm:p-8 flex flex-col gap-5">
              <h3 className="text-lg font-bold text-[#131423]">قنوات التواصل المباشر</h3>

              {contact.email && <a
                href={`mailto:${contact.email}`}
                className="flex items-center gap-3 p-3 rounded-2xl bg-[#f6f9fc] hover:bg-[#e7f4ff] transition-colors group"
              >
                <span className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#0069b0] shadow-sm group-hover:scale-105 transition-transform">
                  <Mail className="w-5 h-5" />
                </span>
                <span className="flex flex-col text-start">
                  <span className="text-[11px] text-[#535461]">البريد الإلكتروني</span>
                  <span dir="ltr" className="text-sm font-bold text-[#131423]">
                    {contact.email}
                  </span>
                </span>
              </a>}

              {whatsappDigits.length >= 8 && <a
                href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                  WHATSAPP_MESSAGE
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-2xl bg-[#f0fdf4] hover:bg-[#dcfce7] transition-colors group"
              >
                <span className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#16a34a] shadow-sm group-hover:scale-105 transition-transform">
                  <MessageCircle className="w-5 h-5" />
                </span>
                <span className="flex flex-col text-start">
                  <span className="text-[11px] text-[#535461]">واتساب</span>
                  <span className="text-sm font-bold text-[#131423]">محادثة فورية مع الفريق</span>
                </span>
              </a>}

              {phoneHref.length >= 6 && <a
                href={`tel:${phoneHref}`}
                className="flex items-center gap-3 p-3 rounded-2xl bg-[#f6f9fc] hover:bg-[#e7f4ff] transition-colors group"
              >
                <span className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#0069b0] shadow-sm group-hover:scale-105 transition-transform">
                  <Phone className="w-5 h-5" />
                </span>
                <span className="flex flex-col text-start">
                  <span className="text-[11px] text-[#535461]">الهاتف</span>
                  <span dir="ltr" className="text-sm font-bold text-[#131423]">
                    {contact.phone}
                  </span>
                </span>
              </a>}

              {!contact.email && whatsappDigits.length < 8 && phoneHref.length < 6 && (
                <p className="text-xs text-[#535461] leading-relaxed">
                  استخدم النموذج لإرسال رسالتك، وسيتم تحديث قنوات التواصل المباشر قريبًا.
                </p>
              )}

              <div className="hairline-divider sm:block hidden" />

              <ul className="flex flex-col gap-3 text-xs text-[#535461]">
                <li className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0069b0]" />
                  <span>{contact.location}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock3 className="w-4 h-4 text-[#0069b0]" />
                  <span>نراجع الرسائل ونتواصل معك في أقرب وقت</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#0069b0]" />
                  <span>سرية تامة لبيانات ومرفقات مشروعك</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0069b0]" />
                  <span>استشارة أولية مجانية بدون التزام</span>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl p-6 bg-gradient-to-br from-[#0069b0] to-[#422991] text-white relative overflow-hidden">
              <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
              <p className="text-sm font-semibold leading-relaxed relative z-10">
                «نبني أنظمة رقمية تعمل بدقة، وتنمو مع أعمالك.»
              </p>
              <span className="text-[11px] text-white/70 mt-2 block relative z-10">
                فريق aptdev للأنظمة والحلول الرقمية
              </span>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-3">
            <form
              onSubmit={handleSubmit}
              className="xlinky-card rounded-3xl p-6 sm:p-8 flex flex-col gap-5"
            >
              {result && (
                <div
                  className={`p-4 rounded-2xl border flex items-start gap-3 text-sm ${
                    result.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-rose-50 border-rose-200 text-rose-800"
                  }`}
                  role="status"
                >
                  {result.type === "success" ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  )}
                  <span className="leading-relaxed">{result.message}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-name" className="text-xs font-bold text-[#131423]">
                    الاسم الكامل <span className="text-[#0069b0]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={255}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: محمد العتيبي"
                    className="w-full px-4 py-3 rounded-xl bg-[#f6f9fc] border border-[#131423]/10 text-sm text-[#131423] placeholder-[#9aa3b2] focus:outline-none focus:border-[#0069b0] focus:ring-2 focus:ring-[#0069b0]/15 transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-email" className="text-xs font-bold text-[#131423]">
                    البريد الإلكتروني <span className="text-[#0069b0]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    dir="ltr"
                    className="w-full px-4 py-3 rounded-xl bg-[#f6f9fc] border border-[#131423]/10 text-sm text-[#131423] placeholder-[#9aa3b2] focus:outline-none focus:border-[#0069b0] focus:ring-2 focus:ring-[#0069b0]/15 transition-all text-start"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-discipline" className="text-xs font-bold text-[#131423]">
                  مجال المشروع
                </label>
                <select
                  id="contact-discipline"
                  value={discipline}
                  onChange={(e) => setDiscipline(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#f6f9fc] border border-[#131423]/10 text-sm text-[#131423] focus:outline-none focus:border-[#0069b0] focus:ring-2 focus:ring-[#0069b0]/15 transition-all"
                >
                  {DISCIPLINES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-objective" className="text-xs font-bold text-[#131423]">
                  تفاصيل المشروع <span className="text-[#0069b0]">*</span>
                </label>
                <textarea
                  id="contact-objective"
                  required
                  minLength={5}
                  maxLength={5000}
                  rows={5}
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="اشرح لنا فكرتك، أهدافك، والميزانية أو الجدول الزمني المتوقع..."
                  className="w-full px-4 py-3 rounded-xl bg-[#f6f9fc] border border-[#131423]/10 text-sm text-[#131423] placeholder-[#9aa3b2] focus:outline-none focus:border-[#0069b0] focus:ring-2 focus:ring-[#0069b0]/15 transition-all resize-y"
                />
                <span className="text-[10px] text-[#9aa3b2] self-end">
                  {objective.length} / 5000
                </span>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#0069b0] to-[#422991] text-white text-sm font-bold shadow-md shadow-[#0069b0]/25 hover:shadow-lg hover:shadow-[#0069b0]/35 hover:scale-[1.01] active:scale-95 transition-all disabled:opacity-60 disabled:hover:scale-100"
              >
                {sending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري الإرسال...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>إرسال الرسالة</span>
                  </>
                )}
              </button>

              <p className="text-[11px] text-[#9aa3b2] text-center leading-relaxed">
                بإرسالك الرسالة أنت توافق على أن يتواصل معك فريق aptdev بخصوص استفسارك فقط.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
