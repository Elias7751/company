"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  fetchContent,
  upsertProject,
  removeProject,
  upsertService,
  removeService,
  loginAdmin,
  logoutAdmin,
  verifyAdminSession,
  updateContactInfo,
} from "@/app/actions/content";
import {
  fetchContacts,
  updateContactStatus,
  deleteContact,
} from "@/app/actions/contact";
import type { ContactRow } from "@/lib/db";
import {
  fetchAiConversations,
  fetchAiConversation,
  deleteAiConversation,
} from "@/app/actions/ai";
import type { AiConversationSummary, AiMessageRow } from "@/lib/db";
import { getSystemHealth, type SystemHealth } from "@/app/actions/system";
import { DEFAULT_CONTACT } from "@/lib/siteConfig";
import { ContactSettings, ProjectItem, ServiceItem } from "@/types";
import {
  Sparkles,
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  LogOut,
  Lock,
  Layers,
  Star,
  CheckCircle2,
  AlertCircle,
  X,
  Terminal,
  Globe,
  Film,
  Building,
  Sliders,
  Cpu,
  Database,
  ArrowRight,
  Eye,
  MessageSquare,
  Mail,
  RefreshCw,
  Inbox,
  Reply,
  Phone,
  MapPin,
  Bell,
  Bot,
  UserRound,
} from "lucide-react";

