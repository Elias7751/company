import { getDynamicContent, type ContentStoreData } from "@/lib/contentStore";
import { DEFAULT_CONTACT } from "@/lib/siteConfig";
import { HomeClient } from "@/components/home/HomeClient";
import type { ContactSettings } from "@/types";

// المحتوى قابل للتعديل من لوحة التحكم، لذلك نقرأه عند كل طلب.
export const dynamic = "force-dynamic";

export default async function Home() {
  let contact: ContactSettings = DEFAULT_CONTACT;
  let projects: ContentStoreData["projects"] | undefined;
  let services: ContentStoreData["services"] | undefined;

  try {
    const content = await getDynamicContent();
    contact = content.contact || DEFAULT_CONTACT;
    projects = content.projects;
    services = content.services;
  } catch {
    // في حال تعذر قراءة ملف المحتوى نستخدم القيم الافتراضية
  }

  return (
    <HomeClient
      contact={contact}
      projects={projects}
      services={services}
      aiEnabled={Boolean(process.env.GEMINI_API_KEY)}
    />
  );
}
