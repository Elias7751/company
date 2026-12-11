import type { ContactSettings } from "@/types";

/**
 * بيانات التواصل الافتراضية.
 * تُعدَّل من لوحة التحكم (تبويب بيانات التواصل) وتُحفظ في data/content.json.
 * هذه القيم تُستخدم كبيانات أولية فقط عند عدم وجود إعدادات محفوظة.
 */
export const DEFAULT_CONTACT: ContactSettings = {
  email: "contact@aptdev.com",
  phone: "+966 50 000 0000",
  whatsappNumber: "966500000000",
  location: "المملكة العربية السعودية / الشرق الأوسط & عالمياً",
};

export const WHATSAPP_MESSAGE =
  "مرحباً aptdev، أود مناقشة مشروع جديد مع فريقكم.";
