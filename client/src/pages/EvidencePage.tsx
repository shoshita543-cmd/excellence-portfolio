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
import { FileText, Link as LinkIcon, Plus, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";

async function fileToBase64(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const chunks: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    let chunk = "";
    const end = Math.min(offset + 8192, bytes.length);
    for (let index = offset; index < end; index += 1) {
      chunk += String.fromCharCode(bytes[index]);
    }
    chunks.push(chunk);
  }
  return btoa(chunks.join(""));
}

export default function EvidencePage() {
  const { user, loading: authLoading } = useAuth();
  const [openDialog, setOpenDialog] = useState(false);
  const [evidenceType, setEvidenceType] = useState<"file" | "link" | "text">("file");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    fileUrl: "",
    externalLink: "",
    category: "",
  });

  // Fetch evidence
  const evidenceQuery = trpc.evidence.list.useQuery();
  const uploadMutation = trpc.files.upload.useMutation();

  // Create evidence mutation
  const createEvidenceMutation = trpc.evidence.create.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة الشاهد بنجاح");
      setFormData({ title: "", description: "", fileUrl: "", externalLink: "", category: "" });
      setSelectedFile(null);
      setOpenDialog(false);
      evidenceQuery.refetch();
    },
    onError: (error) => {
      toast.error("حدث خطأ في إضافة الشاهد");
      if (import.meta.env.DEV) console.error(error);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) {
      toast.error("يرجى إدخال عنوان الشاهد");
      return;
    }

    try {
      let fileUrl = formData.fileUrl || undefined;
      if (evidenceType === "file" && selectedFile) {
        if (selectedFile.size > 10 * 1024 * 1024) {
          toast.error("حجم الملف يجب ألا يتجاوز 10 ميجابايت");
          return;
        }
        const uploaded = await uploadMutation.mutateAsync({
          fileName: selectedFile.name,
          contentType: selectedFile.type || "application/octet-stream",
          base64: await fileToBase64(selectedFile),
        });
        fileUrl = uploaded.url;
      }
      if (evidenceType === "file" && !fileUrl) {
        toast.error("يرجى اختيار ملف أو إدخال رابطه");
        return;
      }

      await createEvidenceMutation.mutateAsync({
        title: formData.title,
        description: formData.description,
        evidenceType,
        fileUrl: evidenceType === "file" ? fileUrl : undefined,
        externalLink: evidenceType === "link" ? formData.externalLink : undefined,
        category: formData.category,
      });
    } catch (error) {
      if (import.meta.env.DEV) console.error(error);
    }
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
    <ExcellenceDashboardLayout currentSection="evidence_center">
      <div className="space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="luxury-heading-1">مركز الشواهد</h1>
          <p className="luxury-text-body text-muted-foreground">
            إدارة شاملة للشواهد والمرفقات والوثائق الداعمة
          </p>
        </div>

        {/* Add Button */}
        <Button onClick={() => setOpenDialog(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          إضافة شاهد جديد
        </Button>

        {/* Evidence Dialog */}
        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>إضافة شاهد جديد</DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Evidence Type Selection */}
              <div className="space-y-2">
                <Label>نوع الشاهد</Label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: "file" as const, label: "ملف", icon: FileText },
                    { value: "link" as const, label: "رابط خارجي", icon: LinkIcon },
                    { value: "text" as const, label: "نص", icon: FileText },
                  ].map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setEvidenceType(type.value)}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        evidenceType === type.value
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <type.icon className="w-5 h-5 mx-auto mb-2" />
                      <span className="text-sm font-medium">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">عنوان الشاهد *</Label>
                <Input
                  id="title"
                  placeholder="أدخل عنوان الشاهد"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">الوصف</Label>
                <Textarea
                  id="description"
                  placeholder="أدخل وصف الشاهد"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                />
              </div>

              {/* Type-specific fields */}
              {evidenceType === "file" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="evidenceFile">رفع ملف من الجهاز</Label>
                    <Input
                      id="evidenceFile"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx"
                      onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                    />
                    <p className="text-xs text-muted-foreground">الحد الأعلى 10 ميجابايت.</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fileUrl">أو رابط ملف موجود</Label>
                    <Input
                      id="fileUrl"
                      placeholder="https://example.com/file.pdf"
                      value={formData.fileUrl}
                      onChange={(e) =>
                        setFormData({ ...formData, fileUrl: e.target.value })
                      }
                    />
                  </div>
                </div>
              )}

              {evidenceType === "link" && (
                <div className="space-y-2">
                  <Label htmlFor="externalLink">الرابط الخارجي</Label>
                  <Input
                    id="externalLink"
                    type="url"
                    placeholder="https://example.com"
                    value={formData.externalLink}
                    onChange={(e) =>
                      setFormData({ ...formData, externalLink: e.target.value })
                    }
                  />
                </div>
              )}

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category">تصنيف الشاهد</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData({ ...formData, category: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر التصنيف" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="document">وثيقة</SelectItem>
                    <SelectItem value="photo">صورة</SelectItem>
                    <SelectItem value="video">فيديو</SelectItem>
                    <SelectItem value="report">تقرير</SelectItem>
                    <SelectItem value="certificate">شهادة</SelectItem>
                    <SelectItem value="other">أخرى</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Submit */}
              <div className="flex gap-3 justify-end pt-4 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpenDialog(false)}
                  disabled={createEvidenceMutation.isPending || uploadMutation.isPending}
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={createEvidenceMutation.isPending || uploadMutation.isPending}
                >
                  {createEvidenceMutation.isPending || uploadMutation.isPending ? "جاري الحفظ..." : "حفظ"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Evidence List */}
        <div className="space-y-4">
          {evidenceQuery.isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : evidenceQuery.data && evidenceQuery.data.length > 0 ? (
            <div className="space-y-4">
              {evidenceQuery.data.map((evidence) => (
                <Card key={evidence.id} className="p-6 hover:shadow-lg transition-all">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground">
                        {evidence.title}
                      </h3>
                      {evidence.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {evidence.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-3 flex-wrap">
                        <span className="inline-block px-3 py-1 rounded-full bg-muted text-xs font-medium">
                          {evidence.category}
                        </span>
                        <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-xs font-medium text-primary">
                          {evidence.evidenceType}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {evidence.fileUrl && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={evidence.fileUrl} target="_blank" rel="noopener noreferrer">
                            <Download className="w-4 h-4" />
                          </a>
                        </Button>
                      )}
                      {evidence.externalLink && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={evidence.externalLink} target="_blank" rel="noopener noreferrer">
                            <LinkIcon className="w-4 h-4" />
                          </a>
                        </Button>
                      )}
                      <Button size="sm" variant="outline" className="text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground text-lg">
                لا توجد شواهد مضافة حالياً
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                اضغط على زر "إضافة شاهد جديد" للبدء
              </p>
            </Card>
          )}
        </div>
      </div>
    </ExcellenceDashboardLayout>
  );
}
