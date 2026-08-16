import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { ExcellenceDashboardLayout } from "@/components/ExcellenceDashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { User, Briefcase, GraduationCap, Building2, MapPin } from "lucide-react";
import { toast } from "sonner";

export default function PrincipalDataPage() {
  const { user, loading: authLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    qualification: "",
    yearsOfExperience: "",
    jobTitle: "",
    schoolName: "",
    educationDepartment: "",
    contactEmail: "",
    contactPhone: "",
  });

  // Fetch principal data
  const principalDataQuery = trpc.principal.getData.useQuery(
    undefined,
    { enabled: !!user }
  );

  // Update principal data mutation
  const updateMutation = trpc.principal.upsert.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث البيانات بنجاح");
      setIsEditing(false);
      principalDataQuery.refetch();
    },
    onError: (error: any) => {
      toast.error("حدث خطأ في تحديث البيانات");
      if (import.meta.env.DEV) console.error(error);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName) {
      toast.error("يرجى إدخال الاسم");
      return;
    }

    updateMutation.mutate({
      fullName: formData.fullName,
      schoolName: formData.schoolName,
      yearsOfExperience: formData.yearsOfExperience
        ? parseInt(formData.yearsOfExperience)
        : undefined,
      contactEmail: formData.contactEmail,
      contactPhone: formData.contactPhone,
    });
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

  const data = principalDataQuery.data;

  return (
    <ExcellenceDashboardLayout currentSection="principal_data">
      <div className="space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <User className="w-8 h-8 text-primary" />
            <h1 className="luxury-heading-1">بيانات المديرة</h1>
          </div>
          <p className="luxury-text-body text-muted-foreground">
            إدارة البيانات الشخصية والمهنية للمديرة
          </p>
        </div>

        {/* View Mode */}
        {!isEditing && (
          <>
            <Button onClick={() => setIsEditing(true)} className="gap-2">
              تعديل البيانات
            </Button>

            {data ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* الاسم */}
                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <User className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground mb-1">الاسم</p>
                      <p className="font-semibold text-lg">{data.fullName}</p>
                    </div>
                  </div>
                </Card>

                {/* المؤهل */}
                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-amber-100 rounded-lg">
                      <GraduationCap className="w-6 h-6 text-amber-700" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground mb-1">المؤهل</p>
                      <p className="font-semibold text-lg">
                        {data.qualification || "غير محدد"}
                      </p>
                    </div>
                  </div>
                </Card>

                {/* الخبرة */}
                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <Briefcase className="w-6 h-6 text-blue-700" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground mb-1">
                        سنوات الخبرة
                      </p>
                      <p className="font-semibold text-lg">
                        {data.yearsOfExperience || "غير محدد"} سنة
                      </p>
                    </div>
                  </div>
                </Card>

                {/* المسمى الوظيفي */}
                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-purple-100 rounded-lg">
                      <Briefcase className="w-6 h-6 text-purple-700" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground mb-1">
                        المسمى الوظيفي
                      </p>
                      <p className="font-semibold text-lg">
                        {data.jobTitle || "غير محدد"}
                      </p>
                    </div>
                  </div>
                </Card>

                {/* المدرسة */}
                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-green-100 rounded-lg">
                      <Building2 className="w-6 h-6 text-green-700" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground mb-1">المدرسة</p>
                      <p className="font-semibold text-lg">
                        {data.schoolName || "غير محدد"}
                      </p>
                    </div>
                  </div>
                </Card>

                {/* إدارة التعليم */}
                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-red-100 rounded-lg">
                      <MapPin className="w-6 h-6 text-red-700" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground mb-1">
                        إدارة التعليم
                      </p>
                      <p className="font-semibold text-lg">
                        {data.educationDepartment || "غير محدد"}
                      </p>
                    </div>
                  </div>
                </Card>

                {/* البريد الإلكتروني */}
                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-indigo-100 rounded-lg">
                      <User className="w-6 h-6 text-indigo-700" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground mb-1">
                        البريد الإلكتروني
                      </p>
                      <p className="font-semibold text-lg">
                        {data.contactEmail || "غير محدد"}
                      </p>
                    </div>
                  </div>
                </Card>

                {/* رقم الهاتف */}
                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-orange-100 rounded-lg">
                      <User className="w-6 h-6 text-orange-700" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground mb-1">
                        رقم الهاتف
                      </p>
                      <p className="font-semibold text-lg">
                        {data.contactPhone || "غير محدد"}
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            ) : (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground text-lg">
                  لم يتم إدخال بيانات المديرة بعد
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  اضغط على زر "تعديل البيانات" للبدء
                </p>
              </Card>
            )}
          </>
        )}

        {/* Edit Mode */}
        {isEditing && (
          <Card className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* الاسم */}
                <div className="space-y-2">
                  <Label htmlFor="fullName">الاسم *</Label>
                  <Input
                    id="fullName"
                    placeholder="أدخل الاسم الكامل"
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    required
                  />
                </div>

                {/* المؤهل */}
                <div className="space-y-2">
                  <Label htmlFor="qualification">المؤهل</Label>
                  <Input
                    id="qualification"
                    placeholder="مثال: بكالوريوس تربية"
                    value={formData.qualification}
                    onChange={(e) =>
                      setFormData({ ...formData, qualification: e.target.value })
                    }
                  />
                </div>

                {/* الخبرة */}
                <div className="space-y-2">
                  <Label htmlFor="yearsOfExperience">سنوات الخبرة</Label>
                  <Input
                    id="yearsOfExperience"
                    type="number"
                    placeholder="أدخل عدد السنوات"
                    value={formData.yearsOfExperience}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        yearsOfExperience: e.target.value,
                      })
                    }
                  />
                </div>

                {/* المسمى الوظيفي */}
                <div className="space-y-2">
                  <Label htmlFor="jobTitle">المسمى الوظيفي</Label>
                  <Input
                    id="jobTitle"
                    placeholder="مثال: مديرة مدرسة"
                    value={formData.jobTitle}
                    onChange={(e) =>
                      setFormData({ ...formData, jobTitle: e.target.value })
                    }
                  />
                </div>

                {/* المدرسة */}
                <div className="space-y-2">
                  <Label htmlFor="schoolName">المدرسة</Label>
                  <Input
                    id="schoolName"
                    placeholder="أدخل اسم المدرسة"
                    value={formData.schoolName}
                    onChange={(e) =>
                      setFormData({ ...formData, schoolName: e.target.value })
                    }
                  />
                </div>

                {/* إدارة التعليم */}
                <div className="space-y-2">
                  <Label htmlFor="educationDepartment">إدارة التعليم</Label>
                  <Input
                    id="educationDepartment"
                    placeholder="أدخل إدارة التعليم"
                    value={formData.educationDepartment}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        educationDepartment: e.target.value,
                      })
                    }
                  />
                </div>

                {/* البريد الإلكتروني */}
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">البريد الإلكتروني</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    placeholder="example@email.com"
                    value={formData.contactEmail}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contactEmail: e.target.value,
                      })
                    }
                  />
                </div>

                {/* رقم الهاتف */}
                <div className="space-y-2">
                  <Label htmlFor="contactPhone">رقم الهاتف</Label>
                  <Input
                    id="contactPhone"
                    placeholder="+966 50 123 4567"
                    value={formData.contactPhone}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contactPhone: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 justify-end pt-4 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                  disabled={updateMutation.isPending}
                >
                  إلغاء
                </Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "جاري الحفظ..." : "حفظ البيانات"}
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </ExcellenceDashboardLayout>
  );
}
