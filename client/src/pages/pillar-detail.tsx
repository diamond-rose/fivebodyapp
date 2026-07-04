import { useParams, Link } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, Link2, Sparkles, Compass, Waves, ChevronLeft, Wind, Activity } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  pillars,
  fiveBodies,
  structuralBlocks,
  postures,
  breathProtocols,
  auditDimensions,
  founder,
  type PillarId,
} from "@/data/content";
import { useLanguage, type Language } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";

const pillarIcons: Record<string, typeof Eye> = { Eye, Link2, Sparkles, Compass, Waves };

function useLogPractice(t: ReturnType<typeof useTranslation>) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (payload: {
      pillarId: string;
      practiceId: string;
      practiceName: string;
      durationMinutes: number;
    }) =>
      apiRequest("POST", "/api/practice-sessions", {
        ...payload,
        completedAt: new Date().toISOString(),
      }),
    onSuccess: (_res, vars) => {
      queryClient.invalidateQueries({ queryKey: ["/api/practice-sessions"] });
      toast({ title: t.toastPracticeLoggedTitle, description: t.toastPracticeLoggedDesc(vars.practiceName) });
    },
  });
}

export default function PillarDetail() {
  const { id } = useParams<{ id: string }>();
  const { language } = useLanguage();
  const t = useTranslation(language);
  const pillar = pillars.find((p) => p.id === id);
  const logPractice = useLogPractice(t);

  if (!pillar) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 text-center">
        <p className="text-sm text-muted-foreground">{t.pillarNotFound}</p>
        <Button asChild variant="outline" size="sm" className="mt-4">
          <Link href="/">{t.backHome}</Link>
        </Button>
      </div>
    );
  }

  const Icon = pillarIcons[pillar.icon] ?? Eye;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8 md:py-12">
      <Link href="/" className="mb-5 inline-flex items-center gap-1 text-xs text-muted-foreground hover-elevate rounded-md px-1.5 py-1" data-testid="link-back-home">
        <ChevronLeft className="h-3.5 w-3.5" />
        {t.allPillarsLink}
      </Link>

      <div className="mb-8 flex items-start gap-3">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md"
          style={{ backgroundColor: `hsl(var(--${pillar.colorVar}) / 0.15)` }}
        >
          <Icon className="h-5 w-5" style={{ color: `hsl(var(--${pillar.colorVar}))` }} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-muted-foreground">{t.pillarLabel(pillar.order)}</span>
          </div>
          <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-pillar-title">
            {language === "en" ? pillar.name : pillar.vietnameseName}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === "en" ? pillar.vietnameseName : pillar.name}
          </p>
        </div>
      </div>

      <p className="mb-8 text-sm leading-relaxed text-muted-foreground" data-testid="text-pillar-description">
        {language === "en" ? pillar.description : pillar.descriptionVi}
      </p>

      {pillar.id === "awareness" && <AwarenessContent language={language} t={t} />}
      {pillar.id === "connection" && <ConnectionContent language={language} t={t} />}
      {pillar.id === "insight" && <InsightContent language={language} t={t} />}
      {pillar.id === "purpose" && (
        <PurposeContent language={language} t={t} onLog={logPractice.mutate} isPending={logPractice.isPending} />
      )}
      {pillar.id === "neuroelasticity" && (
        <NeuroelasticityContent
          language={language}
          t={t}
          onLog={logPractice.mutate}
          isPending={logPractice.isPending}
        />
      )}
    </div>
  );
}

type ContentProps = { language: Language; t: ReturnType<typeof useTranslation> };

function AwarenessContent({ language, t }: ContentProps) {
  return (
    <section>
      <h2 className="mb-4 text-sm font-semibold">{t.fiveBodiesHeading}</h2>
      <div className="space-y-3">
        {fiveBodies.map((body) => (
          <Card key={body.key} className="p-4 border-card-border" data-testid={`card-body-${body.key}`}>
            <div className="flex items-baseline gap-2">
              <h3 className="text-sm font-semibold">{language === "en" ? body.name : body.vietnameseName}</h3>
              <span className="font-serif text-xs italic text-muted-foreground">{body.sanskritName}</span>
              <span className="text-xs text-muted-foreground">
                · {language === "en" ? body.vietnameseName : body.name}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {language === "en" ? body.description : body.descriptionVi}
            </p>
          </Card>
        ))}
      </div>
      <Card className="mt-6 p-4 border-card-border bg-accent/30">
        <p className="text-xs leading-relaxed text-accent-foreground">{t.awarenessCtaText}</p>
        <Button asChild size="sm" variant="outline" className="mt-3">
          <Link href="/ritual">{t.goToRitualButton}</Link>
        </Button>
      </Card>
    </section>
  );
}

