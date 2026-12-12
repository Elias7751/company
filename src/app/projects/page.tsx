import type { Metadata } from "next";
import { getDynamicContent } from "@/lib/contentStore";
import { ProjectItem, Language } from "@/types";
import Link from "next/link";
import { ArrowLeft, Code2, Layers } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "أعمالنا | aptdev",
  description: "مشاريع aptdev في التصميم والتطوير والتجسيد المعماري والتقنيات الإبداعية.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const requestedLanguage = Array.isArray(params.lang) ? params.lang[0] : params.lang;
  const language: Language = requestedLanguage === "en" ? "en" : "ar";
  const isRTL = language === "ar";

  const data = await getDynamicContent();
  const projects: ProjectItem[] = data.projects[language];
  const categories = [
    { id: "all", label: isRTL ? "كافة المشاريع" : "All Projects" },
    { id: "cgi", label: isRTL ? "تجسيد معماري CGI" : "Architectural CGI" },
    { id: "webgl", label: isRTL ? "منصات و WebGL" : "WebGL & Platform" },
    { id: "motion", label: isRTL ? "هوية وأنيميشن" : "Motion & Brand" },
  ];
  const requestedCategory = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const selectedCategory = categories.some((category) => category.id === requestedCategory)
    ? requestedCategory!
    : "all";
  const filteredProjects = selectedCategory === "all"
    ? projects
    : projects.filter((project) => project.categoryKey === selectedCategory);

  return (
    <div className="min-h-screen bg-[#fcfeff] text-[#131423]">
      <header className="py-20 sm:py-28 text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#e7f4ff] text-[#0069b0] text-xs font-bold mb-3 inline-block">
            <Layers className="w-3 h-3" />
            <span>{isRTL ? "أعمالنا المختارة" : "Selected Works"}</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#131423] mb-6">
            {isRTL ? "أعمال مصممة" : "Crafted to"}
            <br />
            <span className="gradient-text-xlinky">
              {isRTL ? "تلهم العالم." : "Redefine Standards."}
            </span>
          </h1>
          <p className="text-lg text-[#535461] max-w-2xl mx-auto">
            {isRTL
              ? "مشاريع ريادية تم تنفيذها بهندسة برمجية متقدمة وتجسيد فائق الدقة // 2024 - 2025"
              : "Bespoke digital architecture, interactive WebGL, and sovereign CGI // 2024 - 2025"}
          </p>
        </div>
      </header>

      {/* Filter Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="flex flex-wrap gap-2 justify-center">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return <Link
              key={cat.id}
              href={`/projects?lang=${language}&category=${cat.id}`}
              aria-current={isSelected ? "page" : undefined}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0069b0] focus-visible:ring-offset-2 ${
                isSelected
                  ? "bg-[#0069b0] border-[#0069b0] text-white"
                  : "border-[#131423]/10 text-[#535461] hover:bg-[#0069b0] hover:text-white hover:border-[#0069b0]"
              }`}
            >
              {cat.label}
            </Link>;
          })}
        </div>
      </div>

      {/* Projects Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project: ProjectItem) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}?lang=${language}`}
              className="block group"
            >
              <div className="xlinky-card p-0 rounded-3xl overflow-hidden group hover:-translate-y-2 transition-all duration-300">
                <div className="h-56 relative overflow-hidden">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute top-4 left-4">
                    <span
                      className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase ${
                        project.badgeColor === "primary"
                          ? "bg-white/90 text-[#0069b0]"
                          : "bg-white/90 text-[#422991]"
                      }`}
                    >
                      {project.categoryKey?.toUpperCase()}
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="flex items-center justify-between">
                      <span className="bg-[#0069b0]/90 backdrop-blur text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-lg">
                        {isRTL ? "عرض الدراسة" : "View Case Study"}
                      </span>
                      <div className="w-8 h-8 rounded-full bg-[#0069b0] flex items-center justify-center text-white shadow-lg">
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-[10px] font-mono text-[#535461]">
                      {project.tag}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        project.badgeColor === "primary"
                          ? "bg-[#e7f4ff] text-[#0069b0]"
                          : "bg-[#f0f0ff] text-[#422991]"
                      }`}
                    >
                      {project.categoryKey?.toUpperCase()}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#131423] group-hover:text-[#0069b0] transition-colors mb-2">
                    {project.title}
                  </h3>
                  <p className="text-sm text-[#535461] line-clamp-2 mb-4">
                    {project.tagline}
                  </p>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0069b0]">
                    <span>{isRTL ? "عرض التفاصيل" : "View Details"}</span>
                    <ArrowLeft className="w-3 h-3" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
        {filteredProjects.length === 0 && (
          <p className="py-16 text-center text-sm text-[#535461]" role="status">
            {isRTL ? "لا توجد مشاريع ضمن هذا التصنيف حالياً." : "No projects are available in this category yet."}
          </p>
        )}
      </div>
    </div>
  );
}
