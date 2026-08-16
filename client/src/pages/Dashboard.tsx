import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { ExcellenceDashboardLayout } from "@/components/ExcellenceDashboardLayout";
import { KpiDashboardSection } from "@/components/KpiDashboardSection";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Award,
  FileText,
  CheckCircle,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";

interface DashboardMetric {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [initialized, setInitialized] = useState(false);

  // Initialize sections
  const initSections = trpc.sections.initializeSections.useMutation();

  // Fetch data
  const fileStatusQuery = trpc.fileStatus.get.useQuery();
  const sectionsQuery = trpc.sections.list.useQuery();
  const kpisQuery = trpc.kpis.listAll.useQuery(undefined, {
    enabled: Boolean(user),
  });
  const updatesQuery = trpc.updates.recent.useQuery({ limit: 5 });

  useEffect(() => {
    if (!authLoading && user && !initialized) {
      initSections.mutate(undefined, {
        onSuccess: () => {
          setInitialized(true);
          sectionsQuery.refetch();
        },
      });
    }
  }, [authLoading, user, initialized]);

  if (authLoading || !user) {
    return (
      <ExcellenceDashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </ExcellenceDashboardLayout>
    );
  }

  // Calculate metrics
  const totalSections = sectionsQuery.data?.length || 22;
  const completedSections = fileStatusQuery.data?.completedSections || 0;
  const completionPercentage = Math.round(
    (completedSections / totalSections) * 100
  );
  const totalAchievements = fileStatusQuery.data?.totalAchievements || 0;
  const totalEvidence = fileStatusQuery.data?.totalEvidence || 0;
  const totalInitiatives = fileStatusQuery.data?.totalInitiatives || 0;
  const excellenceReadiness =
    parseFloat(fileStatusQuery.data?.excellenceReadiness as string) || 0;

  const metrics: DashboardMetric[] = [
    {
      label: "نسبة اكتمال الملف",
      value: `${completionPercentage}%`,
      icon: <CheckCircle className="w-6 h-6" />,
      color: "#1a3a52",
      bgColor: "#e8f0f7",
    },
    {
      label: "عدد الإنجازات",
      value: totalAchievements,
      icon: <Award className="w-6 h-6" />,
      color: "#d4af37",
      bgColor: "#fef9e7",
    },
    {
      label: "عدد الشواهد",
      value: totalEvidence,
      icon: <FileText className="w-6 h-6" />,
      color: "#1a3a52",
      bgColor: "#e8f0f7",
    },
    {
      label: "عدد المبادرات",
      value: totalInitiatives,
      icon: <Zap className="w-6 h-6" />,
      color: "#d4af37",
      bgColor: "#fef9e7",
    },
    {
      label: "الأقسام المكتملة",
      value: `${completedSections}/${totalSections}`,
      icon: <TrendingUp className="w-6 h-6" />,
      color: "#1a3a52",
      bgColor: "#e8f0f7",
    },
    {
      label: "مستوى الجاهزية للتميز",
      value: `${excellenceReadiness}%`,
      icon: <Users className="w-6 h-6" />,
      color: "#d4af37",
      bgColor: "#fef9e7",
    },
  ];

  // Chart data
  const progressData = [
    { name: "مكتمل", value: completedSections, fill: "#1a3a52" },
    { name: "متبقي", value: totalSections - completedSections, fill: "#d4af37" },
  ];

  const achievementTrendData = [
    { month: "يناير", achievements: 2, evidence: 4 },
    { month: "فبراير", achievements: 3, evidence: 6 },
    { month: "مارس", achievements: 5, evidence: 8 },
    { month: "أبريل", achievements: 4, evidence: 7 },
    { month: "مايو", achievements: 6, evidence: 10 },
    { month: "يونيو", achievements: totalAchievements, evidence: totalEvidence },
  ];

  const kpiItems = kpisQuery.data || [];

  return (
    <ExcellenceDashboardLayout currentSection="home">
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="luxury-heading-1">لوحة القيادة</h1>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {metrics.map((metric, index) => (
            <Card
              key={index}
              className="p-6 space-y-4 hover:shadow-lg transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: metric.bgColor }}
                >
                  <div style={{ color: metric.color }}>{metric.icon}</div>
                </div>
                <span className="text-sm text-muted-foreground">
                  {metric.label}
                </span>
              </div>
              <div className="text-3xl font-bold" style={{ color: metric.color }}>
                {metric.value}
              </div>
            </Card>
          ))}
        </div>

        <KpiDashboardSection
          items={kpiItems}
          isLoading={kpisQuery.isLoading}
          isError={kpisQuery.isError}
        />

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Progress Chart */}
          <Card className="p-6">
            <h3 className="luxury-heading-3 mb-6">تقدم الأقسام</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={progressData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {progressData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          {/* Trend Chart */}
          <Card className="p-6">
            <h3 className="luxury-heading-3 mb-6">الاتجاه الزمني</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={achievementTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8f0f7" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="achievements"
                  stroke="#1a3a52"
                  name="الإنجازات"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="evidence"
                  stroke="#d4af37"
                  name="الشواهد"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Bar Chart */}
        <Card className="p-6">
          <h3 className="luxury-heading-3 mb-6">مقارنة الإنجازات والشواهد</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={achievementTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8f0f7" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="achievements" fill="#1a3a52" name="الإنجازات" />
              <Bar dataKey="evidence" fill="#d4af37" name="الشواهد" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Recent Updates */}
        <Card className="p-6">
          <h3 className="luxury-heading-3 mb-6">آخر التحديثات</h3>
          {updatesQuery.isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : updatesQuery.data && updatesQuery.data.length > 0 ? (
            <div className="space-y-4">
              {updatesQuery.data.map((update) => (
                <div
                  key={update.id}
                  className="p-4 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground">
                        {update.title}
                      </p>
                      {update.description && (
                        <p className="text-sm text-muted-foreground mt-1 truncate">
                          {update.description}
                        </p>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(update.createdAt).toLocaleDateString("ar-SA")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              لا توجد تحديثات حالياً
            </p>
          )}
        </Card>
      </div>
    </ExcellenceDashboardLayout>
  );
}
