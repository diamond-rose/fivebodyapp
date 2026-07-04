import { useState } from "react";
import { Link } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { dailyRitual, auditDimensions, pillars } from "@/data/content";
import { useLanguage } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";
import type { MicroAudit } from "@shared/schema";

export default function DailyRitual() {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const [scores, setScores] = useState<Record<string, number>>(
    Object.fromEntries(auditDimensions.map((d) => [d.key, 3]))
  );
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: audits, isLoading } = useQuery<MicroAudit[]>({
    queryKey: ["/api/micro-audits"],
  });

  const submitAudit = useMutation({
    mutationFn: async () =>
      apiRequest("POST", "/api/micro-audits", {
        ...scores,
        note: "",
        createdAt: new Date().toISOString(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/micro-audits"] });
      toast({ title: t.toastAuditSavedTitle, description: t.toastAuditSavedDesc });
    },
  });

  const lastAudit = audits?.[0];

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-8 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary/15">
          <Sparkles className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-page-title">
            {t.ritualTitle}
          </h1>
          <p className="text-sm text-muted-foreground">{t.ritualSubtitle}</p>
        </div>
      </div>

      {/* Ritual timeline */}
      <div className="mb-10 space-y-3">
        {dailyRitual.map((step, i) => {
          const pillar = pillars.find((p) => p.id === step.pillarId);
          return (
            <Card key={i} className="p-4 border-card-border" data-testid={`card-ritual-step-${i}`}>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-mono text-muted-foreground">
                  {language === "en" ? step.minuteRange : step.minuteRangeVi}
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">{language === "en" ? step.title : step.titleVi}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {language === "en" ? step.description : step.descriptionVi}
                  </p>
                  {pillar && (
                    <Link
                      href={`/pillar/${pillar.id}`}
                      className="mt-1.5 inline-block text-xs text-primary hover:underline"
                      data-testid={`link-ritual-pillar-${i}`}
                    >
                      {language === "en" ? pillar.name : pillar.vietnameseName} →
                    </Link>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Micro-Audit */}
      <section>
        <h2 className="mb-1 text-sm font-semibold">{t.microAuditHeading}</h2>
        <p className="mb-5 text-xs text-muted-foreground">{t.microAuditSubtext}</p>

        <div className="space-y-5">
          {auditDimensions.map((dim) => (
            <div key={dim.key} data-testid={`slider-audit-${dim.key}`}>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-medium">{language === "en" ? dim.label : dim.labelVi}</label>
                <span className="text-sm font-mono text-primary">{scores[dim.key]}</span>
              </div>
              <p className="mb-2 text-xs text-muted-foreground">
                {language === "en" ? dim.prompt : dim.promptVi}
              </p>
              <Slider
                min={1}
                max={5}
                step={1}
                value={[scores[dim.key]]}
                onValueChange={([v]) => setScores((s) => ({ ...s, [dim.key]: v }))}
              />
            </div>
          ))}
        </div>

        <Button
          className="mt-6"
          onClick={() => submitAudit.mutate()}
          disabled={submitAudit.isPending}
          data-testid="button-submit-audit"
        >
          <CheckCircle2 className="mr-1.5 h-4 w-4" />
          {t.saveAuditButton}
        </Button>

        {/* History */}
        <div className="mt-8">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {t.recentAuditsHeading}
          </h3>
          {isLoading && (
            <div className="space-y-2">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          )}
          {!isLoading && (!audits || audits.length === 0) && (
            <p className="text-xs text-muted-foreground">{t.noAuditsYet}</p>
          )}
          {!isLoading && audits && audits.length > 0 && (
            <div className="space-y-2">
              {audits.slice(0, 5).map((audit) => (
                <Card key={audit.id} className="p-3 border-card-border" data-testid={`card-audit-history-${audit.id}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {new Date(audit.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <div className="flex gap-2 text-xs font-mono">
                      <span title="Physical">P{audit.physicalScore}</span>
                      <span title="Energy">E{audit.energyScore}</span>
                      <span title="Emotional">Em{audit.emotionalScore}</span>
                      <span title="Mental">M{audit.mentalScore}</span>
                      <span title="Spiritual">S{audit.spiritualScore}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
