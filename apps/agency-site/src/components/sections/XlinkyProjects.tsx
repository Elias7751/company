"use client";

import { siteData } from "@/lib/data";
import { ProjectItem } from "@/types";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";

export const XlinkyProjects: React.FC<{
  projects?: { ar: ProjectItem[]; en: ProjectItem[] };
}> = ({ projects: dynamicProjects }) => {
  const [lang, setLang] = useState<"ar" | "en">("ar");

  useEffect(() => {
    const htmlLang = document.documentElement.lang;
    if (htmlLang === "en" || htmlLang === "ar") {
      setLang(htmlLang);
    }
  }, []);

  const projects: ProjectItem[] =
    dynamicProjects?.[lang]?.length
      ? dynamicProjects[lang]
      : siteData[lang].portfolioSection.items;
  const isRTL = lang === "ar";

  return (
    <section id="work" className="py-20 sm:py-28 bg-[#ffffff] border-t border-[#131423]/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#e7f4ff] text-[#0069b0] text-xs font-bold mb-3 shadow-xs">
            <span>أعمالنا</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#131423]">
            أعمال <span className="gradient-text-xlinky">aptdev</span> التقنية
          </h2>
          <p className="text-sm sm:text-base text-[#535461] mt-3 leading-relaxed">
            مشاريع ريادية تم تنفيذها بهندسة برمجية متقدمة وتجسيد فائق الدقة.
          </p>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project: ProjectItem) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}?lang=${lang}`}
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
                    <span className="px-2.5 py-1 rounded text-[10px] font-bold uppercase bg-white/90 text-[#0069b0] shadow-sm">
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

        {/* View All Button */}
        <div className="mt-12 text-center">
          <Link
            href={`/projects?lang=${lang}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#0069b0] to-[#422991] text-white text-xs font-bold shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95 transition-all duration-200"
          >
            <span>{isRTL ? "عرض كافة الأعمال" : "View All Projects"}</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
};
