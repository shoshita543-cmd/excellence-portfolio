import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { ExcellenceDashboardLayout } from "@/components/ExcellenceDashboardLayout";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileText, Download, Plus, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";

const REPORT_TYPES = [
  { id: "principal_achievement", label: "تقرير إنجاز المديرة", icon: "📊" },
  { id: "quality", label: "تقرير الجودة", icon: "✓" },
  { id: "institutional_excellence", label: "تقرير التميز المؤسسي", icon: "⭐" },
  { id: "award_submission", label: "ملف التقديم للجائزة", icon: "🏆" },
];

export default function ReportsPage() {
  const { user, loading: authLoading } = useAuth();
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState<string>("");
  const [formData, setFormData] = useState({
    title: "",
    content: "",
  });

  // Fetch reports
  const reportsQuery = trpc.reports.list.useQuery();

  // Create report mutation
  const createReportMutation = trpc.reports.create.useMutation({
    onSuccess: () => {
      toast.success("تم إنشاء التقرير بنجاح");
      setFormData({ title: "", content: "" });
      setSelectedReportType("");
      setOpenDialog(false);
      reportsQuery.refetch();
    },
    onError: (error) => {
      toast.error("حدث خطأ في إنشاء التقرير");
      if (import.meta.env.DEV) console.error(error);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReportType || !formData.title) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    createReportMutation.mutate({
      reportType: selectedReportType as any,
      title: formData.title,
      content: formData.content,
    });
  };

  const handleGenerateReport = (reportType: string) => {
    const reportTypeData = REPORT_TYPES.find((rt) => rt.id === reportType);
    setSelectedReportType(reportType);
    setFormData({
      title: reportTypeData?.label || "",
      content: "",
    });
    setOpenDialog(true);
  };

  if (authLoading || !user) {
    return (
      <ExcellenceDashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </ExcellenceDashboardLayout>
    );
  }

  return (
    <ExcellenceDashboardLayout currentSection="reports">
      <div className="space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="luxury-heading-1">التقارير</h1>
          <p className="luxury-text-body text-muted-foreground">
            إنشاء وإدارة التقارير الرسمية والملفات المتخصصة
          </p>
        </div>

        {/* Report Types Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {REPORT_TYPES.map((reportType) => (
            <Card key={reportType.id} className="p-6 hover:shadow-lg transition-all">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="text-3xl">{reportType.icon}</div>
                    <h3 className="font-semibold text-foreground text-lg">
                      {reportType.label}
                    </h3>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  {reportType.id === "principal_achievement" &&
                    "تقرير شامل لإنجازات المديرة وإسهاماتها القيادية"}
                  {reportType.id === "quality" &&
                    "تقرير الجودة والمعايير المحققة"}
                  {reportType.id === "institutional_excellence" &&
                    "تقرير التميز المؤسسي والمؤشرات الرئيسية"}
                  {reportType.id === "award_submission" &&
                    "ملف التقديم الكامل للجوائز والتكريمات"}
                </p>
                <Button
                  onClick={() => handleGenerateReport(reportType.id)}
                  className="w-full gap-2"
                >
                  <Plus className="w-4 h-4" />
                  إنشاء التقرير
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Report Dialog */}
        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>إنشاء تقرير جديد</DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">عنوان التقرير *</Label>
                <Input
                  id="title"
                  placeholder="أدخل عنوان التقرير"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  required
                />
              </div>

              {/* Content */}
              <div className="space-y-2">
                <Label htmlFor="content">محتوى التقرير</Label>
                <Textarea
                  id="content"
                  placeholder="أدخل محتوى التقرير"
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  rows={8}
                />
              </div>

              {/* Submit */}
              <div className="flex gap-3 justify-end pt-4 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpenDialog(false)}
                  disabled={createReportMutation.isPending}
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={createReportMutation.isPending}
                >
                  {createReportMutation.isPending ? "جاري الإنشاء..." : "إنشاء التقرير"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Reports List */}
        <div className="space-y-4">
          <h2 className="luxury-heading-3">التقارير المنشأة</h2>
          {reportsQuery.isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : reportsQuery.data && reportsQuery.data.length > 0 ? (
            <div className="space-y-4">
              {reportsQuery.data.map((report) => {
                const reportType = REPORT_TYPES.find(
                  (rt) => rt.id === report.reportType
                );
                return (
                  <Card key={report.id} className="p-6 hover:shadow-lg transition-all">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{reportType?.icon}</span>
                          <div>
                            <h3 className="font-semibold text-foreground">
                              {report.title}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              {reportType?.label}
                            </p>
                          </div>
                        </div>
                        {report.content && (
                          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                            {report.content}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-2">
                          تم الإنشاء: {new Date(report.createdAt).toLocaleDateString("ar-SA")}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground text-lg">
                لم يتم إنشاء أي تقارير حالياً
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                اختر نوع التقرير أعلاه للبدء
              </p>
            </Card>
          )}
        </div>
      </div>
    </ExcellenceDashboardLayout>
  );
}
