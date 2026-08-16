import { useMemo, useState } from "react";
import { useParams } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { ExcellenceDashboardLayout } from "@/components/ExcellenceDashboardLayout";
import { CardComponent } from "@/components/CardComponent";
import { AddCardDialog } from "@/components/AddCardDialog";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SECTIONS_DATA } from "@shared/sections";
import {
  getSectionFormConfig,
  type AchievementFieldKey,
} from "@/config/sectionForms";
import { toast } from "sonner";

const achievementKeys: AchievementFieldKey[] = [
  "title",
  "field",
  "objective",
  "challenge",
  "executionPlan",
  "principalRole",
  "team",
  "results",
  "impact",
  "kpi",
  "improvementOpportunities",
];

export default function SectionPage() {
  const { sectionName = "" } = useParams<{ sectionName: string }>();
  const { user, loading: authLoading } = useAuth();
  const previewForm =
    import.meta.env.DEV &&
    new URLSearchParams(window.location.search).get("previewForm") === "1";
  const [previewDialogOpen, setPreviewDialogOpen] = useState(previewForm);
  const [expandedCard, setExpandedCard] = useState<number | null>(null);
  const [editingAchievement, setEditingAchievement] = useState<Record<string, any> | null>(null);

  const sectionData = SECTIONS_DATA.find((section) => section.englishName === sectionName);
  const formConfig = getSectionFormConfig(sectionName);
  const sectionsQuery = trpc.sections.list.useQuery(undefined, {
    enabled: Boolean(user),
  });
  const currentSection = sectionsQuery.data?.find(
    (section) => section.arabicName === sectionData?.arabicName
  );
  const achievementsQuery = trpc.achievements.list.useQuery(
    { sectionId: currentSection?.id || 0 },
    { enabled: Boolean(currentSection?.id) }
  );

  const createAchievementMutation = trpc.achievements.create.useMutation({
    onSuccess: async () => {
      toast.success(`تمت إضافة ${formConfig?.itemName || "السجل"} بنجاح`);
      await achievementsQuery.refetch();
    },
    onError: (error) => {
      toast.error(error.message || `تعذر إضافة ${formConfig?.itemName || "السجل"}`);
    },
  });

  const updateAchievementMutation = trpc.achievements.update.useMutation({
    onSuccess: async () => {
      toast.success(`تم تحديث ${formConfig?.itemName || "السجل"} بنجاح`);
      setEditingAchievement(null);
      await achievementsQuery.refetch();
    },
    onError: (error) => {
      toast.error(error.message || `تعذر تحديث ${formConfig?.itemName || "السجل"}`);
    },
  });

  const deleteAchievementMutation = trpc.achievements.delete.useMutation({
    onSuccess: async () => {
      toast.success(`تم حذف ${formConfig?.itemName || "السجل"} بنجاح`);
      await achievementsQuery.refetch();
    },
    onError: (error) => {
      toast.error(error.message || `تعذر حذف ${formConfig?.itemName || "السجل"}`);
    },
  });

  const normalizeAchievementData = (data: Record<string, any>) => ({
    title: String(data.title || formConfig?.itemName || "سجل"),
    field: data.field ? String(data.field) : undefined,
    objective: data.objective ? String(data.objective) : undefined,
    challenge: data.challenge ? String(data.challenge) : undefined,
    executionPlan: data.executionPlan ? String(data.executionPlan) : undefined,
    principalRole: data.principalRole ? String(data.principalRole) : undefined,
    team: data.team ? String(data.team) : undefined,
    results: data.results ? String(data.results) : undefined,
    impact: data.impact ? String(data.impact) : undefined,
    kpi: data.kpi !== undefined && data.kpi !== "" ? String(data.kpi) : undefined,
    improvementOpportunities: data.improvementOpportunities
      ? String(data.improvementOpportunities)
      : undefined,
  });

  const handleAdd = async (data: Record<string, any>) => {
    if (!currentSection?.id || !formConfig) {
      toast.error("تعذر تحميل بيانات القسم");
      return;
    }

    await createAchievementMutation.mutateAsync({
      sectionId: currentSection.id,
      ...normalizeAchievementData(data),
    });
  };

  const handleUpdate = async (data: Record<string, any>) => {
    if (!editingAchievement?.id) return;
    await updateAchievementMutation.mutateAsync({
      id: Number(editingAchievement.id),
      data: normalizeAchievementData(data),
    });
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      `هل أنتِ متأكدة من حذف ${formConfig?.itemName || "هذا السجل"}؟`
    );
    if (!confirmed) return;
    await deleteAchievementMutation.mutateAsync({ id });
  };

  const editInitialValues = useMemo(() => {
    if (!editingAchievement || !formConfig) return {};
    return Object.fromEntries(
      formConfig.fields.map((field) => [
        field.name,
        editingAchievement[field.name] ?? "",
      ])
    );
  }, [editingAchievement, formConfig]);

  if ((authLoading || !user) && !previewForm) {
    return (
      <ExcellenceDashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-44 w-full" />
        </div>
      </ExcellenceDashboardLayout>
    );
  }

  if (!sectionData || !formConfig) {
    return (
      <ExcellenceDashboardLayout>
        <Card className="p-12 text-center">
          <p className="text-lg font-bold text-primary">القسم غير موجود</p>
          <p className="mt-2 text-muted-foreground">
            اختاري القسم المطلوب من القائمة الجانبية.
          </p>
        </Card>
      </ExcellenceDashboardLayout>
    );
  }

  const displayFields = achievementKeys.filter(
    (key) => key !== formConfig.titleField && key !== formConfig.subtitleField
  );

  return (
    <ExcellenceDashboardLayout currentSection={sectionName}>
      <div className="space-y-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-secondary">القسم {sectionData.order}</p>
            <h1 className="luxury-heading-1">{formConfig.sectionTitle}</h1>
            <p className="max-w-3xl text-muted-foreground">{formConfig.description}</p>
          </div>
          <AddCardDialog
            title={formConfig.itemName}
            buttonLabel={formConfig.buttonLabel}
            dialogTitle={formConfig.dialogTitle}
            submitLabel={`حفظ ${formConfig.itemName}`}
            fields={formConfig.fields}
            onSubmit={handleAdd}
            isLoading={createAchievementMutation.isPending}
            open={previewForm ? previewDialogOpen : undefined}
            onOpenChange={previewForm ? setPreviewDialogOpen : undefined}
          />
        </div>

        {achievementsQuery.isLoading || sectionsQuery.isLoading ? (
          <div className="grid gap-5 xl:grid-cols-2">
            {[1, 2].map((item) => (
              <Skeleton key={item} className="h-56 rounded-2xl" />
            ))}
          </div>
        ) : achievementsQuery.data && achievementsQuery.data.length > 0 ? (
          <div className="grid gap-5 xl:grid-cols-2">
            {achievementsQuery.data.map((achievement) => (
              <CardComponent
                key={achievement.id}
                id={achievement.id}
                title={String(achievement[formConfig.titleField] || achievement.title)}
                subtitle={
                  formConfig.subtitleField
                    ? String(achievement[formConfig.subtitleField] || "")
                    : undefined
                }
                status={achievement.status as any}
                data={{}}
                onEdit={() => setEditingAchievement(achievement)}
                onDelete={handleDelete}
                onView={(id) => setExpandedCard(expandedCard === id ? null : id)}
              >
                <dl className="grid gap-4 sm:grid-cols-2">
                  {displayFields.map((key) => {
                    const value = achievement[key];
                    const label = formConfig.labels[key];
                    if (!value || !label) return null;
                    return (
                      <div key={key} className="rounded-xl bg-muted/45 p-4">
                        <dt className="text-xs font-bold text-secondary">{label}</dt>
                        <dd className="mt-1 whitespace-pre-wrap text-sm leading-6 text-foreground">
                          {String(value)}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </CardComponent>
            ))}
          </div>
        ) : (
          <Card className="flex min-h-72 flex-col items-center justify-center gap-4 p-10 text-center">
            <div>
              <h2 className="text-xl font-bold text-primary">{formConfig.emptyTitle}</h2>
              <p className="mt-2 max-w-xl text-muted-foreground">
                {formConfig.emptyDescription}
              </p>
            </div>
            <AddCardDialog
              title={formConfig.itemName}
              buttonLabel={formConfig.buttonLabel}
              dialogTitle={formConfig.dialogTitle}
              submitLabel={`حفظ ${formConfig.itemName}`}
              fields={formConfig.fields}
              onSubmit={handleAdd}
              isLoading={createAchievementMutation.isPending}
            />
          </Card>
        )}

        <AddCardDialog
          title={formConfig.itemName}
          dialogTitle={`تعديل ${formConfig.itemName}`}
          submitLabel={`حفظ تعديلات ${formConfig.itemName}`}
          fields={formConfig.fields}
          onSubmit={handleUpdate}
          isLoading={updateAchievementMutation.isPending}
          open={Boolean(editingAchievement)}
          onOpenChange={(open) => {
            if (!open) setEditingAchievement(null);
          }}
          initialValues={editInitialValues}
          hideTrigger
        />
      </div>
    </ExcellenceDashboardLayout>
  );
}