function ConnectionContent({ language, t }: ContentProps) {
  return (
    <section>
      <h2 className="mb-4 text-sm font-semibold">{t.structuralBlocksHeading}</h2>
      <div className="grid gap-3 sm:grid-cols-3 mb-8">
        {structuralBlocks.map((block) => (
          <Card key={block.key} className="p-4 border-card-border" data-testid={`card-block-${block.key}`}>
            <h3 className="text-sm font-semibold">{language === "en" ? block.name : block.vietnameseName}</h3>
            <p className="text-xs text-muted-foreground">
              {language === "en" ? block.vietnameseName : block.name}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {language === "en" ? block.description : block.descriptionVi}
            </p>
          </Card>
        ))}
      </div>
      <h2 className="mb-4 text-sm font-semibold">{t.spinalWaveHeading}</h2>
      <p className="text-xs leading-relaxed text-muted-foreground">{t.spinalWaveText}</p>
      <Button asChild size="sm" variant="outline" className="mt-4">
        <Link href="/pillar/neuroelasticity">{t.exploreProsturesButton}</Link>
      </Button>
    </section>
  );
}

function InsightContent({ language, t }: ContentProps) {
  return (
    <section>
      <h2 className="mb-4 text-sm font-semibold">{t.microAuditDailyHeading}</h2>
      <p className="mb-5 text-xs leading-relaxed text-muted-foreground">{t.microAuditDailyIntro}</p>
      <div className="space-y-2.5">
        {auditDimensions.map((dim) => (
          <Card key={dim.key} className="p-3.5 border-card-border" data-testid={`card-audit-${dim.key}`}>
            <h3 className="text-sm font-medium">{language === "en" ? dim.label : dim.labelVi}</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {language === "en" ? dim.prompt : dim.promptVi}
            </p>
          </Card>
        ))}
      </div>
      <Button asChild size="sm" className="mt-5">
        <Link href="/ritual">{t.takeMicroAuditButton}</Link>
      </Button>
    </section>
  );
}

