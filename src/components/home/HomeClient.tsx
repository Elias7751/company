"use client";

import React, { useEffect } from "react";
import { XlinkyNavbar } from "@/components/layout/XlinkyNavbar";
import { XlinkyHero } from "@/components/sections/XlinkyHero";
import { XlinkyFeatures } from "@/components/sections/XlinkyFeatures";
import { XlinkyAbout } from "@/components/sections/XlinkyAbout";
import { XlinkyServices } from "@/components/sections/XlinkyServices";
import { XlinkyProjects } from "@/components/sections/XlinkyProjects";
import { XlinkyContact } from "@/components/sections/XlinkyContact";
import { XlinkyFaq } from "@/components/sections/XlinkyFaq";
import { XlinkyFooter } from "@/components/layout/XlinkyFooter";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { AiAssistant } from "@/components/layout/AiAssistant";
import type { ContactSettings, ProjectItem, ServiceItem } from "@/types";

export const HomeClient: React.FC<{
  contact: ContactSettings;
  projects?: { ar: ProjectItem[]; en: ProjectItem[] };
  services?: { ar: ServiceItem[]; en: ServiceItem[] };
  aiEnabled: boolean;
}> = ({ contact, projects, services, aiEnabled }) => {
  useEffect(() => {
    document.documentElement.lang = "ar";
    document.documentElement.dir = "rtl";
  }, []);

  return (
    <div
      className="relative min-h-screen bg-[#fcfeff] text-[#131423] overflow-x-hidden selection:bg-[#0069b0] selection:text-white"
      dir="rtl"
    >
      {/* 1. Floating Header Navigation */}
      <XlinkyNavbar />

      {/* Main Content Sections (Exact X-Linky Sequence) */}
      <main className="w-full flex flex-col">
        {/* 2. Hero Section */}
        <XlinkyHero />

        {/* 3. Features Section (لماذا XLinkY ؟) */}
        <XlinkyFeatures />

        {/* 4. About Us Section (من نحن + Bash Terminal) */}
        <XlinkyAbout />

        {/* 5. Services Section (خدمات XLinkY التقنية المتكاملة) */}
        <XlinkyServices services={services} />

        {/* 6. Projects Section (أعمالنا المختارة) */}
        <XlinkyProjects projects={projects} />

        {/* 7. Contact Section (نموذج التواصل) */}
        <XlinkyContact contact={contact} />

        {/* 8. FAQ Section (أكثر الأسئلة التي يطرحها عملاؤنا) */}
        <XlinkyFaq />
      </main>

      {/* 9. Official XLinkY Footer */}
      <XlinkyFooter contact={contact} />

      {/* Floating WhatsApp CTA */}
      <WhatsAppButton number={contact.whatsappNumber} />

      {/* AI assistant (lead capture + archived conversations) */}
      {aiEnabled && <AiAssistant contact={contact} />}
    </div>
  );
};
