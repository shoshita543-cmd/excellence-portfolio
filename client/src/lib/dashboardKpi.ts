export type KpiStatus = "on_track" | "at_risk" | "off_track" | null;

export interface KpiStatusPresentation {
  label: string;
  badgeClassName: string;
  dotClassName: string;
}

const KPI_STATUS_PRESENTATION: Record<
  Exclude<KpiStatus, null>,
  KpiStatusPresentation
> = {
  on_track: {
    label: "على المسار",
    badgeClassName:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/70 dark:bg-emerald-950/50 dark:text-emerald-300",
    dotClassName: "bg-emerald-500",
  },
  at_risk: {
    label: "معرض للخطر",
    badgeClassName:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/70 dark:bg-amber-950/50 dark:text-amber-300",
    dotClassName: "bg-amber-500",
  },
  off_track: {
    label: "متأخر",
    badgeClassName:
      "border-red-200 bg-red-50 text-red-700 dark:border-red-900/70 dark:bg-red-950/50 dark:text-red-300",
    dotClassName: "bg-red-500",
  },
};

const UNSET_STATUS_PRESENTATION: KpiStatusPresentation = {
  label: "غير محدد",
  badgeClassName:
    "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300",
  dotClassName: "bg-slate-400",
};

export function getKpiStatusPresentation(
  status: KpiStatus
): KpiStatusPresentation {
  return status ? KPI_STATUS_PRESENTATION[status] : UNSET_STATUS_PRESENTATION;
}

export function parseKpiNumber(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function calculateKpiProgress(
  currentValue: string | number | null | undefined,
  targetValue: string | number | null | undefined
) {
  const current = parseKpiNumber(currentValue);
  const target = parseKpiNumber(targetValue);

  if (current === null || target === null || target <= 0) return null;

  return Math.min(100, Math.max(0, Math.round((current / target) * 100)));
}
