import { Gauge, Target } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  calculateKpiProgress,
  getKpiStatusPresentation,
  type KpiStatus,
} from "@/lib/dashboardKpi";

interface DashboardKpi {
  id: number;
  name: string;
  description: string | null;
  targetValue: string | null;
  currentValue: string | null;
  unit: string | null;
  status: KpiStatus;
}

interface KpiDashboardSectionProps {
  items: DashboardKpi[];
  isLoading: boolean;
  isError: boolean;
}

export function KpiDashboardSection({
  items,
  isLoading,
  isError,
}: KpiDashboardSectionProps) {
  const visibleItems = items.slice(0, 6);
  const summary = {
    total: items.length,
    onTrack: items.filter((item) => item.status === "on_track").length,
    atRisk: items.filter((item) => item.status === "at_risk").length,
    offTrack: items.filter((item) => item.status === "off_track").length,
  };

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-border bg-gradient-to-l from-primary/10 via-card to-secondary/10 p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-xl bg-primary p-2.5 text-primary-foreground">
                <Gauge className="h-5 w-5" />
              </div>
              <h2 className="luxury-heading-3">مؤشرات الأداء KPI</h2>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              متابعة القيم الحالية والمستهدفة وحالة التقدم مباشرة من لوحة القيادة.
            </p>
          </div>
          {!isLoading && items.length > 0 && (
            <div className="rounded-xl border border-secondary/30 bg-card/80 px-4 py-2 text-sm font-semibold shadow-sm">
              إجمالي المؤشرات: {summary.total}
            </div>
          )}
        </div>
      </div>

      <div className="p-6">
        {isLoading ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <Skeleton key={item} className="h-20 rounded-xl" />
              ))}
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              {[1, 2].map((item) => (
                <Skeleton key={item} className="h-44 rounded-xl" />
              ))}
            </div>
          </div>
        ) : isError ? (
          <div className="flex min-h-44 flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/60 p-8 text-center dark:border-red-900/70 dark:bg-red-950/30">
            <Gauge className="h-10 w-10 text-red-500" />
            <h3 className="mt-3 font-bold text-red-700 dark:text-red-300">
              تعذر تحميل مؤشرات الأداء
            </h3>
            <p className="mt-1 text-sm text-red-600/80 dark:text-red-300/80">
              يرجى تحديث الصفحة والمحاولة مرة أخرى.
            </p>
          </div>
        ) : items.length > 0 ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { label: "إجمالي المؤشرات", value: summary.total, color: "text-primary" },
                { label: "على المسار", value: summary.onTrack, color: "text-emerald-600 dark:text-emerald-400" },
                { label: "معرضة للخطر", value: summary.atRisk, color: "text-amber-600 dark:text-amber-400" },
                { label: "متأخرة", value: summary.offTrack, color: "text-red-600 dark:text-red-400" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-border bg-muted/35 p-4">
                  <p className="text-xs font-semibold text-muted-foreground">{item.label}</p>
                  <p className={cn("mt-2 text-2xl font-bold", item.color)}>{item.value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              {visibleItems.map((item) => {
                const status = getKpiStatusPresentation(item.status);
                const progress = calculateKpiProgress(item.currentValue, item.targetValue);
                const unit = item.unit ? ` ${item.unit}` : "";

                return (
                  <article key={item.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="font-bold text-foreground">{item.name}</h3>
                        {item.description && (
                          <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold", status.badgeClassName)}>
                        <span className={cn("h-2 w-2 rounded-full", status.dotClassName)} />
                        {status.label}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-primary/5 p-3">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                          <Gauge className="h-3.5 w-3.5" /> القيمة الحالية
                        </p>
                        <p className="mt-1 text-lg font-bold text-primary">
                          {item.currentValue ?? "—"}{item.currentValue !== null ? unit : ""}
                        </p>
                      </div>
                      <div className="rounded-xl bg-secondary/10 p-3">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                          <Target className="h-3.5 w-3.5" /> القيمة المستهدفة
                        </p>
                        <p className="mt-1 text-lg font-bold text-secondary-foreground">
                          {item.targetValue ?? "—"}{item.targetValue !== null ? unit : ""}
                        </p>
                      </div>
                    </div>

                    {progress !== null && (
                      <div className="mt-4">
                        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-muted-foreground">
                          <span>نسبة التقدم</span>
                          <span>{progress}%</span>
                        </div>
                        <div
                          className="h-2.5 overflow-hidden rounded-full bg-muted"
                          role="progressbar"
                          aria-label={`تقدم ${item.name}`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={progress}
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-l from-primary to-secondary"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            {items.length > visibleItems.length && (
              <p className="text-center text-sm text-muted-foreground">
                يتم عرض أحدث {visibleItems.length} مؤشرات من أصل {items.length}.
              </p>
            )}
          </div>
        ) : (
          <div className="flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/25 p-8 text-center">
            <Target className="h-10 w-10 text-secondary" />
            <h3 className="mt-3 font-bold text-foreground">لا توجد مؤشرات أداء مسجلة بعد</h3>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              ستظهر هنا المؤشرات المسجلة مع القيم الحالية والمستهدفة وحالة كل مؤشر.
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
