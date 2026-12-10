"use client";

import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function RootLayout() {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <Navbar lang="ar" onLanguageChange={() => {}} />
        <main>{/* children will be injected */}</main>
        <Footer lang="ar" />
      </body>
    </html>
  );
}