function PurposeContent({
  language,
  t,
  onLog,
  isPending,
}: ContentProps & {
  onLog: (v: { pillarId: string; practiceId: string; practiceName: string; durationMinutes: number }) => void;
  isPending: boolean;
}) {
  const crownPostures = postures.filter((p) => p.order >= 6);
  return (
    <section>
      <h2 className="mb-4 text-sm font-semibold">{t.spiritualBodyHeading}</h2>
      <p className="mb-5 text-xs leading-relaxed italic text-muted-foreground">
        "{language === "en" ? founder.quote : founder.quoteVi}" — {founder.name}
      </p>
      <h3 className="mb-3 text-sm font-semibold">{t.posturesPurposeHeading}</h3>
      <div className="space-y-2.5">
        {crownPostures.map((posture) => (
          <Card key={posture.key} className="p-4 border-card-border" data-testid={`card-posture-${posture.key}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-mono text-muted-foreground">{t.postureOrderLabel(posture.order)}</span>
                  <h4 className="text-sm font-semibold">{language === "en" ? posture.name : posture.vietnameseName}</h4>
                </div>
                <p className="text-xs text-muted-foreground">
                  {language === "en" ? posture.vietnameseName : posture.name}
                </p>
              </div>
              <Badge variant="secondary" className="shrink-0 text-xs">
                {posture.durationMinutes} {t.minutesSuffix}
              </Badge>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {language === "en" ? posture.description : posture.descriptionVi}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {language === "en" ? posture.chakra : posture.chakraVi}
            </p>
            <Button
              size="sm"
              variant="outline"
              className="mt-3"
              disabled={isPending}
              data-testid={`button-log-${posture.key}`}
              onClick={() =>
                onLog({
                  pillarId: "purpose",
                  practiceId: posture.key,
                  practiceName: posture.name,
                  durationMinutes: posture.durationMinutes,
                })
              }
            >
              <Activity className="mr-1.5 h-3.5 w-3.5" />
              {t.markCompleteButton}
            </Button>
          </Card>
        ))}
      </div>
    </section>
  );
}

function NeuroelasticityContent({
  language,
  t,
  onLog,
  isPending,
}: ContentProps & {
  onLog: (v: { pillarId: string; practiceId: string; practiceName: string; durationMinutes: number }) => void;
  isPending: boolean;
}) {
  return (
    <section>
      <h2 className="mb-1 text-sm font-semibold">{t.ninePosturesHeading}</h2>
      <p className="mb-5 text-xs leading-relaxed text-muted-foreground">{t.ninePosturesIntro}</p>
      <div className="space-y-2.5 mb-8">
        {postures.map((posture) => (
          <Card key={posture.key} className="p-4 border-card-border" data-testid={`card-posture-${posture.key}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-mono text-muted-foreground">{t.postureOrderLabel(posture.order)}</span>
                  <h4 className="text-sm font-semibold">{language === "en" ? posture.name : posture.vietnameseName}</h4>
                </div>
                <p className="text-xs text-muted-foreground">
                  {language === "en" ? posture.vietnameseName : posture.name} ·{" "}
                  {language === "en" ? posture.focusArea : posture.focusAreaVi}
                </p>
              </div>
              <Badge variant="secondary" className="shrink-0 text-xs">
                {posture.durationMinutes} {t.minutesSuffix}
              </Badge>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {language === "en" ? posture.description : posture.descriptionVi}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {language === "en" ? posture.chakra : posture.chakraVi} ·{" "}
              {language === "en" ? posture.meridian : posture.meridianVi}
            </p>
            <Button
              size="sm"
              variant="outline"
              className="mt-3"
              disabled={isPending}
              data-testid={`button-log-${posture.key}`}
              onClick={() =>
                onLog({
                  pillarId: "neuroelasticity",
                  practiceId: posture.key,
                  practiceName: posture.name,
                  durationMinutes: posture.durationMinutes,
                })
              }
            >
              <Activity className="mr-1.5 h-3.5 w-3.5" />
              {t.markCompleteButton}
            </Button>
          </Card>
        ))}
      </div>

      <h2 className="mb-1 text-sm font-semibold">{t.breathProtocolsHeading}</h2>
      <p className="mb-5 text-xs leading-relaxed text-muted-foreground">{t.breathProtocolsIntro}</p>
      <div className="space-y-2.5">
        {breathProtocols.map((protocol) => (
          <Card key={protocol.key} className="p-4 border-card-border" data-testid={`card-breath-${protocol.key}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold">{language === "en" ? protocol.name : protocol.vietnameseName}</h4>
                <p className="text-xs text-muted-foreground">
                  {language === "en" ? protocol.vietnameseName : protocol.name}
                </p>
              </div>
              <Badge variant="secondary" className="shrink-0 text-xs">
                {protocol.durationMinutes} {t.minutesSuffix}
              </Badge>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {language === "en" ? protocol.purpose : protocol.purposeVi}
            </p>
            <ol className="mt-2 space-y-1 pl-4 list-decimal">
              {(language === "en" ? protocol.steps : protocol.stepsVi).map((step, i) => (
                <li key={i} className="text-xs leading-relaxed text-muted-foreground">
                  {step}
                </li>
              ))}
            </ol>
            <Button
              size="sm"
              variant="outline"
              className="mt-3"
              disabled={isPending}
              data-testid={`button-log-${protocol.key}`}
              onClick={() =>
                onLog({
                  pillarId: "neuroelasticity",
                  practiceId: protocol.key,
                  practiceName: protocol.name,
                  durationMinutes: protocol.durationMinutes,
                })
              }
            >
              <Wind className="mr-1.5 h-3.5 w-3.5" />
              {t.markCompleteButton}
            </Button>
          </Card>
        ))}
      </div>
    </section>
  );
}
