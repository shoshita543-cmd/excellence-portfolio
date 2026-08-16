import { useState } from "react";
import { Edit2, Trash2, Eye, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CardComponentProps {
  id: number;
  title: string;
  subtitle?: string;
  status?: "draft" | "active" | "archived";
  completionPercentage?: number;
  data: Record<string, any>;
  onEdit?: (id: number) => void;
  onDelete?: (id: number) => void;
  onView?: (id: number) => void;
  children?: React.ReactNode;
  className?: string;
}

export function CardComponent({
  id,
  title,
  subtitle,
  status = "active",
  completionPercentage = 0,
  data,
  onEdit,
  onDelete,
  onView,
  children,
  className,
}: CardComponentProps) {
  const [expanded, setExpanded] = useState(false);

  const statusColors = {
    draft: "bg-yellow-100 text-yellow-800",
    active: "bg-green-100 text-green-800",
    archived: "bg-gray-100 text-gray-800",
  };

  const statusLabels = {
    draft: "مسودة",
    active: "نشط",
    archived: "مؤرشف",
  };

  return (
    <div
      className={cn(
        "luxury-card p-6 space-y-4 hover:shadow-lg transition-all duration-300",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h3 className="text-lg font-semibold text-foreground truncate">
              {title}
            </h3>
            <span
              className={cn(
                "px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap",
                statusColors[status]
              )}
            >
              {statusLabels[status]}
            </span>
          </div>
          {subtitle && (
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {onView && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onView(id)}
              title="عرض"
              className="p-2 h-auto"
            >
              <Eye className="w-4 h-4" />
            </Button>
          )}
          {onEdit && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onEdit(id)}
              title="تعديل"
              className="p-2 h-auto"
            >
              <Edit2 className="w-4 h-4" />
            </Button>
          )}
          {onDelete && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onDelete(id)}
              title="حذف"
              className="p-2 h-auto text-destructive hover:text-destructive"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Completion Progress */}
      {completionPercentage > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">نسبة الاكتمال</span>
            <span className="font-semibold text-primary">
              {completionPercentage}%
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-primary to-secondary h-full transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      )}

      {/* Content */}
      {expanded && (
        <div className="pt-4 border-t border-border space-y-4">
          {children ? (
            children
          ) : (
            <div className="space-y-3">
              {Object.entries(data).map(([key, value]) => {
                if (!value) return null;
                return (
                  <div key={key} className="text-sm">
                    <dt className="font-semibold text-foreground capitalize">
                      {key.replace(/([A-Z])/g, " $1").trim()}
                    </dt>
                    <dd className="text-muted-foreground mt-1 break-words">
                      {typeof value === "string" ? value : JSON.stringify(value)}
                    </dd>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