export default function DashboardPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Content Data
  const [activeTab, setActiveTab] = useState<
    "projects" | "services" | "messages" | "ai" | "settings"
  >("projects");
  const [projectsEn, setProjectsEn] = useState<ProjectItem[]>([]);
  const [projectsAr, setProjectsAr] = useState<ProjectItem[]>([]);
  const [servicesEn, setServicesEn] = useState<ServiceItem[]>([]);
  const [servicesAr, setServicesAr] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Public contact settings
  const [contact, setContact] = useState<ContactSettings>(DEFAULT_CONTACT);
  const [contactSaving, setContactSaving] = useState(false);

  // Deployment health (DB, AI, writable content volume)
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);

  // Contact Messages (MySQL)
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [contactsError, setContactsError] = useState("");

  // AI assistant conversations (MySQL)
  const [conversations, setConversations] = useState<AiConversationSummary[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [selectedConversation, setSelectedConversation] = useState<{
    conversation: AiConversationSummary;
    messages: AiMessageRow[];
  } | null>(null);
  const [conversationLoading, setConversationLoading] = useState(false);

  // Notifications
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Project Modal State
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectFormLang, setProjectFormLang] = useState<"ar" | "en">("ar");

  // Project Form
  const [projId, setProjId] = useState("");
  const [projCategory, setProjCategory] = useState("ARCHITECTURAL CGI");
  const [projCategoryKey, setProjCategoryKey] = useState<string>("cgi");
  const [projImage, setProjImage] = useState("");
  const [projFeatured, setProjFeatured] = useState(false);
  const [projSystemBadge, setProjSystemBadge] = useState("4K REALTIME // UNREAL ENGINE 5");
  const [projBadgeColor, setProjBadgeColor] = useState<string>("secondary");

  // Project Language-specific fields
  const [projTitleEn, setProjTitleEn] = useState("");
  const [projTitleAr, setProjTitleAr] = useState("");
  const [projTaglineEn, setProjTaglineEn] = useState("");
  const [projTaglineAr, setProjTaglineAr] = useState("");
  const [projDescEn, setProjDescEn] = useState("");
  const [projDescAr, setProjDescAr] = useState("");
  const [projTagsEn, setProjTagsEn] = useState("");
  const [projTagsAr, setProjTagsAr] = useState("");
  // Stats
  const [stat1LabelEn, setStat1LabelEn] = useState("FIDELITY");
  const [stat1ValEn, setStat1ValEn] = useState("8K UHD");
  const [stat1LabelAr, setStat1LabelAr] = useState("الدقة");
  const [stat1ValAr, setStat1ValAr] = useState("8K UHD");

  const [stat2LabelEn, setStat2LabelEn] = useState("PIPELINE");
  const [stat2ValEn, setStat2ValEn] = useState("Unreal 5.4");
  const [stat2LabelAr, setStat2LabelAr] = useState("المحرك");
  const [stat2ValAr, setStat2ValAr] = useState("Unreal 5.4");

  const [stat3LabelEn, setStat3LabelEn] = useState("FRAMERATE");
  const [stat3ValEn, setStat3ValEn] = useState("60 FPS");
  const [stat3LabelAr, setStat3LabelAr] = useState("معدل الإطارات");
  const [stat3ValAr, setStat3ValAr] = useState("60 FPS");

  // Service Modal State
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [servId, setServId] = useState("");
  const [servCode, setServCode] = useState("01 // CODE ARCHITECTURE");
  const [servIcon, setServIcon] = useState("Terminal");
  const [servTitleEn, setServTitleEn] = useState("");
  const [servTitleAr, setServTitleAr] = useState("");
  const [servDescEn, setServDescEn] = useState("");
  const [servDescAr, setServDescAr] = useState("");
  const [servTagsEn, setServTagsEn] = useState("");
  const [servTagsAr, setServTagsAr] = useState("");
  const [servFormLang, setServFormLang] = useState<"ar" | "en">("ar");

  // Initial Auth Check
  useEffect(() => {
    async function checkAuth() {
      const valid = await verifyAdminSession();
      setIsAuthenticated(valid);
      if (valid) {
        loadData();
        loadContacts();
        loadAiConversations();
        loadHealth();
      }
    }
    checkAuth();
  }, []);

  // Poll for new assistant conversations (dashboard notifications).
  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setInterval(() => {
      loadAiConversations(true);
    }, 60000);
    return () => clearInterval(timer);
  }, [isAuthenticated]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchContent();
      setProjectsEn(data.projects.en);
      setProjectsAr(data.projects.ar);
      setServicesEn(data.services.en);
      setServicesAr(data.services.ar);
      setContact(data.contact || DEFAULT_CONTACT);
    } catch (err) {
      showToast("فشل تحميل البيانات من الخادم", "error");
    } finally {
      setLoading(false);
    }
  };

  const loadHealth = async () => {
    setHealthLoading(true);
    try {
      const res = await getSystemHealth();
      if (res.success && res.data) {
        setHealth(res.data);
      }
    } catch {
      // The status panel is informative only; ignore transient failures.
    } finally {
      setHealthLoading(false);
    }
  };

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadContacts = async () => {
    setContactsLoading(true);
    setContactsError("");
    try {
      const res = await fetchContacts();
      if (res.success && res.data) {
        setContacts(res.data);
      } else {
        setContactsError(res.error || "تعذر تحميل الرسائل");
      }
    } catch {
      setContactsError("تعذر الاتصال بقاعدة البيانات");
    } finally {
      setContactsLoading(false);
    }
  };

  const handleContactStatus = async (id: number, status: "new" | "read" | "replied") => {
    const res = await updateContactStatus(id, status);
    if (res.success) {
      setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
      showToast(
        status === "read"
          ? "تم تمييز الرسالة كمقروءة"
          : status === "replied"
          ? "تم تمييز الرسالة كتم الرد عليها"
          : "تمت إعادة الرسالة إلى الجديدة"
      );
    } else {
      showToast(res.error || "فشل تحديث حالة الرسالة", "error");
    }
  };

  const handleDeleteContact = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذه الرسالة نهائياً؟")) return;
    const res = await deleteContact(id);
    if (res.success) {
      setContacts((prev) => prev.filter((c) => c.id !== id));
      showToast("تم حذف الرسالة بنجاح");
    } else {
      showToast(res.error || "فشل حذف الرسالة", "error");
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactSaving(true);
    try {
      const res = await updateContactInfo(contact);
      if (res.success) {
        showToast("تم حفظ بيانات التواصل بنجاح، وستظهر فوراً في الموقع");
      } else {
        showToast(res.error || "فشل حفظ بيانات التواصل", "error");
      }
    } finally {
      setContactSaving(false);
    }
  };

  const loadAiConversations = async (silent = false) => {
    if (!silent) setAiLoading(true);
    setAiError("");
    try {
      const res = await fetchAiConversations();
      if (res.success && res.data) {
        setConversations(res.data);
      } else {
        setAiError(res.error || "تعذر تحميل المحادثات");
      }
    } catch {
      setAiError("تعذر الاتصال بقاعدة البيانات");
    } finally {
      if (!silent) setAiLoading(false);
    }
  };

  const openAiConversation = async (publicId: string) => {
    setConversationLoading(true);
    setSelectedConversation(null);
    try {
      const res = await fetchAiConversation(publicId);
      if (res.success && res.data) {
        setSelectedConversation(res.data);
        setConversations((prev) =>
          prev.map((c) => (c.public_id === publicId ? { ...c, is_read: 1 } : c))
        );
      } else {
        showToast(res.error || "تعذر تحميل المحادثة", "error");
      }
    } finally {
      setConversationLoading(false);
    }
  };

  const handleDeleteAiConversation = async (conv: AiConversationSummary) => {
    if (!confirm("هل أنت متأكد من حذف هذه المحادثة وكل رسائلها نهائياً؟")) return;
    const res = await deleteAiConversation(conv.id);
    if (res.success) {
      setConversations((prev) => prev.filter((c) => c.id !== conv.id));
      if (selectedConversation?.conversation.id === conv.id) {
        setSelectedConversation(null);
      }
      showToast("تم حذف المحادثة بنجاح");
    } else {
      showToast(res.error || "فشل حذف المحادثة", "error");
    }
  };

  const unreadConversations = conversations.filter((c) => !c.is_read).length;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError("");
    try {
      const res = await loginAdmin(passwordInput);
      if (res.success) {
        setIsAuthenticated(true);
        loadData();
        loadContacts();
        loadAiConversations();
        loadHealth();
      } else {
        setLoginError(res.error || "كلمة المرور غير صحيحة");
      }
    } catch {
      setLoginError("حدث خطأ أثناء محاولة تسجيل الدخول");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setIsAuthenticated(false);
  };

  // Open Project Modal for Create
  const handleNewProject = () => {
    setEditingProjectId(null);
    const newId = `project-${Date.now().toString().slice(-4)}`;
    setProjId(newId);
    setProjCategory("ARCHITECTURAL CGI");
    setProjCategoryKey("cgi");
    setProjImage(
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBSYs4TS5BN9_odNPph_rUeZiywmNiHkqN3gqbSdkycBIGLEij-QDNGQ4wUnutIZfIuE6tuv-klqQ67t8Y0UOGONtyyafGqmcmVXBdMfaOEn5nEnKXVuXGL2L4Uusbaq9yzxsfkIZWbJkFu0Y-NKF1an9pTndQiOJr1S7IKub2nu1AVZrLBCywOPwm4bhsOjj0DmP1elJmMN4BPVG8LK-D6kaVX50l8mi7xkUbEYYs"
    );
    setProjFeatured(false);
    setProjSystemBadge("4K REALTIME // UNREAL ENGINE 5");
    setProjBadgeColor("secondary");

    setProjTitleEn("");
    setProjTitleAr("");
    setProjTaglineEn("");
    setProjTaglineAr("");
    setProjDescEn("");
    setProjDescAr("");
    setProjTagsEn("Spatial Audio, Ray-Tracing, Lumen GI");
    setProjTagsAr("صوت مكاني, تتبع الأشعة, إضاءة Lumen");

    setProjectModalOpen(true);
  };

  // Open Project Modal for Edit
  const handleEditProject = (itemEn: ProjectItem) => {
    const itemAr = projectsAr.find((p) => p.id === itemEn.id) || itemEn;
    setEditingProjectId(itemEn.id);
    setProjId(itemEn.id);
    setProjCategory(itemEn.category);
    setProjCategoryKey(itemEn.categoryKey || "cgi");
    setProjImage(itemEn.image);
    setProjFeatured(!!itemEn.featured);
    setProjSystemBadge(itemEn.systemBadge);
    setProjBadgeColor(itemEn.badgeColor || "secondary");

    setProjTitleEn(itemEn.title || "");
    setProjTitleAr(itemAr.title || "");
    setProjTaglineEn(itemEn.tagline || "");
    setProjTaglineAr(itemAr.tagline || "");
    setProjDescEn(itemEn.description || "");
    setProjDescAr(itemAr.description || "");
    setProjTagsEn(itemEn.techTags ? itemEn.techTags.join(", ") : "");
    setProjTagsAr(itemAr.techTags ? itemAr.techTags.join(", ") : "");

    // Stats
    if (itemEn.stats && itemEn.stats[0]) {
      setStat1LabelEn(itemEn.stats[0].label);
      setStat1ValEn(itemEn.stats[0].value);
    }
    if (itemAr.stats && itemAr.stats[0]) {
      setStat1LabelAr(itemAr.stats[0].label);
      setStat1ValAr(itemAr.stats[0].value);
    }

    if (itemEn.stats && itemEn.stats[1]) {
      setStat2LabelEn(itemEn.stats[1].label);
      setStat2ValEn(itemEn.stats[1].value);
    }
    if (itemAr.stats && itemAr.stats[1]) {
      setStat2LabelAr(itemAr.stats[1].label);
      setStat2ValAr(itemAr.stats[1].value);
    }

    if (itemEn.stats && itemEn.stats[2]) {
      setStat3LabelEn(itemEn.stats[2].label);
      setStat3ValEn(itemEn.stats[2].value);
    }
    if (itemAr.stats && itemAr.stats[2]) {
      setStat3LabelAr(itemAr.stats[2].label);
      setStat3ValAr(itemAr.stats[2].value);
    }

    setProjectModalOpen(true);
  };

  // Save Project
  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitleEn || !projTitleAr) {
      showToast("يرجى إدخال عنوان المشروع باللغتين", "error");
      return;
    }

    const payloadEn: ProjectItem = {
      id: projId,
      tag: projFeatured ? "KEYNOTE SPOTLIGHT" : `PROJECT // ${projId.toUpperCase()}`,
      category: projCategory,
      categoryKey: projCategoryKey,
      title: projTitleEn,
      tagline: projTaglineEn,
      description: projDescEn,
      techTags: projTagsEn.split(",").map((s) => s.trim()).filter(Boolean),
      systemBadge: projSystemBadge,
      badgeColor: projBadgeColor,
      image: projImage,
      link: "#contact",
      featured: projFeatured,
      stats: [
        { label: stat1LabelEn, value: stat1ValEn },
        { label: stat2LabelEn, value: stat2ValEn },
        { label: stat3LabelEn, value: stat3ValEn },
      ],
    };

    const payloadAr: ProjectItem = {
      id: projId,
      tag: projFeatured ? "مشروع الريادة الرئيسي" : `مشروع // ${projId.toUpperCase()}`,
      category:
        projCategoryKey === "cgi"
          ? "تجسيد معماري سينمائي"
          : projCategoryKey === "webgl"
          ? "منصة ويب مالية و WebGL"
          : "هوية حركية وبصرية",
      categoryKey: projCategoryKey,
      title: projTitleAr,
      tagline: projTaglineAr,
      description: projDescAr,
      techTags: projTagsAr.split(",").map((s) => s.trim()).filter(Boolean),
      systemBadge: projSystemBadge,
      badgeColor: projBadgeColor,
      image: projImage,
      link: "#contact",
      featured: projFeatured,
      stats: [
        { label: stat1LabelAr, value: stat1ValAr },
        { label: stat2LabelAr, value: stat2ValAr },
        { label: stat3LabelAr, value: stat3ValAr },
      ],
    };

    const res = await upsertProject({
      id: projId,
      en: payloadEn,
      ar: payloadAr,
      isNew: !editingProjectId,
    });

    if (res.success) {
      showToast(editingProjectId ? "تم تحديث المشروع بنجاح" : "تمت إضافة المشروع الجديد بنجاح");
      setProjectModalOpen(false);
      loadData();
    } else {
      showToast(res.error || "حدث خطأ أثناء الحفظ", "error");
    }
  };

  // Delete Project
  const handleDeleteProject = async (id: string) => {
    if (!confirm("هل أنت متأكد من رغبتك في حذف هذا المشروع نهائياً؟")) return;
    const res = await removeProject(id);
    if (res.success) {
      showToast("تم حذف المشروع بنجاح");
      loadData();
    } else {
      showToast(res.error || "فشل حذف المشروع", "error");
    }
  };

  // Toggle Project Featured
  const handleToggleFeatured = async (itemEn: ProjectItem) => {
    const itemAr = projectsAr.find((p) => p.id === itemEn.id) || itemEn;
    const updatedEn = { ...itemEn, featured: !itemEn.featured };
    const updatedAr = { ...itemAr, featured: !itemAr.featured };

    const res = await upsertProject({
      id: itemEn.id,
      en: updatedEn,
      ar: updatedAr,
      isNew: false,
    });
    if (res.success) {
      showToast(updatedEn.featured ? "تم تعيين المشروع كعرض رئيسي Keynote" : "تم إلغاء التعيين الرئيسي");
      loadData();
    }
  };

  // ==========================================
  // SERVICES HANDLERS
  // ==========================================
  const handleNewService = () => {
    setEditingServiceId(null);
    const id = `service-${Date.now().toString().slice(-4)}`;
    setServId(id);
    setServCode(`0${servicesEn.length + 1} // CAPABILITY`);
    setServIcon("Terminal");
    setServTitleEn("");
    setServTitleAr("");
    setServDescEn("");
    setServDescAr("");
    setServTagsEn("NEXT.JS 15, TYPESCRIPT, THREE.JS");
    setServTagsAr("نكست جي إس 15, تايب سكريبت, ثري جي إس");
    setServiceModalOpen(true);
  };

  const handleEditService = (itemEn: ServiceItem) => {
    const itemAr = servicesAr.find((s) => s.id === itemEn.id) || itemEn;
    setEditingServiceId(itemEn.id);
    setServId(itemEn.id);
    setServCode(itemEn.code);
    setServIcon(itemEn.icon);
    setServTitleEn(itemEn.title);
    setServTitleAr(itemAr.title);
    setServDescEn(itemEn.description);
    setServDescAr(itemAr.description);
    setServTagsEn(itemEn.tags.join(", "));
    setServTagsAr(itemAr.tags.join(", "));
    setServiceModalOpen(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!servTitleEn || !servTitleAr) {
      showToast("يرجى إدخال عنوان الخدمة باللغتين", "error");
      return;
    }

    const payloadEn: ServiceItem = {
      id: servId,
      code: servCode,
      title: servTitleEn,
      description: servDescEn,
      icon: servIcon,
      tags: servTagsEn.split(",").map((t) => t.trim()).filter(Boolean),
    };

    const payloadAr: ServiceItem = {
      id: servId,
      code: servCode,
      title: servTitleAr,
      description: servDescAr,
      icon: servIcon,
      tags: servTagsAr.split(",").map((t) => t.trim()).filter(Boolean),
    };

    const res = await upsertService({
      id: servId,
      en: payloadEn,
      ar: payloadAr,
      isNew: !editingServiceId,
    });

    if (res.success) {
      showToast(editingServiceId ? "تم تحديث الخدمة بنجاح" : "تمت إضافة الخدمة بنجاح");
      setServiceModalOpen(false);
      loadData();
    } else {
      showToast(res.error || "فشل حفظ الخدمة", "error");
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه الخدمة؟")) return;
    const res = await removeService(id);
    if (res.success) {
      showToast("تم حذف الخدمة بنجاح");
      loadData();
    } else {
      showToast(res.error || "فشل حذف الخدمة", "error");
    }
  };

  // Helper Icon Render
  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case "Globe":
        return <Globe className="w-5 h-5" />;
      case "Film":
        return <Film className="w-5 h-5" />;
      case "Building":
        return <Building className="w-5 h-5" />;
      case "Sliders":
        return <Sliders className="w-5 h-5" />;
      case "Cpu":
        return <Cpu className="w-5 h-5" />;
      default:
        return <Terminal className="w-5 h-5" />;
    }
  };

  const formatDate = (value: string | null | undefined) => {
    if (!value) return "";
    const date = new Date(String(value).replace(" ", "T"));
    if (isNaN(date.getTime())) return String(value);
    return date.toLocaleString("ar", { dateStyle: "medium", timeStyle: "short" });
  };

  // ----------------------------------------------------
  // LOGIN SCREEN
  // ----------------------------------------------------
  if (isAuthenticated === false) {
    return (
      <div className="min-h-screen bg-[#070e1b] flex items-center justify-center p-4 selection:bg-secondary selection:text-[#070e1b]">
        <div className="w-full max-w-md p-8 rounded-[2rem] apple-glass-card border-hairline text-center flex flex-col gap-6 relative overflow-hidden shadow-2xl">
          <div className="w-16 h-16 rounded-2xl hairline-pill mx-auto flex items-center justify-center text-primary border border-white/10 shadow-lg">
            <Lock className="w-7 h-7 text-secondary" />
          </div>

          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold font-display-hero text-white tracking-tight">
              لوحة التحكم // APTDEV
            </h1>
            <p className="text-xs text-on-surface-variant font-mono">
              STUDIO CONTENT MANAGEMENT SYSTEM
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2 justify-center">
              <AlertCircle className="w-4 h-4" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 text-start">
              <label className="text-xs font-mono text-on-surface-variant">كلمة المرور</label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest/80 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary transition-all font-mono text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3.5 rounded-full bg-white text-[#070e1b] font-display-hero text-sm font-bold hover:bg-neutral-200 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loginLoading ? "جاري التحقق..." : "دخول إلى النظام"}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </form>

          <div className="hairline-divider" />
          <Link
            href="/"
            className="text-xs font-mono text-secondary hover:underline flex items-center gap-1.5 justify-center"
          >
            <span>العودة إلى الموقع الرئيسي</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  // Loading Screen
  if (isAuthenticated === null || loading) {
    return (
      <div className="min-h-screen bg-[#070e1b] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-secondary border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-mono text-on-surface-variant tracking-widest uppercase">
            INITIALIZING STUDIO CMS...
          </span>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // MAIN DASHBOARD INTERFACE
  // ----------------------------------------------------
  const healthItems = health
    ? [
        {
          ok: health.contentWritable,
          label: "حفظ محتوى الموقع",
          detail: health.contentWritable
            ? "data/content.json قابل للكتابة"
            : health.contentError || "مجلد البيانات غير قابل للكتابة",
          icon: Sliders,
        },
        {
          ok: health.dbConnected,
          label: "قاعدة بيانات MySQL",
          detail: health.dbConnected
            ? "الاتصال ناجح — الرسائل والمحادثات تُؤرشف"
            : health.dbError || "الاتصال غير مهيأ",
          icon: Database,
        },
        {
          ok: health.aiConfigured,
          label: "المساعد الذكي Gemini",
          detail: health.aiConfigured
            ? `المفتاح مفعّل — ${health.aiModel}`
            : "GEMINI_API_KEY غير موجود في بيئة النشر",
          icon: Cpu,
        },
      ]
    : [];

  const healthHint = health
    ? !health.contentWritable
      ? "الحفظ من اللوحة يحتاج مجلد data قابلاً للكتابة — أعد نشر الحاوية بإصدار Dockerfile الحالي لضبط الصلاحيات تلقائياً."
      : !health.dbConnected
      ? !health.dbConfigured
        ? `أضف المتغيرات الناقصة في Stack ← Environment variables: ${health.dbMissingEnv.join(", ")}`
        : health.dbError?.includes("PUBLIC_KEY_RETRIEVAL")
        ? "خادم MySQL 8 يستخدم caching_sha2_password. تمت إضافة allowPublicKeyRetrieval في آخر تحديث — اسحب آخر commit وأعد النشر."
        : health.dbError?.includes("ER_ACCESS_DENIED")
        ? "تحقق من DB_USER وDB_PASSWORD، ومن أن المستخدم يملك صلاحيات على قاعدة DB_NAME."
        : health.dbError?.includes("ECONNREFUSED")
        ? "تعذر الوصول إلى منفذ MySQL. إن كانت MySQL حاوية أخرى، استخدم اسم الحاوية على نفس الشبكة أو انشر المنفذ 3306."
        : health.dbError?.includes("ER_BAD_DB")
        ? "قاعدة البيانات المحددة في DB_NAME غير موجودة. أنشئها أو صحّح الاسم."
        : "راجع تفاصيل خطأ MySQL أعلاه وتأكد من صحة بيانات الاتصال في Portainer."
      : !health.aiConfigured
      ? "أضف GEMINI_API_KEY في متغيرات Stack داخل Portainer ثم أعد النشر لتفعيل المساعد."
      : null
    : null;

  return (
    <div className="min-h-screen bg-[#070e1b] text-on-surface flex flex-col selection:bg-secondary selection:text-[#070e1b]">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-2xl backdrop-blur-xl border flex items-center gap-3 shadow-2xl transition-all ${
            toast.type === "success"
              ? "bg-emerald-950/80 border-emerald-500/30 text-emerald-300"
              : "bg-rose-950/80 border-rose-500/30 text-rose-300"
          }`}
        >
          {toast.type === "success" ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* Top Navbar */}
      <header className="sticky top-0 z-40 w-full bg-[#0d1321]/90 backdrop-blur-2xl border-b border-hairline px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl hairline-pill flex items-center justify-center text-primary font-mono font-bold text-sm">
              <Sparkles className="w-4 h-4 text-secondary" />
            </div>
            <div className="flex flex-col text-start">
              <span className="text-sm font-bold font-display-hero text-white tracking-tight">
                APTDEV // CONTROL CENTER
              </span>
              <span className="text-[10px] font-mono text-on-surface-variant">
                STUDIO DYNAMIC ENGINE
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setActiveTab("ai");
                loadAiConversations();
              }}
              className="relative p-2.5 rounded-full hairline-pill text-on-surface-variant hover:text-white hover:bg-white/10 transition-all"
              title="إشعارات محادثات المساعد الذكي"
            >
              <Bell className="w-4 h-4" />
              {unreadConversations > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {unreadConversations > 99 ? "99+" : unreadConversations}
                </span>
              )}
            </button>

            <Link
              href="/"
              target="_blank"
              className="px-4 py-2 rounded-full hairline-pill text-xs font-mono text-white flex items-center gap-2 hover:bg-white/10 transition-all"
            >
              <Eye className="w-3.5 h-3.5 text-secondary" />
              <span>معاينة الموقع الحي</span>
            </Link>

            <button
              onClick={handleLogout}
              className="p-2.5 rounded-full hairline-pill text-on-surface-variant hover:text-red-400 hover:bg-red-500/10 transition-all"
              title="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto w-full p-6 sm:p-8 flex flex-col gap-8 flex-1">
        {/* System status — explains why a save or DB archive may fail */}
        <div className="rounded-[1.5rem] apple-glass-card border-hairline p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-mono text-on-surface-variant tracking-wider uppercase flex items-center gap-2">
              <Cpu className="w-3.5 h-3.5 text-secondary" />
              SYSTEM STATUS // حالة النشر
            </span>
            <button
              onClick={loadHealth}
              disabled={healthLoading}
              className="px-3 py-1.5 rounded-full hairline-pill text-[10px] font-mono text-on-surface-variant hover:text-white hover:bg-white/10 transition-all flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${healthLoading ? "animate-spin" : ""}`} />
              <span>إعادة الفحص</span>
            </button>
          </div>

          {healthItems.length === 0 ? (
            <span className="text-[11px] font-mono text-on-surface-variant">
              {healthLoading ? "جارٍ فحص الاتصالات..." : "تعذر جلب حالة النظام"}
            </span>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {healthItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={`rounded-2xl border p-3.5 flex items-start gap-3 ${
                      item.ok
                        ? "bg-emerald-500/10 border-emerald-500/25"
                        : "bg-rose-500/10 border-rose-500/25"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        item.ok
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0 text-start">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        {item.ok ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        )}
                        {item.label}
                      </span>
                      <span className="text-[10px] text-on-surface-variant leading-relaxed break-words">
                        {item.detail}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {healthHint && (
            <p className="text-[10px] text-amber-300/80 font-mono leading-relaxed">
              {healthHint}
            </p>
          )}
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-6">
          <div className="flex items-center gap-2 p-1.5 rounded-full border-hairline bg-surface-container-lowest/60 backdrop-blur-xl">
            <button
              onClick={() => setActiveTab("projects")}
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === "projects"
                  ? "bg-white text-[#070e1b] shadow-md"
                  : "text-on-surface-variant hover:text-white"
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>المشاريع والأعمال ({projectsEn.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("services")}
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === "services"
                  ? "bg-white text-[#070e1b] shadow-md"
                  : "text-on-surface-variant hover:text-white"
              }`}
            >
              <Terminal className="w-4 h-4" />
              <span>الخدمات والمميزات ({servicesEn.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("messages")}
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === "messages"
                  ? "bg-white text-[#070e1b] shadow-md"
                  : "text-on-surface-variant hover:text-white"
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>رسائل التواصل ({contacts.length})</span>
              {contacts.filter((c) => c.status === "new").length > 0 && (
                <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#0069b0] text-white text-[10px] font-bold flex items-center justify-center">
                  {contacts.filter((c) => c.status === "new").length}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setActiveTab("ai");
                loadAiConversations();
              }}
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === "ai"
                  ? "bg-white text-[#070e1b] shadow-md"
                  : "text-on-surface-variant hover:text-white"
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>محادثات المساعد ({conversations.length})</span>
              {unreadConversations > 0 && (
                <span className="min-w-5 h-5 px-1.5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadConversations}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === "settings"
                  ? "bg-white text-[#070e1b] shadow-md"
                  : "text-on-surface-variant hover:text-white"
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>بيانات التواصل</span>
            </button>
          </div>

          <div>
            {activeTab === "projects" ? (
              <button
                onClick={handleNewProject}
                className="px-5 py-2.5 rounded-full bg-secondary text-[#070e1b] font-display-hero text-xs sm:text-sm font-bold hover:bg-secondary/90 transition-all shadow-lg flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة مشروع جديد</span>
              </button>
            ) : activeTab === "services" ? (
              <button
                onClick={handleNewService}
                className="px-5 py-2.5 rounded-full bg-primary text-[#070e1b] font-display-hero text-xs sm:text-sm font-bold hover:bg-primary/90 transition-all shadow-lg flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة ميزة / خدمة جديدة</span>
              </button>
            ) : activeTab === "messages" ? (
              <button
                onClick={loadContacts}
                disabled={contactsLoading}
                className="px-5 py-2.5 rounded-full hairline-pill text-white font-display-hero text-xs sm:text-sm font-bold hover:bg-white/10 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${contactsLoading ? "animate-spin" : ""}`} />
                <span>تحديث الرسائل</span>
              </button>
            ) : activeTab === "ai" ? (
              <button
                onClick={() => loadAiConversations()}
                disabled={aiLoading}
                className="px-5 py-2.5 rounded-full hairline-pill text-white font-display-hero text-xs sm:text-sm font-bold hover:bg-white/10 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${aiLoading ? "animate-spin" : ""}`} />
                <span>تحديث المحادثات</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* ------------------------------------------------ */}
        {/* PROJECTS TAB                                     */}
        {/* ------------------------------------------------ */}
        {activeTab === "projects" && (
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-on-surface-variant tracking-wider uppercase">
                LIST OF ACTIVE ARCHIVE PROJECTS
              </span>
              <span className="text-xs font-mono text-secondary">
                ★ = Keynote Spotlight
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projectsEn.map((project) => {
                const projectAr = projectsAr.find((p) => p.id === project.id);
                return (
                  <div
                    key={project.id}
                    className={`rounded-[2rem] overflow-hidden apple-glass-card border-hairline p-5 flex flex-col justify-between group transition-all ${
                      project.featured ? "ring-2 ring-secondary/50 shadow-2xl" : ""
                    }`}
                  >
                    <div>
                      {/* Thumbnail Container */}
                      <div className="relative aspect-[16/10] rounded-xl overflow-hidden mb-4 border border-white/5 bg-surface-container-lowest">
                        <Image
                          src={project.image}
                          alt={project.title}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

                        {project.featured && (
                          <div className="absolute top-3 left-3 bg-secondary text-[#070e1b] font-mono text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-lg">
                            <Star className="w-3 h-3 fill-current" />
                            <span>KEYNOTE SPOTLIGHT</span>
                          </div>
                        )}

                        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md hairline-pill text-[10px] font-mono text-white font-medium">
                          {project.category}
                        </div>
                      </div>

                      {/* Content Titles */}
                      <div className="flex flex-col gap-1 text-start mb-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display-hero text-lg font-bold text-white group-hover:text-secondary transition-colors">
                            {project.title}
                          </h3>
                          <span className="font-mono text-[10px] text-on-surface-variant">
                            {project.id}
                          </span>
                        </div>
                        {projectAr && (
                          <span className="text-xs text-on-surface-variant font-medium">
                            {projectAr.title}
                          </span>
                        )}
                        <p className="text-xs text-on-surface-variant line-clamp-2 mt-1">
                          {project.tagline || project.description}
                        </p>
                      </div>

                      {/* Stats Hairline Row */}
                      {project.stats && (
                        <div className="grid grid-cols-3 divide-x divide-white/10 border-y border-hairline py-2 my-2 text-center">
                          {project.stats.map((s, idx) => (
                            <div key={idx} className="px-1 flex flex-col">
                              <span className="text-[8px] font-mono text-on-surface-variant">
                                {s.label}
                              </span>
                              <span className="text-[10px] font-bold text-white truncate">
                                {s.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Action Bar */}
                    <div className="flex items-center justify-between pt-3 border-t border-hairline-subtle mt-2">
                      <button
                        onClick={() => handleToggleFeatured(project)}
                        className={`text-xs font-mono px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                          project.featured
                            ? "bg-secondary/20 text-secondary border border-secondary/30"
                            : "text-on-surface-variant hover:text-white hairline-pill"
                        }`}
                        title="تبديل العرض الرئيسي"
                      >
                        <Star className={`w-3.5 h-3.5 ${project.featured ? "fill-current" : ""}`} />
                        <span>{project.featured ? "Spotlight" : "Make Hero"}</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditProject(project)}
                          className="p-2 rounded-lg hairline-pill text-on-surface-variant hover:text-white transition-all"
                          title="تعديل"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProject(project.id)}
                          className="p-2 rounded-lg hairline-pill text-on-surface-variant hover:text-red-400 hover:bg-red-500/10 transition-all"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ------------------------------------------------ */}
        {/* SERVICES TAB                                     */}
        {/* ------------------------------------------------ */}
        {activeTab === "services" && (
          <div className="flex flex-col gap-6">
            <span className="text-xs font-mono text-on-surface-variant tracking-wider uppercase">
              ACTIVE AGENCY CAPABILITIES & SERVICES
            </span>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {servicesEn.map((service) => {
                const serviceAr = servicesAr.find((s) => s.id === service.id);
                return (
                  <div
                    key={service.id}
                    className="rounded-[2rem] apple-glass-card border-hairline p-6 flex flex-col justify-between group text-start"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl hairline-pill flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                          {renderIcon(service.icon)}
                        </div>
                        <span className="font-mono text-xs text-outline">{service.code}</span>
                      </div>

                      <h3 className="font-display-hero text-lg font-bold text-white mb-1">
                        {service.title}
                      </h3>
                      {serviceAr && (
                        <h4 className="text-sm font-semibold text-secondary mb-2">
                          {serviceAr.title}
                        </h4>
                      )}

                      <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-3 mb-4">
                        {service.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {service.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md hairline-pill text-[10px] font-mono text-on-surface-variant"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-hairline-subtle">
                      <button
                        onClick={() => handleEditService(service)}
                        className="p-2 rounded-lg hairline-pill text-on-surface-variant hover:text-white transition-all"
                        title="تعديل"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteService(service.id)}
                        className="p-2 rounded-lg hairline-pill text-on-surface-variant hover:text-red-400 hover:bg-red-500/10 transition-all"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ------------------------------------------------ */}
        {/* MESSAGES TAB (MySQL contacts inbox)              */}
        {/* ------------------------------------------------ */}
        {activeTab === "messages" && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-mono text-on-surface-variant tracking-wider uppercase">
                INBOX // CONTACT FORM MESSAGES
              </span>
              <div className="flex items-center gap-2 text-[10px] font-mono">
                <span className="px-2.5 py-1 rounded-full bg-[#0069b0]/20 text-[#69daff] border border-[#0069b0]/30">
                  جديدة: {contacts.filter((c) => c.status === "new").length}
                </span>
                <span className="px-2.5 py-1 rounded-full hairline-pill text-on-surface-variant">
                  الإجمالي: {contacts.length}
                </span>
              </div>
            </div>

            {contactsError && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="flex flex-col gap-1">
                  <span>{contactsError}</span>
                  <span className="text-amber-300/70 font-mono text-[10px]">
                    تأكد من إعدادات DB_HOST / DB_USER / DB_PASSWORD / DB_NAME في بيئة النشر.
                  </span>
                </div>
              </div>
            )}

            {contactsLoading ? (
              <div className="py-16 flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-secondary border-t-transparent rounded-full animate-spin" />
                <span className="text-xs font-mono text-on-surface-variant">
                  LOADING INBOX...
                </span>
              </div>
            ) : contacts.length === 0 ? (
              <div className="py-16 rounded-[2rem] apple-glass-card border-hairline flex flex-col items-center gap-3 text-center px-6">
                <div className="w-14 h-14 rounded-2xl hairline-pill flex items-center justify-center text-on-surface-variant">
                  <Inbox className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white">لا توجد رسائل بعد</h3>
                <p className="text-xs text-on-surface-variant max-w-sm leading-relaxed">
                  ستظهر هنا كل الرسائل الواردة من نموذج التواصل في الصفحة الرئيسية.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {contacts.map((msg) => {
                  const date = msg.created_at
                    ? new Date(String(msg.created_at).replace(" ", "T"))
                    : null;
                  const dateLabel =
                    date && !isNaN(date.getTime())
                      ? date.toLocaleString("ar", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })
                      : String(msg.created_at || "");

                  return (
                    <article
                      key={msg.id}
                      className={`rounded-[1.5rem] apple-glass-card border-hairline p-5 flex flex-col gap-4 text-start transition-all ${
                        msg.status === "new" ? "ring-1 ring-[#0069b0]/40" : ""
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-xl hairline-pill flex items-center justify-center text-secondary font-display-hero font-bold text-base shrink-0">
                            {msg.name?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <h3 className="text-sm font-bold text-white truncate">{msg.name}</h3>
                            <a
                              href={`mailto:${msg.email}`}
                              dir="ltr"
                              className="text-xs font-mono text-on-surface-variant hover:text-secondary transition-colors truncate text-start"
                            >
                              {msg.email}
                            </a>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold font-mono ${
                              msg.status === "new"
                                ? "bg-[#0069b0]/20 text-[#69daff] border border-[#0069b0]/30"
                                : msg.status === "replied"
                                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25"
                                : "hairline-pill text-on-surface-variant"
                            }`}
                          >
                            {msg.status === "new"
                              ? "جديدة"
                              : msg.status === "replied"
                              ? "تم الرد"
                              : "مقروءة"}
                          </span>
                          <span className="text-[10px] font-mono text-on-surface-variant whitespace-nowrap">
                            {dateLabel}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        {msg.discipline && (
                          <span className="self-start px-2.5 py-1 rounded-md bg-[#422991]/15 text-[#b3a4ff] text-[10px] font-mono">
                            {msg.discipline}
                          </span>
                        )}
                        <p className="text-sm text-on-surface-variant leading-relaxed whitespace-pre-wrap break-words">
                          {msg.objective}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-hairline-subtle">
                        <div className="flex flex-wrap items-center gap-2">
                          {msg.status === "new" && (
                            <button
                              onClick={() => handleContactStatus(msg.id, "read")}
                              className="px-3 py-1.5 rounded-lg text-[11px] font-semibold hairline-pill text-on-surface-variant hover:text-white transition-all flex items-center gap-1.5"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>تمييز كمقروءة</span>
                            </button>
                          )}
                          {msg.status !== "replied" ? (
                            <button
                              onClick={() => handleContactStatus(msg.id, "replied")}
                              className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 hover:bg-emerald-500/25 transition-all flex items-center gap-1.5"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>تم الرد</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => handleContactStatus(msg.id, "new")}
                              className="px-3 py-1.5 rounded-lg text-[11px] font-semibold hairline-pill text-on-surface-variant hover:text-white transition-all flex items-center gap-1.5"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>إعادة كجديدة</span>
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <a
                            href={`mailto:${msg.email}?subject=${encodeURIComponent(
                              "رد على استفسارك - aptdev"
                            )}`}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-[#0069b0]/20 text-[#69daff] border border-[#0069b0]/30 hover:bg-[#0069b0]/30 transition-all flex items-center gap-1.5"
                          >
                            <Reply className="w-3.5 h-3.5" />
                            <span>رد بالبريد</span>
                          </a>
                          <button
                            onClick={() => handleDeleteContact(msg.id)}
                            className="p-2 rounded-lg hairline-pill text-on-surface-variant hover:text-red-400 hover:bg-red-500/10 transition-all"
                            title="حذف الرسالة"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------ */}
        {/* AI CONVERSATIONS TAB                             */}
        {/* ------------------------------------------------ */}
        {activeTab === "ai" && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-mono text-on-surface-variant tracking-wider uppercase">
                AI ASSISTANT // ARCHIVED CONVERSATIONS
              </span>
              <div className="flex items-center gap-2 text-[10px] font-mono">
                <span className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/25">
                  غير مقروءة: {unreadConversations}
                </span>
                <span className="px-2.5 py-1 rounded-full hairline-pill text-on-surface-variant">
                  الإجمالي: {conversations.length}
                </span>
              </div>
            </div>

            {aiError && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="flex flex-col gap-1">
                  <span>{aiError}</span>
                  <span className="text-amber-300/70 font-mono text-[10px]">
                    تأكد من إعدادات MySQL ومن وجود مفتاح GEMINI_API_KEY في بيئة النشر.
                  </span>
                </div>
              </div>
            )}

            {aiLoading ? (
              <div className="py-16 flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-secondary border-t-transparent rounded-full animate-spin" />
                <span className="text-xs font-mono text-on-surface-variant">
                  LOADING CONVERSATIONS...
                </span>
              </div>
            ) : conversations.length === 0 ? (
              <div className="py-16 rounded-[2rem] apple-glass-card border-hairline flex flex-col items-center gap-3 text-center px-6">
                <div className="w-14 h-14 rounded-2xl hairline-pill flex items-center justify-center text-on-surface-variant">
                  <Bot className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white">لا توجد محادثات بعد</h3>
                <p className="text-xs text-on-surface-variant max-w-sm leading-relaxed">
                  عندما يتحدث زائر مع المساعد الذكي في الموقع ستظهر المحادثة كاملة هنا،
                  مع بيانات التواصل إن تركها.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
                {/* Conversations list */}
                <div className="lg:col-span-2 flex flex-col gap-2.5">
                  {conversations.map((conv) => {
                    const active = selectedConversation?.conversation.id === conv.id;
                    return (
                      <button
                        key={conv.id}
                        onClick={() => openAiConversation(conv.public_id)}
                        className={`text-start rounded-2xl border p-4 transition-all ${
                          active
                            ? "bg-white/10 border-secondary/50 ring-1 ring-secondary/40"
                            : "apple-glass-card border-hairline hover:bg-white/5"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-sm font-bold text-white flex items-center gap-1.5 min-w-0">
                            {!conv.is_read && (
                              <span className="w-2 h-2 rounded-full bg-rose-400 shrink-0" />
                            )}
                            <span className="truncate">
                              {conv.lead_name || "زائر الموقع"}
                            </span>
                          </span>
                          <span className="text-[9px] font-mono text-on-surface-variant whitespace-nowrap">
                            {formatDate(conv.last_message_at)}
                          </span>
                        </div>

                        <p className="text-[11px] text-on-surface-variant line-clamp-2 leading-relaxed">
                          {conv.last_message || "لا توجد رسائل"}
                        </p>

                        <div className="flex items-center justify-between gap-2 mt-2.5">
                          <div className="flex items-center gap-1.5">
                            {conv.lead_name && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 text-[9px] font-bold">
                                بيانات عميل
                              </span>
                            )}
                            <span className="text-[9px] font-mono text-on-surface-variant">
                              {conv.message_count} رسالة
                            </span>
                          </div>
                          {conv.lead_contact && (
                            <span className="text-[9px] font-mono text-[#69daff] truncate max-w-[45%]" dir="ltr">
                              {conv.lead_contact}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Conversation detail */}
                <div className="lg:col-span-3">
                  {conversationLoading ? (
                    <div className="py-16 rounded-[2rem] apple-glass-card border-hairline flex flex-col items-center gap-3">
                      <div className="w-8 h-8 border-2 border-secondary border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs font-mono text-on-surface-variant">
                        LOADING TRANSCRIPT...
                      </span>
                    </div>
                  ) : !selectedConversation ? (
                    <div className="py-16 rounded-[2rem] apple-glass-card border-hairline flex flex-col items-center gap-3 text-center px-6">
                      <div className="w-14 h-14 rounded-2xl hairline-pill flex items-center justify-center text-on-surface-variant">
                        <MessageSquare className="w-6 h-6" />
                      </div>
                      <h3 className="text-base font-bold text-white">اختر محادثة</h3>
                      <p className="text-xs text-on-surface-variant max-w-xs leading-relaxed">
                        اضغط على أي محادثة من القائمة لعرض نصها الكامل وبيانات العميل.
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-[2rem] apple-glass-card border-hairline overflow-hidden flex flex-col">
                      <div className="p-5 border-b border-hairline flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-xl hairline-pill flex items-center justify-center text-secondary shrink-0">
                            <UserRound className="w-5 h-5" />
                          </div>
                          <div className="flex flex-col gap-1 min-w-0">
                            <h3 className="text-sm font-bold text-white truncate">
                              {selectedConversation.conversation.lead_name || "زائر الموقع"}
                            </h3>
                            {selectedConversation.conversation.lead_contact && (
                              <span
                                dir="ltr"
                                className="text-xs font-mono text-[#69daff] truncate text-start"
                              >
                                {selectedConversation.conversation.lead_contact}
                              </span>
                            )}
                            {selectedConversation.conversation.lead_note && (
                              <p className="text-[11px] text-on-surface-variant leading-relaxed mt-1">
                                {selectedConversation.conversation.lead_note}
                              </p>
                            )}
                            <span className="text-[9px] font-mono text-on-surface-variant">
                              بدأت: {formatDate(selectedConversation.conversation.created_at)}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteAiConversation(selectedConversation.conversation)}
                          className="p-2 rounded-lg hairline-pill text-on-surface-variant hover:text-red-400 hover:bg-red-500/10 transition-all shrink-0"
                          title="حذف المحادثة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="p-5 flex flex-col gap-3 max-h-[60vh] overflow-y-auto">
                        {selectedConversation.messages.map((msg) => {
                          if (msg.role === "system") {
                            return (
                              <div
                                key={msg.id}
                                className="mx-auto text-[10px] font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1.5 text-center"
                              >
                                {msg.content}
                              </div>
                            );
                          }

                          const isUser = msg.role === "user";
                          return (
                            <div
                              key={msg.id}
                              className={`flex items-start gap-2 ${isUser ? "flex-row-reverse" : ""}`}
                            >
                              <span
                                className={`w-8 h-8 rounded-full hairline-pill flex items-center justify-center shrink-0 ${
                                  isUser ? "text-[#69daff]" : "text-secondary"
                                }`}
                              >
                                {isUser ? (
                                  <UserRound className="w-4 h-4" />
                                ) : (
                                  <Bot className="w-4 h-4" />
                                )}
                              </span>
                              <div
                                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[12px] leading-relaxed whitespace-pre-wrap ${
                                  isUser
                                    ? "bg-[#0069b0]/20 text-white border border-[#0069b0]/30 rounded-tr-sm"
                                    : "bg-surface-container-lowest text-on-surface border border-white/10 rounded-tl-sm"
                                }`}
                              >
                                {msg.content}
                                <span className="block mt-1 text-[8px] font-mono text-on-surface-variant/70">
                                  {formatDate(msg.created_at)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------ */}
        {/* CONTACT SETTINGS TAB                             */}
        {/* ------------------------------------------------ */}
        {activeTab === "settings" && (
          <div className="flex flex-col gap-6">
            <span className="text-xs font-mono text-on-surface-variant tracking-wider uppercase">
              PUBLIC CONTACT SETTINGS // SITE-WIDE
            </span>

            <form
              onSubmit={handleSaveContact}
              className="w-full max-w-3xl rounded-[2rem] apple-glass-card border-hairline p-6 sm:p-8 flex flex-col gap-5 text-start"
            >
              <div className="flex flex-col gap-1">
                <h2 className="text-lg font-bold font-display-hero text-white">
                  بيانات التواصل في الموقع
                </h2>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  تظهر هذه البيانات في قسم التواصل، الفوتر، وزر الواتساب العائم. تُحفظ في
                  data/content.json وتُطبَّق فوراً بعد الحفظ.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-mono text-on-surface-variant flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    البريد الإلكتروني
                  </label>
                  <input
                    type="email"
                    required
                    dir="ltr"
                    value={contact.email}
                    onChange={(e) => setContact({ ...contact, email: e.target.value })}
                    placeholder="contact@aptdev.com"
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm font-mono focus:outline-none focus:border-secondary text-start"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-mono text-on-surface-variant flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" />
                    رقم الهاتف
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={contact.phone}
                    onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                    placeholder="+966 50 000 0000"
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm font-mono focus:outline-none focus:border-secondary text-start"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-mono text-on-surface-variant flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    رقم واتساب (بالصيغة الدولية)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={contact.whatsappNumber}
                    onChange={(e) =>
                      setContact({ ...contact, whatsappNumber: e.target.value })
                    }
                    placeholder="966500000000"
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm font-mono focus:outline-none focus:border-secondary text-start"
                  />
                  <span className="text-[10px] text-on-surface-variant font-mono">
                    أرقام فقط، بدون + أو مسافات (مثال: 9665xxxxxxxx)
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-mono text-on-surface-variant flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    الموقع الجغرافي
                  </label>
                  <input
                    type="text"
                    value={contact.location}
                    onChange={(e) => setContact({ ...contact, location: e.target.value })}
                    placeholder="المملكة العربية السعودية / الشرق الأوسط & عالمياً"
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm focus:outline-none focus:border-secondary text-start"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-hairline">
                <span className="text-[11px] font-mono text-on-surface-variant">
                  WHATSAPP: {contact.whatsappNumber.replace(/\D/g, "") || "—"}
                </span>
                <button
                  type="submit"
                  disabled={contactSaving}
                  className="px-6 py-2.5 rounded-full bg-secondary text-[#070e1b] font-display-hero text-xs sm:text-sm font-bold hover:bg-secondary/90 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {contactSaving ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>جاري الحفظ...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>حفظ بيانات التواصل</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT PROJECT                                 */}
      {/* ========================================================= */}
      {projectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl my-8 rounded-[2rem] apple-glass-card border-hairline p-6 sm:p-8 flex flex-col gap-6 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl hairline-pill flex items-center justify-center text-secondary">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold font-display-hero text-white">
                    {editingProjectId ? "تعديل تفاصيل المشروع" : "إضافة مشروع جديد إلى الأرشيف"}
                  </h2>
                  <span className="text-xs font-mono text-on-surface-variant">
                    ID: {projId}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setProjectModalOpen(false)}
                className="p-2 rounded-full hairline-pill text-on-surface-variant hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="flex flex-col gap-6">
              {/* Core Global Settings */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1 text-start">
                  <label className="text-xs font-mono text-on-surface-variant">تصنيف المشروع</label>
                  <select
                    value={projCategoryKey}
                    onChange={(e) => {
                      const val = e.target.value as "cgi" | "webgl" | "motion";
                      setProjCategoryKey(val);
                      if (val === "cgi") setProjCategory("ARCHITECTURAL CGI");
                      else if (val === "webgl") setProjCategory("WEB PLATFORM & WEBGL");
                      else setProjCategory("MOTION & BRAND SYSTEM");
                    }}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-secondary"
                  >
                    <option value="cgi">Architectural CGI</option>
                    <option value="webgl">WebGL & Web OS</option>
                    <option value="motion">Motion & Branding</option>
                  </select>
                </div>

                <div className="sm:col-span-2 flex flex-col gap-1 text-start">
                  <label className="text-xs font-mono text-on-surface-variant">رابط الصورة (Image URL)</label>
                  <input
                    type="url"
                    required
                    value={projImage}
                    onChange={(e) => setProjImage(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-secondary"
                  />
                </div>
              </div>

              {/* System Badge & Featured Toggle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1 text-start">
                  <label className="text-xs font-mono text-on-surface-variant">شارة النظام (Badge)</label>
                  <input
                    type="text"
                    value={projSystemBadge}
                    onChange={(e) => setProjSystemBadge(e.target.value)}
                    placeholder="4K REALTIME // UNREAL ENGINE 5"
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-secondary"
                  />
                </div>

                <div className="flex items-center gap-3 pt-6">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={projFeatured}
                      onChange={(e) => setProjFeatured(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
                  </label>
                  <span className="text-xs font-semibold text-white">
                    عرض كمشروع رئيسي بأسلوب Apple (Keynote Spotlight)
                  </span>
                </div>
              </div>

              {/* Language Switcher Tabs for Content */}
              <div className="border border-hairline rounded-2xl p-4 bg-surface-container-lowest/40">
                <div className="flex items-center justify-between border-b border-hairline pb-3 mb-4">
                  <span className="text-xs font-mono text-secondary font-semibold">
                    محتوى المشروع ثنائي اللغة
                  </span>
                  <div className="flex items-center gap-1 hairline-pill p-1 rounded-full">
                    <button
                      type="button"
                      onClick={() => setProjectFormLang("ar")}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        projectFormLang === "ar" ? "bg-white text-black font-bold" : "text-white/70"
                      }`}
                    >
                      العربية (AR)
                    </button>
                    <button
                      type="button"
                      onClick={() => setProjectFormLang("en")}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        projectFormLang === "en" ? "bg-white text-black font-bold" : "text-white/70"
                      }`}
                    >
                      English (EN)
                    </button>
                  </div>
                </div>

                {projectFormLang === "ar" ? (
                  <div className="flex flex-col gap-4 text-start">
                    <div>
                      <label className="text-xs text-on-surface-variant font-medium">عنوان المشروع (بالعربية)</label>
                      <input
                        type="text"
                        required
                        value={projTitleAr}
                        onChange={(e) => setProjTitleAr(e.target.value)}
                        placeholder="مثال: نيو-متروبوليس ثلاثي الأبعاد"
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm focus:outline-none focus:border-secondary mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-on-surface-variant font-medium">الشعار التسويقي (Tagline)</label>
                      <input
                        type="text"
                        value={projTaglineAr}
                        onChange={(e) => setProjTaglineAr(e.target.value)}
                        placeholder="عبارة مركزة تظهر أسفل العنوان الرئيسي"
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm focus:outline-none focus:border-secondary mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-on-surface-variant font-medium">الوصف التفصيلي</label>
                      <textarea
                        rows={3}
                        value={projDescAr}
                        onChange={(e) => setProjDescAr(e.target.value)}
                        placeholder="نبذة شاملة عن المشروع والتحديات والحلول..."
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm focus:outline-none focus:border-secondary mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-on-surface-variant font-medium">الوسوم التقنية (مفصولة بفواصل)</label>
                      <input
                        type="text"
                        value={projTagsAr}
                        onChange={(e) => setProjTagsAr(e.target.value)}
                        placeholder="صوت مكاني, تتبع الأشعة, إضاءة Lumen"
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm focus:outline-none focus:border-secondary mt-1"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 text-start">
                    <div>
                      <label className="text-xs text-on-surface-variant font-medium">Project Title (English)</label>
                      <input
                        type="text"
                        required
                        value={projTitleEn}
                        onChange={(e) => setProjTitleEn(e.target.value)}
                        placeholder="e.g. Neo-Metropolis 3D"
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm focus:outline-none focus:border-secondary mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-on-surface-variant font-medium">Project Tagline</label>
                      <input
                        type="text"
                        value={projTaglineEn}
                        onChange={(e) => setProjTaglineEn(e.target.value)}
                        placeholder="Bold marketing sub-headline"
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm focus:outline-none focus:border-secondary mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-on-surface-variant font-medium">Full Description</label>
                      <textarea
                        rows={3}
                        value={projDescEn}
                        onChange={(e) => setProjDescEn(e.target.value)}
                        placeholder="Comprehensive project narrative..."
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm focus:outline-none focus:border-secondary mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-on-surface-variant font-medium">Technical Tags (comma separated)</label>
                      <input
                        type="text"
                        value={projTagsEn}
                        onChange={(e) => setProjTagsEn(e.target.value)}
                        placeholder="Spatial Audio, Ray-Tracing, Lumen GI"
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm focus:outline-none focus:border-secondary mt-1"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Apple-Style 3 Specs / Stats */}
              <div className="border border-hairline rounded-2xl p-4 bg-surface-container-lowest/40">
                <span className="text-xs font-mono text-secondary font-semibold block mb-3 text-start">
                  مواصفات الأداء (Apple Hairline Specs Bar - 3 نقاط)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1 text-start">
                    <label className="text-[10px] font-mono text-on-surface-variant">المواصفة 1 (Label / Value)</label>
                    <input
                      type="text"
                      value={stat1LabelEn}
                      onChange={(e) => setStat1LabelEn(e.target.value)}
                      placeholder="Label (EN)"
                      className="px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-white/10 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={stat1ValEn}
                      onChange={(e) => setStat1ValEn(e.target.value)}
                      placeholder="Value"
                      className="px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-white/10 text-xs text-white"
                    />
                  </div>

                  <div className="flex flex-col gap-1 text-start">
                    <label className="text-[10px] font-mono text-on-surface-variant">المواصفة 2 (Label / Value)</label>
                    <input
                      type="text"
                      value={stat2LabelEn}
                      onChange={(e) => setStat2LabelEn(e.target.value)}
                      placeholder="Label (EN)"
                      className="px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-white/10 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={stat2ValEn}
                      onChange={(e) => setStat2ValEn(e.target.value)}
                      placeholder="Value"
                      className="px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-white/10 text-xs text-white"
                    />
                  </div>

                  <div className="flex flex-col gap-1 text-start">
                    <label className="text-[10px] font-mono text-on-surface-variant">المواصفة 3 (Label / Value)</label>
                    <input
                      type="text"
                      value={stat3LabelEn}
                      onChange={(e) => setStat3LabelEn(e.target.value)}
                      placeholder="Label (EN)"
                      className="px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-white/10 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={stat3ValEn}
                      onChange={(e) => setStat3ValEn(e.target.value)}
                      placeholder="Value"
                      className="px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-white/10 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-hairline">
                <button
                  type="button"
                  onClick={() => setProjectModalOpen(false)}
                  className="px-5 py-2.5 rounded-full hairline-pill text-xs font-semibold text-white hover:bg-white/10"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-secondary text-[#070e1b] font-display-hero text-xs font-bold hover:bg-secondary/90 transition-all shadow-lg"
                >
                  {editingProjectId ? "حفظ التعديلات" : "إضافة المشروع"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT SERVICE                                 */}
      {/* ========================================================= */}
      {serviceModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl my-8 rounded-[2rem] apple-glass-card border-hairline p-6 sm:p-8 flex flex-col gap-6 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl hairline-pill flex items-center justify-center text-primary">
                  <Terminal className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold font-display-hero text-white">
                    {editingServiceId ? "تعديل الميزة / الخدمة" : "إضافة ميزة أو خدمة جديدة"}
                  </h2>
                  <span className="text-xs font-mono text-on-surface-variant">
                    ID: {servId}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setServiceModalOpen(false)}
                className="p-2 rounded-full hairline-pill text-on-surface-variant hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1 text-start">
                  <label className="text-xs font-mono text-on-surface-variant">رمز الخدمة (Code)</label>
                  <input
                    type="text"
                    required
                    value={servCode}
                    onChange={(e) => setServCode(e.target.value)}
                    placeholder="01 // CODE ARCHITECTURE"
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="flex flex-col gap-1 text-start">
                  <label className="text-xs font-mono text-on-surface-variant">الأيقونة (Icon)</label>
                  <select
                    value={servIcon}
                    onChange={(e) => setServIcon(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-primary"
                  >
                    <option value="Terminal">Terminal (برمجة)</option>
                    <option value="Globe">Globe (ويب / WebGL)</option>
                    <option value="Film">Film (سينما وأنيميشن)</option>
                    <option value="Building">Building (عمارة CGI)</option>
                    <option value="Sliders">Sliders (مونتاج وألوان)</option>
                    <option value="Cpu">Cpu (حوسبة وأداء)</option>
                  </select>
                </div>
              </div>

              {/* Language Switcher Tabs */}
              <div className="border border-hairline rounded-2xl p-4 bg-surface-container-lowest/40">
                <div className="flex items-center justify-between border-b border-hairline pb-3 mb-4">
                  <span className="text-xs font-mono text-primary font-semibold">
                    النصوص ثنائية اللغة
                  </span>
                  <div className="flex items-center gap-1 hairline-pill p-1 rounded-full">
                    <button
                      type="button"
                      onClick={() => setServFormLang("ar")}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        servFormLang === "ar" ? "bg-white text-black font-bold" : "text-white/70"
                      }`}
                    >
                      العربية (AR)
                    </button>
                    <button
                      type="button"
                      onClick={() => setServFormLang("en")}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        servFormLang === "en" ? "bg-white text-black font-bold" : "text-white/70"
                      }`}
                    >
                      English (EN)
                    </button>
                  </div>
                </div>

                {servFormLang === "ar" ? (
                  <div className="flex flex-col gap-4 text-start">
                    <div>
                      <label className="text-xs text-on-surface-variant">عنوان الخدمة (بالعربية)</label>
                      <input
                        type="text"
                        required
                        value={servTitleAr}
                        onChange={(e) => setServTitleAr(e.target.value)}
                        placeholder="مثال: هندسة وتطوير البرمجيات"
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-on-surface-variant">الوصف التفصيلي (بالعربية)</label>
                      <textarea
                        rows={3}
                        value={servDescAr}
                        onChange={(e) => setServDescAr(e.target.value)}
                        placeholder="نبذة عن الميزة والخدمة..."
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-on-surface-variant">الوسوم التقنية (مفصولة بفواصل)</label>
                      <input
                        type="text"
                        value={servTagsAr}
                        onChange={(e) => setServTagsAr(e.target.value)}
                        placeholder="رياكت نيتف, ريست, نكست جي إس"
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm mt-1"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 text-start">
                    <div>
                      <label className="text-xs text-on-surface-variant">Service Title (English)</label>
                      <input
                        type="text"
                        required
                        value={servTitleEn}
                        onChange={(e) => setServTitleEn(e.target.value)}
                        placeholder="e.g. Software & Application Engineering"
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-on-surface-variant">Description (English)</label>
                      <textarea
                        rows={3}
                        value={servDescEn}
                        onChange={(e) => setServDescEn(e.target.value)}
                        placeholder="Brief summary of capability..."
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-on-surface-variant">Technical Tags (comma separated)</label>
                      <input
                        type="text"
                        value={servTagsEn}
                        onChange={(e) => setServTagsEn(e.target.value)}
                        placeholder="NEXT.JS 15, RUST CORE, KUBERNETES"
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-white/10 text-white text-sm mt-1"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-hairline">
                <button
                  type="button"
                  onClick={() => setServiceModalOpen(false)}
                  className="px-5 py-2.5 rounded-full hairline-pill text-xs font-semibold text-white hover:bg-white/10"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-primary text-[#070e1b] font-display-hero text-xs font-bold hover:bg-primary/90 transition-all shadow-lg"
                >
                  {editingServiceId ? "حفظ التعديلات" : "إضافة الخدمة"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
