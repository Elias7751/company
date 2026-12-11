import { getDynamicContent } from "@/lib/contentStore";
import { DEFAULT_CONTACT } from "@/lib/siteConfig";
import { HomeClient } from "@/components/home/HomeClient";
import type { ContactSettings } from "@/types";

// بيانات التواصل قابلة للتعديل من لوحة التحكم، لذلك نقرأها عند كل طلب.
export const dynamic = "force-dynamic";

export default async function Home() {
  let contact: ContactSettings = DEFAULT_CONTACT;
  try {
    const content = await getDynamicContent();
    contact = content.contact || DEFAULT_CONTACT;
  } catch {
    // في حال تعذر قراءة ملف المحتوى نستخدم القيم الافتراضية
  }

  return (
    <HomeClient
      contact={contact}
      aiEnabled={Boolean(process.env.GEMINI_API_KEY)}
    />
  );
}
