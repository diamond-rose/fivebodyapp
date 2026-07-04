import { useState } from "react";
import { ShieldCheck, LogOut } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAdmin } from "@/components/admin-provider";
import type { useTranslation } from "@/lib/i18n";

interface AdminLoginCardProps {
  t: ReturnType<typeof useTranslation>;
}

// There is no dedicated verify endpoint. On submit, we make a lightweight
// test call to an admin-only endpoint with the entered token; only on success
// do we commit the token to AdminProvider. A 401 surfaces as an error toast.
export function AdminLoginCard({ t }: AdminLoginCardProps) {
  const { adminToken, setAdminToken, isAdmin } = useAdmin();
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [isChecking, setIsChecking] = useState(false);

  if (isAdmin) {
    return (
      <Card className="p-4 border-card-border" data-testid="card-admin-signed-in">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <p className="text-sm font-medium" data-testid="text-admin-signed-in">
              {t.adminSignedInAs}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setAdminToken(null);
              setPassword("");
            }}
            data-testid="button-admin-sign-out"
          >
            <LogOut className="mr-1.5 h-3.5 w-3.5" />
            {t.adminSignOutButton}
          </Button>
        </div>
      </Card>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || isChecking) return;
    setIsChecking(true);
    try {
      await apiRequest("GET", "/api/admin/clients", undefined, {
        "x-admin-token": password,
      });
      setAdminToken(password);
    } catch {
      toast({ title: t.adminLoginErrorToast, variant: "destructive" });
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <Card className="p-6 border-card-border" data-testid="card-admin-login">
      <h3 className="text-sm font-semibold" data-testid="text-admin-login-title">
        {t.adminLoginTitle}
      </h3>
      <p className="mt-1 text-xs text-muted-foreground">{t.adminLoginSubtitle}</p>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="text-xs font-medium text-muted-foreground" htmlFor="admin-password-input">
            {t.adminPasswordLabel}
          </label>
          <Input
            id="admin-password-input"
            type="password"
            className="mt-1.5"
            placeholder={t.adminPasswordPlaceholder}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            data-testid="input-admin-password"
          />
        </div>
        <Button type="submit" disabled={!password || isChecking} data-testid="button-admin-login">
          {isChecking ? t.adminLoggingInButton : t.adminLoginButton}
        </Button>
      </form>
    </Card>
  );
}
