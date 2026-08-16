import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { ExcellenceDashboardLayout } from "@/components/ExcellenceDashboardLayout";
import { CardComponent } from "@/components/CardComponent";
import { AddCardDialog } from "@/components/AddCardDialog";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SECTIONS_DATA } from "@shared/sections";
import { toast } from "sonner";

export default function PartnershipsPage() {
  const { user, loading: authLoading } = useAuth();
  const [expandedCard, setExpandedCard] = useState<number | null>(null);
  const [editingPartnershipId, setEditingPartnershipId] = useState<number | null>(null);

  // Find section data
  const sectionData = SECTIONS_DATA.find((s) => s.englishName === "partnerships");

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

  // Fetch partnerships for this section
  const partnershipsQuery = trpc.partnerships.list.useQuery(
    { sectionId: currentSection?.id || 0 },
    { enabled: !!currentSection?.id }
  );

  // Create partnership mutation
  const createPartnershipMutation = trpc.partnerships.create.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة الشراكة بنجاح");
      partnershipsQuery.refetch();
    },
    onError: (error) => {
      toast.error("حدث خطأ في إضافة الشراكة");
      if (import.meta.env.DEV) console.error(error);
    },
  });

  const updatePartnershipMutation = trpc.partnerships.update.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث الشراكة بنجاح");
      setEditingPartnershipId(null);
      partnershipsQuery.refetch();
    },
    onError: (error) => {
      toast.error("حدث خطأ في تحديث الشراكة");
      if (import.meta.env.DEV) console.error(error);
    },
  });

  const deletePartnershipMutation = trpc.partnerships.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الشراكة بنجاح");
      partnershipsQuery.refetch();
    },
    onError: (error) => {
      toast.error("حدث خطأ في حذف الشراكة");
      if (import.meta.env.DEV) console.error(error);
    },
  });

  const handleAddPartnership = async (data: Record<string, any>) => {
    if (!currentSection?.id) {
      toast.error("خطأ في تحميل القسم");
      return;
    }

    createPartnershipMutation.mutate({
      sectionId: currentSection.id,
      partnerName: data.partnerName,
      partnershipType: data.partnershipType,
      objective: data.objective,
      executionPlan: data.executionPlan,
      schoolRole: data.schoolRole,
      principalRole: data.principalRole,
      results: data.results,
      impact: data.impact,
      successIndicators: data.successIndicators,
    });
  };

  const handleUpdatePartnership = async (data: Record<string, any>) => {
    if (!editingPartnershipId) return;

    updatePartnershipMutation.mutate({
      id: editingPartnershipId,
      partnerName: data.partnerName,
      partnershipType: data.partnershipType,
      objective: data.objective,
      executionPlan: data.executionPlan,
      schoolRole: data.schoolRole,
      principalRole: data.principalRole,
      results: data.results,
      impact: data.impact,
      successIndicators: data.successIndicators,
    });
  };

  const handleDeletePartnership = (id: number) => {
    if (window.confirm("هل تريدين حذف هذه الشراكة؟ لا يمكن التراجع عن الحذف.")) {
      deletePartnershipMutation.mutate({ id });
    }
  };

  const partnershipFields = [
    { name: "partnerName", label: "اسم الشريك", type: "text" as const, required: true },
    { name: "partnershipType", label: "نوع الشراكة", type: "text" as const },
    { name: "objective", label: "هدف الشراكة", type: "textarea" as const },
    { name: "executionPlan", label: "خطة التنفيذ", type: "textarea" as const },
    { name: "schoolRole", label: "دور المدرسة", type: "textarea" as const },
    { name: "principalRole", label: "دور المديرة", type: "textarea" as const },
    { name: "results", label: "النتائج", type: "textarea" as const },
    { name: "impact", label: "الأثر", type: "textarea" as const },
    { name: "successIndicators", label: "مؤشرات النجاح", type: "textarea" as const },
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
    <ExcellenceDashboardLayout currentSection="partnerships">
      <div className="space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="luxury-heading-1">الشراكات</h1>
          <p className="luxury-text-body text-muted-foreground">
            إدارة وتوثيق الشراكات الاستراتيجية والتعاونات
          </p>
        </div>

        {/* Add Button */}
        <div className="flex gap-4 flex-wrap">
          <AddCardDialog
            title="شراكة"
            buttonLabel="إضافة شراكة جديدة"
            dialogTitle="إضافة شراكة جديدة"
            submitLabel="حفظ الشراكة"
            fields={partnershipFields}
            onSubmit={handleAddPartnership}
            isLoading={createPartnershipMutation.isPending}
          />
        </div>

        {/* Cards List */}
        <div className="space-y-4">
          {partnershipsQuery.isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-40" />
              ))}
            </div>
          ) : partnershipsQuery.data && partnershipsQuery.data.length > 0 ? (
            <div className="space-y-4">
              {partnershipsQuery.data.map((partnership) => (
                <CardComponent
                  key={partnership.id}
                  id={partnership.id}
                  title={partnership.partnerName}
                  subtitle={partnership.partnershipType || undefined}
                  status={partnership.status as any}
                  data={{
                    objective: partnership.objective,
                    executionPlan: partnership.executionPlan,
                    schoolRole: partnership.schoolRole,
                    principalRole: partnership.principalRole,
                    results: partnership.results,
                    impact: partnership.impact,
                    successIndicators: partnership.successIndicators,
                  }}
                  onEdit={(id) => setEditingPartnershipId(id)}
                  onDelete={handleDeletePartnership}
                  onView={(id) => {
                    setExpandedCard(expandedCard === id ? null : id);
                  }}
                />
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground text-lg">
                لا توجد شراكات في هذا القسم حالياً
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                اضغط على زر "إضافة شراكة جديدة" للبدء
              </p>
            </Card>
          )}
        </div>

        <AddCardDialog
          title="شراكة"
          dialogTitle="تعديل الشراكة"
          submitLabel="حفظ تعديلات الشراكة"
          fields={partnershipFields}
          initialValues={
            partnershipsQuery.data?.find(
              (partnership) => partnership.id === editingPartnershipId
            ) ?? undefined
          }
          onSubmit={handleUpdatePartnership}
          isLoading={updatePartnershipMutation.isPending}
          open={editingPartnershipId !== null}
          onOpenChange={(open) => {
            if (!open) setEditingPartnershipId(null);
          }}
        />
      </div>
    </ExcellenceDashboardLayout>
  );
}
