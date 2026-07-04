import { useState } from "react";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { ChevronLeft, GraduationCap, CheckCircle2, Copy } from "lucide-react";
import { z } from "zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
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
import { insertCourseApplicationSchema, type CourseApplication } from "@shared/schema";
import { useLanguage } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";
import { useCustomer } from "@/components/customer-provider";

const applicationFormSchema = insertCourseApplicationSchema.extend({
  applicantName: z.string().min(1, "Required"),
  applicantEmail: z.string().email(),
  careerGoals: z.string().min(10, "Tell us a little more about your goals"),
});
type ApplicationFormValues = z.infer<typeof applicationFormSchema>;

export default function AcademyApply() {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const { customer } = useCustomer();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState<CourseApplication | null>(null);

  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationFormSchema),
    defaultValues: {
      applicantName: customer?.name ?? "",
      applicantEmail: customer?.email ?? "",
      phone: "",
      track: "local_residential",
      paymentPlan: "pay_in_full",
      careerGoals: "",
      professionalBackground: "",
      yogaCertification: "none",
    },
  });

  const submitApplication = useMutation({
    mutationFn: async (values: ApplicationFormValues) => {
      const res = await apiRequest("POST", "/api/course-applications", values);
      return res.json() as Promise<CourseApplication>;
    },
    onSuccess: (application) => {
      setSubmitted(application);
      toast({ title: t.academyApplySubmittedToast });
    },
    onError: () => {
      toast({ title: t.academyApplyErrorToast, variant: "destructive" });
    },
  });

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8 md:px-8 md:py-12">
        <Card className="p-6 border-card-border text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/15">
            <CheckCircle2 className="h-6 w-6 text-primary" />
          </div>
          <h1 className="font-serif text-lg font-semibold" data-testid="text-confirmation-heading">
            {t.academyApplyConfirmHeading}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            {t.academyApplyConfirmText}
          </p>
          <div className="mx-auto mt-5 flex max-w-xs items-center justify-between gap-2 rounded-md border border-dashed border-primary/40 bg-primary/5 px-4 py-3">
            <span className="text-xs text-muted-foreground">{t.academyReferenceLabel}</span>
            <span className="font-mono text-sm font-semibold" data-testid="text-reference-code">
              {submitted.referenceCode}
            </span>
          </div>
          <p className="mt-4 text-xs text-muted-foreground" data-testid="text-status-note">
            {t.academyApplyStatusNote}
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link href="/academy">
              <Button variant="outline" className="w-full sm:w-auto" data-testid="button-back-to-academy">
                {t.academyBackToOverview}
              </Button>
            </Link>
            <Link href="/profile">
              <Button className="w-full sm:w-auto" data-testid="button-view-in-profile">
                {t.academyViewInProfile}
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
      <Link href="/academy" className="mb-4 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground" data-testid="link-back-academy">
        <ChevronLeft className="h-3.5 w-3.5" />
        {t.academyBackToOverview}
      </Link>

      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary/15">
          <GraduationCap className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-page-title">
            {t.academyApplyTitle}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t.academyApplySubtitle}</p>
        </div>
      </div>

      <Card className="p-6 border-card-border">
        <Form {...form}>
          <form onSubmit={form.handleSubmit((values) => submitApplication.mutate(values))} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="applicantName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">{t.academyFieldName}</FormLabel>
                    <FormControl>
                      <Input data-testid="input-applicant-name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="applicantEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">{t.academyFieldEmail}</FormLabel>
                    <FormControl>
                      <Input type="email" data-testid="input-applicant-email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.academyFieldPhone}</FormLabel>
                  <FormControl>
                    <Input data-testid="input-applicant-phone" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="track"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.academyFieldTrack}</FormLabel>
                  <FormControl>
                    <RadioGroup
                      value={field.value}
                      onValueChange={field.onChange}
                      className="grid gap-3 sm:grid-cols-3"
                    >
                      <Label
                        htmlFor="track-local"
                        className="flex cursor-pointer items-start gap-2.5 rounded-md border border-card-border p-3 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
                      >
                        <RadioGroupItem value="local_residential" id="track-local" data-testid="radio-track-local" className="mt-0.5" />
                        <span className="text-xs leading-relaxed">{t.academyTrackLocalTitle}</span>
                      </Label>
                      <Label
                        htmlFor="track-vietnam"
                        className="flex cursor-pointer items-start gap-2.5 rounded-md border border-card-border p-3 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
                      >
                        <RadioGroupItem value="vietnam_asia" id="track-vietnam" data-testid="radio-track-vietnam" className="mt-0.5" />
                        <span className="text-xs leading-relaxed">{t.academyTrackVietnamTitle}</span>
                      </Label>
                      <Label
                        htmlFor="track-global"
                        className="flex cursor-pointer items-start gap-2.5 rounded-md border border-card-border p-3 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
                      >
                        <RadioGroupItem value="global_flyin" id="track-global" data-testid="radio-track-global" className="mt-0.5" />
                        <span className="text-xs leading-relaxed">{t.academyTrackGlobalTitle}</span>
                      </Label>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="paymentPlan"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.academyFieldPaymentPlan}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-payment-plan">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="pay_in_full">{t.academyTuitionFullTitle} — {t.academyTuitionFullPrice}</SelectItem>
                      <SelectItem value="monthly">{t.academyTuitionMonthlyTitle} — {t.academyTuitionMonthlyPrice}</SelectItem>
                      <SelectItem value="stage_by_stage">{t.academyTuitionStageTitle} — {t.academyTuitionStagePrice}</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="yogaCertification"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.academyFieldYogaCert}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-yoga-cert">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">{t.academyYogaCertNone}</SelectItem>
                      <SelectItem value="rys_200">{t.academyYogaCertRys200}</SelectItem>
                      <SelectItem value="rys_500">{t.academyYogaCertRys500}</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-[11px] text-muted-foreground">{t.academyYogaCertNote}</p>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="careerGoals"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.academyFieldCareerGoals}</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t.academyFieldCareerGoalsPlaceholder}
                      className="min-h-24 resize-none"
                      data-testid="input-career-goals"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="professionalBackground"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.academyFieldBackground}</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t.academyFieldBackgroundPlaceholder}
                      className="min-h-20 resize-none"
                      data-testid="input-professional-background"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={submitApplication.isPending}
              data-testid="button-submit-application"
            >
              {submitApplication.isPending ? t.academyApplySubmittingButton : t.academyApplySubmitButton}
            </Button>
            <p className="text-[11px] text-muted-foreground text-center leading-relaxed">
              {t.academyApplyDisclaimer}
            </p>
          </form>
        </Form>
      </Card>
    </div>
  );
}
