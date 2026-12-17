import type { Metadata } from "next";
import { getDynamicContent } from "@/lib/contentStore";
import { DEFAULT_CONTACT } from "@/lib/siteConfig";
import { ProjectItem, ProjectStat, Language } from "@/types";
import Link from "next/link";
import { ArrowLeft, Mail, Phone, Clock, Code2, MessageCircle } from "lucide-react";
import { AiAssistant } from "@/components/layout/AiAssistant";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const { id } = await params;
  const query = await searchParams;
  const requestedLanguage = Array.isArray(query.lang) ? query.lang[0] : query.lang;
  const language: Language = requestedLanguage === "en" ? "en" : "ar";
  const content = await getDynamicContent();
  const project = content.projects[language].find(
    (p: ProjectItem) => p.id === id
  );

  if (!project) {
    return {
      title: "مشروع غير موجود | aptdev",
    };
  }

  return {
    title: `${project.title} | aptdev`,
    description: project.tagline || project.description,
    openGraph: {
      title: `${project.title} | aptdev`,
      description: project.tagline || project.description,
      type: "website",
      images: [
        {
          url: project.image,
          width: 1200,
          height: 630,
          alt: project.title,
        },
      ],
    },
  };
}

export default async function ProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const requestedLanguage = Array.isArray(query.lang) ? query.lang[0] : query.lang;
  const language: Language = requestedLanguage === "en" ? "en" : "ar";
  const isRTL = language === "ar";

  const data = await getDynamicContent();
  const project = data.projects[language].find(
    (p: ProjectItem) => p.id === id
  ) as ProjectItem;

  let contact = DEFAULT_CONTACT;
  try {
    const content = await getDynamicContent();
    contact = content.contact || DEFAULT_CONTACT;
  } catch {
    // تجاهل الخطأ واستخدام القيم الافتراضية
  }

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
        <div className="max-w-md">
          <h1 className="text-3xl font-bold text-[#131423] mb-4">
            {isRTL ? "المشروع غير موجود" : "Project Not Found"}
          </h1>
          <p className="text-[#535461] mb-6">
            {isRTL
              ? "عذراً، المشروع الذي تبحث عنه غير متاح حالياً."
              : "Sorry, the project you're looking for is not available."}
          </p>
          <Link
            href={`/?lang=${language}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#0069b0] to-[#422991] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all"
          >
            <span>{isRTL ? "العودة للرئيسية" : "Back to Home"}</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <article
      className="min-h-screen bg-[#fcfeff] text-[#131423] overflow-x-hidden"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* Header Navigation */}
      <header className="fixed top-0 left-0 w-full z-40 bg-[#fcfeff]/80 backdrop-blur-sm border-b border-[#131423]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href={`/projects?lang=${language}`}
            className="flex items-center gap-2 text-[#0069b0] font-bold text-sm hover:text-[#422991] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isRTL ? "العودة للأعمال" : "Back to Projects"}</span>
          </Link>

          <div className="flex items-center gap-3">
            {contact.email && <a
              href={`mailto:${contact.email}?subject=${encodeURIComponent(
                `استفسار حول مشروع: ${project.title}`
              )}`}
              className="p-2 rounded-full bg-white border border-[#131423]/10 text-[#131423] hover:text-[#0069b0] hover:border-[#0069b0]/30 transition-all"
              title="تواصل عبر البريد الإلكتروني"
            >
              <Mail className="w-4 h-4" />
            </a>}
            {contact.whatsappNumber.replace(/\D/g, "").length >= 8 && <a
              href={`https://wa.me/${contact.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(
                `مرحباً، أود الاستفسار حول مشروع: ${project.title}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-[#0069b0] text-white hover:bg-[#422991] transition-all"
              title="تواصل عبر واتساب"
            >
              <MessageCircle className="w-4 h-4" />
            </a>}
          </div>
        </div>
      </header>

      <main className="relative pt-24 pb-20">
        {/* Hero Banner with Project Image */}
        <section className="relative overflow-hidden">
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#fcfeff] to-white"
          />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Badge & Category */}
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#e7f4ff] text-[#0069b0] text-xs font-bold mb-4">
                {project.tag}
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-[#535461]">
                <Code2 className="w-3 h-3" />
                <span>{project.category}</span>
              </div>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#131423] leading-tight mb-6">
              {project.title}
            </h1>

            <p className="text-lg sm:text-xl text-[#535461] leading-relaxed max-w-2xl mb-8">
              {project.tagline}
            </p>

            {/* Stats */}
            {project.stats && project.stats.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mb-8 border-t border-[#131423]/10 pt-8">
                {(project.stats as ProjectStat[]).map((stat, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-white border border-[#131423]/10"
                  >
                    <span className="text-xs font-mono text-[#535461] block mb-1">
                      {stat.label}
                    </span>
                    <span className="text-2xl font-bold text-[#131423]">
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* System Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#131423] text-white text-xs font-bold shadow-lg shadow-[#131423]/20">
              {project.systemBadge}
            </div>
          </div>

          {/* Project Image */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-[#131423]/10">
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-[400px] sm:h-[500px] object-cover"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <span className="bg-[#0069b0]/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold">
                  تصيير فوري بدقة عالية
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Project Description & Details */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12">
            <div className="space-y-8">
              <h2 className="text-3xl font-extrabold text-[#131423] tracking-tight">
                عن المشروع
              </h2>
              <p className="text-[#535461] leading-relaxed text-lg">
                {project.description}
              </p>

              {/* Tech Tags */}
              <div>
                <h3 className="text-sm font-bold text-[#131423] mb-3 flex items-center gap-2">
                  <Code2 className="w-3 h-3 text-[#0069b0]" />
                  التقنيات المستخدمة
                </h3>
                <div className="flex flex-wrap gap-2">
                  {project.techTags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-lg bg-[#f8fafc] border border-[#131423]/10 text-xs font-mono text-[#535461]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {/* Info Card */}
              <div className="p-6 rounded-3xl bg-white border border-[#131423]/10 shadow-sm">
                <h3 className="text-sm font-bold text-[#131423] mb-4 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#0069b0]" />
                  تفاصيل المشروع
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between border-b border-[#131423]/5 pb-2">
                    <span className="text-sm text-[#535461]">الفئة</span>
                    <span className="text-sm font-semibold text-[#131423]">
                      {project.category}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#131423]/5 pb-2">
                    <span className="text-sm text-[#535461]">الشركة</span>
                    <span className="text-sm font-semibold text-[#131423]">
                      aptdev Studio
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#131423]/5 pb-2">
                    <span className="text-sm text-[#535461]">اللغة</span>
                    <span className="text-sm font-semibold text-[#131423]">
                      {isRTL ? "العربية" : "English"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#535461]">الحالة</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#e7f4ff] text-[#0069b0] text-[10px] font-bold">
                      مكتمل
                    </span>
                  </div>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href="/#contact"
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-3xl bg-gradient-to-r from-[#0069b0] to-[#422991] text-white text-sm font-bold shadow-lg shadow-[#0069b0]/25 hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
                >
                  <span>طلب مشروع مماثل</span>
                </Link>
                {contact.email && <a
                  href={`mailto:${contact.email}?subject=${encodeURIComponent(
                    `استفسار: ${project.title}`
                  )}`}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-3xl bg-white border border-[#131423]/10 text-sm font-bold text-[#131423] shadow-sm hover:bg-[#f8fafc] transition-all"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>مراسلتنا</span>
                </a>}
              </div>
            </div>
          </div>
        </section>

        {/* Related Projects */}
        <section className="bg-white border-t border-[#131423]/10 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-2xl font-bold text-[#131423]">
                {isRTL ? "أعمال مشابهة" : "Related Projects"}
              </h2>
              <Link
                href={`/projects?lang=${language}`}
                className="text-xs font-bold text-[#0069b0] hover:text-[#422991] transition-colors"
              >
                {isRTL ? "عرض كافة الأعمال" : "View All Projects"}
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.projects[language]
                .filter((p: ProjectItem) => p.id !== project.id)
                .slice(0, 3)
                .map((related: ProjectItem) => (
                  <Link
                    key={related.id}
                    href={`/projects/${related.id}?lang=${language}`}
                    className="block group"
                  >
                    <div className="xlinky-card p-6 rounded-3xl">
                      <div className="h-48 rounded-2xl overflow-hidden mb-6 relative">
                        <img
                          src={related.image}
                          alt={related.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="flex items-start justify-between mb-2">
                        <span className="text-[10px] font-mono text-[#535461]">
                          {related.tag}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            related.badgeColor === "primary"
                              ? "bg-[#e7f4ff] text-[#0069b0]"
                              : "bg-[#f0f0ff] text-[#422991]"
                          }`}
                        >
                          {related.categoryKey?.toUpperCase()}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#131423] group-hover:text-[#0069b0] transition-colors mb-2">
                        {related.title}
                      </h3>
                      <p className="text-xs text-[#535461] line-clamp-2 mb-4">
                        {related.description}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#131423]">
                          {isRTL ? "عرض الدراسة" : "View Case Study"}
                        </span>
                        <ArrowLeft className="w-3 h-3 text-[#0069b0]" />
                      </div>
                    </div>
                  </Link>
                ))}
            </div>
          </div>
        </section>
      </main>

      {process.env.GEMINI_API_KEY && <AiAssistant contact={contact} />}
    </article>
  );
}
