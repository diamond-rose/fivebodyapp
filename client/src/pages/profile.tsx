import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UserRound, Mail, LogOut, CalendarCheck, PenLine, ClipboardList, Headphones, GraduationCap } from "lucide-react";
import { z } from "zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { pillars } from "@/data/content";
import { updateCustomerSchema, type Customer, type Booking, type CourseApplication } from "@shared/schema";
import { useLanguage } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";
import { useCustomer } from "@/components/customer-provider";

interface ActivitySummary {
  journalCount: number;
  sessionsCount: number;
  auditsCount: number;
  bookings: Booking[];
  courseApplications: CourseApplication[];
}

const emailSchema = z.object({ email: z.string().email() });
type EmailValues = z.infer<typeof emailSchema>;

const profileFormSchema = updateCustomerSchema;
type ProfileFormValues = z.infer<typeof profileFormSchema>;

function LoginPanel({ t }: { t: ReturnType<typeof useTranslation> }) {
  const { setSession } = useCustomer();
  const { toast } = useToast();
  const [devToken, setDevToken] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string>("");

  const form = useForm<EmailValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  const requestLink = useMutation({
    mutationFn: async (values: EmailValues) => {
      const res = await apiRequest("POST", "/api/auth/request-link", { email: values.email });
      return res.json() as Promise<{ token: string; expiresAt: string }>;
    },
    onSuccess: (data, variables) => {
      setDevToken(data.token);
      setPendingEmail(variables.email);
    },
  });

  const verify = useMutation({
    mutationFn: async (token: string) => {
      const res = await apiRequest("POST", "/api/auth/verify", { token });
      return res.json() as Promise<{ customer: Customer; sessionToken: string }>;
    },
    onSuccess: (data) => {
      setSession(data.customer, data.sessionToken);
      setDevToken(null);
    },
    onError: () => {
      toast({ title: t.invalidEmailError, variant: "destructive" });
    },
  });

  return (
    <Card className="mx-auto max-w-md p-6 border-card-border">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary/15">
          <Mail className="h-4.5 w-4.5 text-primary" />
        </div>
        <div>
          <h2 className="text-sm font-semibold">{t.profileTitle}</h2>
          <p className="text-xs text-muted-foreground">{t.profileSubtitle}</p>
        </div>
      </div>

      {!devToken && (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => requestLink.mutate(values))}
            className="space-y-3"
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.emailLabel}</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder={t.emailPlaceholder}
                      data-testid="input-login-email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="w-full"
              disabled={requestLink.isPending}
              data-testid="button-send-link"
            >
              {requestLink.isPending ? t.sendingLinkButton : t.sendLinkButton}
            </Button>
          </form>
        </Form>
      )}

      {devToken && (
        <div className="space-y-3 rounded-md border border-dashed border-primary/40 bg-primary/5 p-4">
          <p className="text-xs leading-relaxed text-muted-foreground" data-testid="text-dev-link-notice">
            {t.devLinkNotice}
          </p>
          <Button
            className="w-full"
            onClick={() => verify.mutate(devToken)}
            disabled={verify.isPending}
            data-testid="button-continue-login"
          >
            {verify.isPending ? t.verifyingLink : t.devLinkButton.replace("{email}", pendingEmail)}
          </Button>
          <p className="text-[11px] text-muted-foreground">{t.linkExpiresNote}</p>
        </div>
      )}
    </Card>
  );
}

