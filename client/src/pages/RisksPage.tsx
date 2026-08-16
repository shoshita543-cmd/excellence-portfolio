import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { ExcellenceDashboardLayout } from "@/components/ExcellenceDashboardLayout";
import { CardComponent } from "@/components/CardComponent";
import { AddCardDialog } from "@/components/AddCardDialog";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle } from "lucide-react";
import { SECTIONS_DATA } from "@shared/sections";
import { toast } from "sonner";

export default function RisksPage() {
  const { user, loading: authLoading } = useAuth();
  const [expandedCard, setExpandedCard] = useState<number | null>(null);
  const [editingRiskId, setEditingRiskId] = useState<number | null>(null);

  // Find section data
  const sectionData = SECTIONS_DATA.find((s) => s.englishName === "risk_management");

  if (!sectionData) {
    return (
      <ExcellenceDashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">القسم غير موجود</p>
        </div>
      </ExcellenceDashboardLayout>
    );
  }

  // Fetch sections to get ID
  const sectionsQuery = trpc.sections.list.useQuery();
  const currentSection = sectionsQuery.data?.find(
    (s) => s.arabicName === sectionData.arabicName
  );

  // Fetch risks for this section
  const risksQuery = trpc.risks.list.useQuery(
    { sectionId: currentSection?.id || 0 },
    { enabled: !!currentSection?.id }
  );

  // Create risk mutation
  const createRiskMutation = trpc.risks.create.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة الخطر بنجاح");
      risksQuery.refetch();
    },
    onError: (error) => {
      toast.error("حدث خطأ في إضافة الخطر");
      if (import.meta.env.DEV) console.error(error);
    },
  });

  const updateRiskMutation = trpc.risks.update.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث الخطر بنجاح");
      setEditingRiskId(null);
      risksQuery.refetch();
    },
    onError: (error) => {
      toast.error("حدث خطأ في تحديث الخطر");
      if (import.meta.env.DEV) console.error(error);
    },
  });

  const deleteRiskMutation = trpc.risks.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الخطر بنجاح");
      risksQuery.refetch();
    },
    onError: (error) => {
      toast.error("حدث خطأ في حذف الخطر");
      if (import.meta.env.DEV) console.error(error);
    },
  });

  const handleAddRisk = async (data: Record<string, any>) => {
    if (!currentSection?.id) {
      toast.error("خطأ في تحميل القسم");
      return;
    }

    createRiskMutation.mutate({
      sectionId: currentSection.id,
      riskNumber: data.riskNumber,
      riskDescription: data.riskDescription,
      riskType: data.riskType,
      probability: data.probability,
      impact: data.impact,
      severity: data.severity,
      preventiveMeasures: data.preventiveMeasures,
      treatmentPlan: data.treatmentPlan,
      responsible: data.responsible,
      riskStatus: data.riskStatus,
    });
  };

  const handleUpdateRisk = async (data: Record<string, any>) => {
    if (!editingRiskId) return;

    updateRiskMutation.mutate({
      id: editingRiskId,
      riskNumber: data.riskNumber,
      riskDescription: data.riskDescription,
      riskType: data.riskType,
      probability: data.probability,
      impact: data.impact,
      severity: data.severity,
      preventiveMeasures: data.preventiveMeasures,
      treatmentPlan: data.treatmentPlan,
      responsible: data.responsible,
      riskStatus: data.riskStatus,
    });
  };

  const handleDeleteRisk = (id: number) => {
    if (window.confirm("هل تريدين حذف هذا الخطر؟ لا يمكن التراجع عن الحذف.")) {
      deleteRiskMutation.mutate({ id });
    }
  };

  const riskFields = [
    { name: "riskNumber", label: "رقم الخطر", type: "text" as const, required: true },
    { name: "riskDescription", label: "وصف الخطر", type: "textarea" as const, required: true },
    { name: "riskType", label: "نوع الخطر", type: "text" as const },
    {
      name: "probability",
      label: "احتمال الحدوث",
      type: "select" as const,
      options: [
        { value: "low", label: "منخفض" },
        { value: "medium", label: "متوسط" },
        { value: "high", label: "مرتفع" },
      ],
    },
    {
      name: "impact",
      label: "درجة التأثير",
      type: "select" as const,
      options: [
        { value: "low", label: "منخفضة" },
        { value: "medium", label: "متوسطة" },
        { value: "high", label: "مرتفعة" },
      ],
    },
    { name: "severity", label: "مستوى الخطورة", type: "text" as const },
    { name: "preventiveMeasures", label: "الإجراءات الوقائية", type: "textarea" as const },
    { name: "treatmentPlan", label: "خطة المعالجة", type: "textarea" as const },
    { name: "responsible", label: "المسؤول", type: "text" as const },
    {
      name: "riskStatus",
      label: "حالة الخطر",
      type: "select" as const,
      options: [
        { value: "open", label: "مفتوح" },
        { value: "in_progress", label: "قيد المعالجة" },
        { value: "closed", label: "مغلق" },
      ],
    },
  ];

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
    <ExcellenceDashboardLayout currentSection="risk_management">
      <div className="space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-destructive" />
            <h1 className="luxury-heading-1">إدارة المخاطر</h1>
          </div>
          <p className="luxury-text-body text-muted-foreground">
            تحديد وتقييم ومعالجة المخاطر المحتملة
          </p>
        </div>

        {/* Add Button */}
        <div className="flex gap-4 flex-wrap">
          <AddCardDialog
            title="خطر"
            buttonLabel="إضافة خطر جديد"
            dialogTitle="تسجيل خطر جديد"
            submitLabel="حفظ الخطر"
            fields={riskFields}
            onSubmit={handleAddRisk}
            isLoading={createRiskMutation.isPending}
          />
        </div>

        {/* Cards List */}
        <div className="space-y-4">
          {risksQuery.isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-40" />
              ))}
            </div>
          ) : risksQuery.data && risksQuery.data.length > 0 ? (
            <div className="space-y-4">
              {risksQuery.data.map((risk) => (
                <CardComponent
                  key={risk.id}
                  id={risk.id}
                  title={`${risk.riskNumber}: ${risk.riskDescription.substring(0, 50)}...`}
                  subtitle={risk.riskType || undefined}
                  status="active"
                  data={{
                    riskDescription: risk.riskDescription,
                    probability: risk.probability,
                    impact: risk.impact,
                    severity: risk.severity,
                    preventiveMeasures: risk.preventiveMeasures,
                    treatmentPlan: risk.treatmentPlan,
                    responsible: risk.responsible,
                    riskStatus: risk.riskStatus,
                  }}
                  onEdit={(id) => setEditingRiskId(id)}
                  onDelete={handleDeleteRisk}
                  onView={(id) => {
                    setExpandedCard(expandedCard === id ? null : id);
                  }}
                />
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground text-lg">
                لا توجد مخاطر مسجلة في هذا القسم حالياً
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                اضغط على زر "إضافة خطر جديد" للبدء
              </p>
            </Card>
          )}
        </div>

        <AddCardDialog
          title="خطر"
          dialogTitle="تعديل الخطر"
          submitLabel="حفظ تعديلات الخطر"
          fields={riskFields}
          initialValues={
            risksQuery.data?.find((risk) => risk.id === editingRiskId) ?? undefined
          }
          onSubmit={handleUpdateRisk}
          isLoading={updateRiskMutation.isPending}
          open={editingRiskId !== null}
          onOpenChange={(open) => {
            if (!open) setEditingRiskId(null);
          }}
        />
      </div>
    </ExcellenceDashboardLayout>
  );
}
