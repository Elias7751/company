export type Language = "en" | "ar";

export interface ProjectStat {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  tag: string;
  category: string;
  categoryKey?: string;
  title: string;
  tagline?: string;
  description: string;
  techTags: string[];
  systemBadge: string;
  badgeColor?: string;
  image: string;
  link: string;
  featured?: boolean;
  stats?: ProjectStat[];
}

export interface ServiceItem {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  tags: string[];
  spanCols?: number;
  glowColor?: "primary" | "secondary" | string;
}

export interface ContactSettings {
  email: string;
  phone: string;
  /** رقم واتساب بصيغة دولية بدون + أو مسافات */
  whatsappNumber: string;
  location: string;
}

export interface MetricItem {
  value: string;
  label: string;
  description: string;
  icon: string;
  accent: "primary" | "secondary";
}

export interface ProcessPhase {
  phase: string;
  step: string;
  title: string;
  description: string;
  timeline: string;
  icon: string;
}