function ProfilePanel({ t }: { t: ReturnType<typeof useTranslation> }) {
  const { customer, sessionToken, setCustomer } = useCustomer();
  const { language } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: activity, isLoading: activityLoading } = useQuery<ActivitySummary>({
    queryKey: ["/api/customers", customer?.email, "activity"],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/customers/${customer!.email}/activity`, undefined, {
        "x-session-token": sessionToken ?? "",
      });
      return res.json();
    },
    enabled: !!customer && !!sessionToken,
  });

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: customer?.name ?? "",
      bio: customer?.bio ?? "",
      homeCity: customer?.homeCity ?? "",
      focusPillar: customer?.focusPillar ?? "",
    },
  });

  const updateProfile = useMutation({
    mutationFn: async (values: ProfileFormValues) => {
      const res = await apiRequest("PATCH", `/api/customers/${customer!.id}`, values, {
        "x-session-token": sessionToken ?? "",
      });
      return res.json() as Promise<Customer>;
    },
    onSuccess: (updated) => {
      setCustomer(updated);
      queryClient.invalidateQueries({ queryKey: ["/api/customers", customer?.email, "activity"] });
      toast({ title: t.profileSavedToast });
    },
  });

  if (!customer) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card className="p-6 border-card-border">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15">
              <UserRound className="h-4.5 w-4.5 text-primary" />
            </div>
            <div>
              <h2 className="text-sm font-semibold" data-testid="text-welcome-back">
                {t.welcomeBack}{customer.name ? `, ${customer.name}` : ""}
              </h2>
              <p className="text-xs text-muted-foreground" data-testid="text-customer-email">
                {customer.email}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCustomer(null)}
            data-testid="button-sign-out"
          >
            <LogOut className="mr-1.5 h-3.5 w-3.5" />
            {t.signOutButton}
          </Button>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => updateProfile.mutate(values))}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">{t.profileNameLabel}</FormLabel>
                    <FormControl>
                      <Input placeholder={t.profileNamePlaceholder} data-testid="input-profile-name" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="homeCity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">{t.profileCityLabel}</FormLabel>
                    <FormControl>
                      <Input placeholder={t.profileCityPlaceholder} data-testid="input-profile-city" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="focusPillar"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.profileFocusPillarLabel}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-profile-pillar">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {pillars.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {language === "en" ? p.name : p.vietnameseName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.profileBioLabel}</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t.profileBioPlaceholder}
                      className="min-h-20 resize-none"
                      data-testid="input-profile-bio"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <Button type="submit" disabled={updateProfile.isPending} data-testid="button-save-profile">
              {t.profileSaveButton}
            </Button>
          </form>
        </Form>
      </Card>

      <Card className="p-6 border-card-border">
        <h3 className="mb-4 text-sm font-semibold" data-testid="text-activity-heading">
          {t.activityHeading}
        </h3>
        {activityLoading && (
          <div className="grid grid-cols-3 gap-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}
        {activity && (
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-md border border-card-border p-3 text-center">
              <PenLine className="mx-auto mb-1.5 h-4 w-4 text-primary" />
              <p className="text-lg font-semibold" data-testid="text-journal-count">{activity.journalCount}</p>
              <p className="text-[11px] text-muted-foreground">{t.activityJournalCount}</p>
            </div>
            <div className="rounded-md border border-card-border p-3 text-center">
              <Headphones className="mx-auto mb-1.5 h-4 w-4 text-primary" />
              <p className="text-lg font-semibold" data-testid="text-sessions-count">{activity.sessionsCount}</p>
              <p className="text-[11px] text-muted-foreground">{t.activitySessionsCount}</p>
            </div>
            <div className="rounded-md border border-card-border p-3 text-center">
              <ClipboardList className="mx-auto mb-1.5 h-4 w-4 text-primary" />
              <p className="text-lg font-semibold" data-testid="text-audits-count">{activity.auditsCount}</p>
              <p className="text-[11px] text-muted-foreground">{t.activityAuditsCount}</p>
            </div>
          </div>
        )}
      </Card>

      <Card className="p-6 border-card-border">
        <h3 className="mb-4 text-sm font-semibold" data-testid="text-bookings-heading">
          {t.activityBookingsHeading}
        </h3>
        {activity && activity.bookings.length === 0 && (
          <p className="text-xs text-muted-foreground" data-testid="text-no-bookings">{t.noBookingsYet}</p>
        )}
        {activity && activity.bookings.length > 0 && (
          <div className="space-y-2">
            {activity.bookings.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between gap-3 rounded-md border border-card-border p-3"
                data-testid={`card-booking-${b.id}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CalendarCheck className="h-4 w-4 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{b.orderRef}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {b.seats} × {(b.totalCents / 100).toFixed(2)} {b.currency}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-[11px] font-medium text-primary">{b.paymentStatus}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-6 border-card-border">
        <h3 className="mb-4 text-sm font-semibold" data-testid="text-applications-heading">
          {t.activityApplicationsHeading}
        </h3>
        {activity && activity.courseApplications.length === 0 && (
          <p className="text-xs text-muted-foreground" data-testid="text-no-applications">{t.noApplicationsYet}</p>
        )}
        {activity && activity.courseApplications.length > 0 && (
          <div className="space-y-2">
            {activity.courseApplications.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between gap-3 rounded-md border border-card-border p-3"
                data-testid={`card-application-${a.id}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <GraduationCap className="h-4 w-4 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{a.referenceCode}</p>
                    <p className="text-[11px] text-muted-foreground">{t.academyTitle}</p>
                  </div>
                </div>
                <span className="shrink-0 text-[11px] font-medium text-primary" data-testid={`text-application-status-${a.id}`}>
                  {t.applicationStatusLabels[a.status] ?? a.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

export default function Profile() {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const { customer } = useCustomer();

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-8 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary/15">
          <UserRound className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-page-title">
            {t.profileTitle}
          </h1>
          <p className="text-sm text-muted-foreground">{t.profileSubtitle}</p>
        </div>
      </div>

      {!customer && <LoginPanel t={t} />}
      {customer && <ProfilePanel t={t} />}
    </div>
  );
}
