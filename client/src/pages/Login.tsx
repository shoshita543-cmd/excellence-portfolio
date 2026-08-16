import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, Eye, EyeOff, Loader2, LockKeyhole, User } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const [, navigate] = useLocation();
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: async (signedInUser) => {
      utils.auth.me.setData(undefined, signedInUser);
      await utils.auth.me.invalidate();
      navigate("/dashboard", { replace: true });
    },
    onError: (error) => toast.error(error.message),
  });

  useEffect(() => {
    if (!loading && user) navigate("/dashboard", { replace: true });
  }, [loading, navigate, user]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    loginMutation.mutate({ username: username.trim().toLowerCase(), password });
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 px-4 py-10" dir="rtl">
      <div className="mx-auto flex min-h-[80vh] max-w-md items-center">
        <Card className="w-full border-primary/10 shadow-xl">
          <CardHeader className="space-y-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
              <LockKeyhole className="h-8 w-8" />
            </div>
            <div>
              <CardTitle className="text-2xl text-primary">تسجيل الدخول</CardTitle>
              <p className="mt-2 text-sm text-muted-foreground">
                أدخلي اسم المستخدم وكلمة المرور الخاصة بحساب المدير
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="username">اسم المستخدم</Label>
                <div className="relative">
                  <User className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    className="pr-10"
                    placeholder="admin"
                    minLength={3}
                    maxLength={64}
                    pattern="[A-Za-z0-9._-]+"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <div className="relative">
                  <LockKeyhole className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="px-10"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button className="w-full" size="lg" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? (
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                ) : null}
                دخول
              </Button>

              <Button type="button" variant="ghost" className="w-full" onClick={() => navigate("/")}> 
                <ArrowRight className="ml-2 h-4 w-4" />
                العودة إلى الصفحة الرئيسية
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
