import { useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function Home() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!loading && user) {
      navigate("/dashboard");
    }
  }, [loading, navigate, user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-primary/20" />
          </div>
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted flex flex-col">
      {/* Navigation */}
      <header className="border-b border-border">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <span className="text-white font-bold text-lg">ع</span>
            </div>
            <h1 className="text-xl font-bold text-primary">التميز المؤسسي</h1>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex items-center">
        <div className="container py-20 space-y-12">
          <div className="max-w-3xl space-y-8">
            {/* Main Heading */}
            <div className="space-y-4">
              <h1 className="luxury-heading-1 text-balance">
                منصة ملف إنجاز المديرة للتميز المؤسسي
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                منصة إلكترونية احترافية وفاخرة تحول ملف إنجاز المديرة من ملف ورقي
                إلى نظام قيادي تفاعلي متكامل، يوثق الإنجازات والمبادرات والشواهد
                والمؤشرات والتقارير بطريقة مناسبة للتقييم والجوائز والتميز
                المؤسسي.
              </p>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8">
              {[
                {
                  icon: "📊",
                  title: "لوحة قيادة متقدمة",
                  description:
                    "رسوم بيانية تفاعلية ومؤشرات أداء شاملة لتتبع الإنجازات",
                },
                {
                  icon: "📁",
                  title: "22 قسم متخصص",
                  description:
                    "أقسام منظمة بعناية لتغطية جميع جوانب التميز المؤسسي",
                },
                {
                  icon: "📸",
                  title: "نظام شواهد متكامل",
                  description:
                    "رفع ملفات وروابط خارجية مع تصنيف وربط بالإنجازات والمعايير",
                },
                {
                  icon: "📄",
                  title: "تقارير تلقائية",
                  description:
                    "توليد تقارير احترافية وملف التقديم للجائزة بضغطة زر",
                },
                {
                  icon: "🔐",
                  title: "أمان وحماية",
                  description: "نظام تسجيل دخول آمن وحماية كاملة للبيانات",
                },
                {
                  icon: "📱",
                  title: "متوافق مع الجوال",
                  description:
                    "تصميم متجاوب يعمل بسلاسة على جميع الأجهزة والشاشات",
                },
              ].map((feature, index) => (
                <div
                  key={index}
                  className="luxury-card p-6 space-y-3 hover:shadow-lg transition-all duration-300"
                >
                  <div className="text-3xl">{feature.icon}</div>
                  <h3 className="font-semibold text-foreground text-lg">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>

            {/* CTA Button */}
            <div className="pt-8">
              <Button
                onClick={() => navigate("/login")}
                size="lg"
                className="gap-2 px-8 py-6 text-lg font-semibold"
              >
                ابدأ الآن
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <p className="text-sm text-muted-foreground mt-4">
                استخدم حسابك للدخول إلى المنصة والبدء في توثيق إنجازاتك
              </p>
            </div>
          </div>

          {/* Decorative Element */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-20 right-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
            <div className="absolute bottom-20 left-10 w-72 h-72 bg-secondary/5 rounded-full blur-3xl" />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="container py-6 text-center text-sm text-muted-foreground">
          <p>منصة ملف إنجاز المديرة للتميز المؤسسي © 2026</p>
        </div>
      </footer>
    </div>
  );
}
