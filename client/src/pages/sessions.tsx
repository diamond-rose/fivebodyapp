import { Headphones, Video, Lock, Eye, Link2, Sparkles, Compass, Waves } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { pillars, postures, breathProtocols, founder } from "@/data/content";
import { useLanguage } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";

const pillarIcons: Record<string, typeof Eye> = { Eye, Link2, Sparkles, Compass, Waves };

// Curated session catalog referencing real curriculum practices —
// audio/video not yet recorded, shown as "coming soon" placeholders.
const sessions = [
  ...postures.map((p) => ({
    key: p.key,
    title: p.name,
    titleVi: p.vietnameseName,
    subtitleEn: `Posture ${p.order} · ${p.vietnameseName}`,
    subtitleVi: `Thức ${p.order} · ${p.vietnameseName}`,
    type: "video" as const,
    durationMinutes: p.durationMinutes,
    pillarId: "neuroelasticity",
  })),
  ...breathProtocols.map((b) => ({
    key: b.key,
    title: b.name,
    titleVi: b.vietnameseName,
    subtitleEn: b.vietnameseName,
    subtitleVi: b.vietnameseName,
    type: "audio" as const,
    durationMinutes: b.durationMinutes,
    pillarId: "neuroelasticity",
  })),
];

export default function Sessions() {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const founderName = language === "en" ? founder.name : founder.name;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-8 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary/15">
          <Headphones className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-page-title">
            {t.sessionsTitle}
          </h1>
          <p className="text-sm text-muted-foreground">{t.sessionsSubtitle(founderName)}</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {sessions.map((session) => {
          const pillar = pillars.find((p) => p.id === session.pillarId);
          const Icon = pillar ? pillarIcons[pillar.icon] ?? Eye : Eye;
          return (
            <Card
              key={session.key}
              className="flex items-center gap-3 p-4 border-card-border"
              data-testid={`card-session-${session.key}`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-muted">
                {session.type === "video" ? (
                  <Video className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Headphones className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-medium truncate">
                    {language === "en" ? session.title : session.titleVi}
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground truncate">
                  {language === "en" ? session.subtitleEn : session.subtitleVi}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  {pillar && (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Icon className="h-3 w-3" />
                      {language === "en" ? pillar.name : pillar.vietnameseName}
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground">
                    · {session.durationMinutes} {t.minutesSuffix}
                  </span>
                </div>
              </div>
              <Badge variant="secondary" className="shrink-0 gap-1 text-xs" data-testid={`badge-coming-soon-${session.key}`}>
                <Lock className="h-3 w-3" />
                {t.comingSoon}
              </Badge>
            </Card>
          );
        })}
      </div>

      <Card className="mt-8 p-4 border-card-border bg-accent/30">
        <p className="text-xs leading-relaxed text-accent-foreground">{t.sessionsFooterNote}</p>
      </Card>
    </div>
  );
}
