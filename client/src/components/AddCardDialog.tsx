import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { createFormState } from "./formState";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface FormField {
  name: string;
  label: string;
  type: "text" | "textarea" | "select" | "number" | "email" | "date";
  required?: boolean;
  options?: { value: string; label: string }[];
  placeholder?: string;
}

interface AddCardDialogProps {
  title: string;
  fields: FormField[];
  onSubmit: (data: Record<string, any>) => Promise<void> | void;
  isLoading?: boolean;
  buttonLabel?: string;
  dialogTitle?: string;
  submitLabel?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  initialValues?: Record<string, any>;
  hideTrigger?: boolean;
}

export function AddCardDialog({
  title,
  fields,
  onSubmit,
  isLoading = false,
  buttonLabel,
  dialogTitle,
  submitLabel = "حفظ",
  open: controlledOpen,
  onOpenChange,
  initialValues,
  hideTrigger = false,
}: AddCardDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const dialogOpen = controlledOpen ?? internalOpen;
  const setDialogOpen = onOpenChange ?? setInternalOpen;
  const [formData, setFormData] = useState<Record<string, any>>(() =>
    createFormState(fields, initialValues)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fieldSignature = fields.map((field) => field.name).join("|");

  useEffect(() => {
    if (dialogOpen) {
      setFormData(createFormState(fields, initialValues));
      setErrors({});
    }
  }, [dialogOpen, fieldSignature, initialValues]);

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    fields.forEach((field) => {
      if (field.required && !formData[field.name]) {
        newErrors[field.name] = `${field.label} مطلوب`;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      await onSubmit(formData);
      setFormData(createFormState(fields, initialValues));
      setErrors({});
      setDialogOpen(false);
    } catch (error) {
      if (import.meta.env.DEV) console.error("Error submitting form:", error);
    }
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      {!hideTrigger && (
        <Button
          onClick={() => setDialogOpen(true)}
          className="gap-2"
          variant="default"
        >
          <Plus className="w-4 h-4" />
          {buttonLabel || `إضافة ${title}`}
        </Button>
      )}

      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{dialogTitle || `إضافة ${title}`}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {fields.map((field) => (
            <div key={field.name} className="space-y-2">
              <Label htmlFor={field.name} className="text-base font-semibold">
                {field.label}
                {field.required && <span className="text-destructive ml-1">*</span>}
              </Label>

              {field.type === "textarea" ? (
                <Textarea
                  id={field.name}
                  placeholder={field.placeholder}
                  value={formData[field.name] || ""}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  className={errors[field.name] ? "border-destructive" : ""}
                  rows={4}
                />
              ) : field.type === "select" ? (
                <Select
                  value={formData[field.name] || ""}
                  onValueChange={(value) => handleChange(field.name, value)}
                >
                  <SelectTrigger
                    className={errors[field.name] ? "border-destructive" : ""}
                  >
                    <SelectValue placeholder={field.placeholder} />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options?.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  id={field.name}
                  type={field.type}
                  placeholder={field.placeholder}
                  value={formData[field.name] || ""}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  className={errors[field.name] ? "border-destructive" : ""}
                />
              )}

              {errors[field.name] && (
                <p className="text-sm text-destructive">{errors[field.name]}</p>
              )}
            </div>
          ))}

          <div className="flex gap-3 justify-end pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={isLoading}
            >
              إلغاء
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "جاري الحفظ..." : submitLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
