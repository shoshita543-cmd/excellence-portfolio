import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Menu, X, LogOut, Home, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SECTIONS_DATA } from "@shared/sections";
import { cn } from "@/lib/utils";
import {
  getInitialSidebarOpen,
  getSidebarResponsiveClasses,
} from "@/components/sidebarState";

interface ExcellenceDashboardLayoutProps {
  children: React.ReactNode;
  currentSection?: string;
}

export function ExcellenceDashboardLayout({
  children,
  currentSection,
}: ExcellenceDashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(getInitialSidebarOpen);
  const { logout } = useAuth({
    redirectOnUnauthenticated: true,
    redirectPath: "/login",
  });
  const [, navigate] = useLocation();

  const getSectionPath = (englishName: string) => {
    const dedicatedRoutes: Record<string, string> = {
      partnerships: "/partnerships",
      risk_management: "/risks",
      evidence_center: "/evidence",
      reports: "/reports",
    };

    return dedicatedRoutes[englishName] || `/section/${englishName}`;
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-background text-foreground" dir="rtl">
      {/* Sidebar */}
      <aside
        className={cn(getSidebarResponsiveClasses(sidebarOpen))}
      >
        {/* Header */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-primary">التميز المؤسسي</h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-1 hover:bg-muted rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-sm text-muted-foreground">
            ملف إنجاز قيادي متكامل
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {/* Home Link */}
          <button
            onClick={() => {
              navigate("/dashboard");
              setSidebarOpen(false);
            }}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
              currentSection === "home"
                ? "bg-primary text-primary-foreground"
                : "text-foreground hover:bg-muted"
            )}
          >
            <Home className="w-5 h-5 flex-shrink-0" />
            <span className="font-medium">لوحة القيادة</span>
          </button>

          {/* Principal Data Link */}
          <button
            onClick={() => {
              navigate("/principal-data");
              setSidebarOpen(false);
            }}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
              currentSection === "principal_data"
                ? "bg-primary text-primary-foreground"
                : "text-foreground hover:bg-muted"
            )}
          >
            <User className="w-5 h-5 flex-shrink-0" />
            <span className="font-medium">بيانات المديرة</span>
          </button>

          {/* Sections */}
          {SECTIONS_DATA.filter(
            (section) => section.englishName !== "principal_data"
          ).map((section) => (
            <button
              key={section.id}
              onClick={() => {
                navigate(getSectionPath(section.englishName));
                setSidebarOpen(false);
              }}
              className={cn(
                "w-full text-right px-4 py-3 rounded-lg transition-all duration-200 text-sm",
                currentSection === section.englishName
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-foreground hover:bg-muted"
              )}
              title={section.arabicName}
            >
              <div className="truncate">{section.arabicName}</div>
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border space-y-2">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-card border-b border-border px-4 py-4 flex items-center justify-between md:justify-end">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex-1 text-center md:text-right">
            <h2 className="text-lg font-semibold text-foreground">
              منصة ملف إنجاز المديرة للتميز المؤسسي
            </h2>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-6 lg:p-8">{children}</div>
        </main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
