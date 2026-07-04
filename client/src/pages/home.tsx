import { Link } from "wouter";
import { Eye, Link2, Sparkles, Compass, Waves, ArrowRight, Sun, PenLine, Headphones, ClipboardList, MessageCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { pillars, founder, methodName } from "@/data/content";
import { useLanguage } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";

const pillarIcons: Record<string, typeof Eye> = { Eye, Link2, Sparkles, Compass, Waves };

export default function Home() {
  const { language } = useLanguage();
  const t = useTranslation(language);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-8 md:py-12">
      {/* Hero */}
      <section className="mb-10 flex flex-col items-start gap-4">
        <Logo className="h-14 w-14 text-primary" />
        <div>
          <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-page-title">
            {methodName.full}©
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground max-w-lg">{t.heroSubtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <Button asChild size="sm" data-testid="button-start-ritual">
            <Link href="/ritual">
              <Sun className="mr-1.5 h-4 w-4" />
              {t.startRitualButton}
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" data-testid="button-open-assessment">
            <Link href="/assessment">
              <ClipboardList className="mr-1.5 h-4 w-4" />
              {t.takeAssessmentButton}
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" data-testid="button-open-journal">
            <Link href="/journal">
              <PenLine className="mr-1.5 h-4 w-4" />
              {t.journalButton}
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" data-testid="button-open-sessions">
            <Link href="/sessions">
              <Headphones className="mr-1.5 h-4 w-4" />
              {t.sessionsButton}
            </Link>
          </Button>
        </div>
      </section>

      {/* Founder quote */}
      <section className="mb-10 rounded-lg border border-card-border bg-accent/40 px-5 py-4">
        <blockquote className="font-serif text-base italic leading-relaxed text-accent-foreground" data-testid="text-founder-quote">
          "{language === "en" ? founder.quote : founder.quoteVi}"
        </blockquote>
        <p className="mt-2 text-xs text-muted-foreground">
          — {founder.name}, {language === "en" ? founder.credentials : founder.credentialsVi}
        </p>
      </section>

      {/* Stress Assessment CTA */}
      <section className="mb-10 rounded-lg border border-card-border bg-card p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/15">
              <ClipboardList className="h-4.5 w-4.5 text-primary" />
            </div>
            <div>
              <h2 className="text-sm font-semibold" data-testid="text-assessment-cta-heading">
                {t.assessmentCtaHeading}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground max-w-md">
                {t.assessmentCtaText}
              </p>
            </div>
          </div>
          <Button asChild size="sm" className="shrink-0" data-testid="button-assessment-cta">
            <Link href="/assessment">
              {t.assessmentCtaButton}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Retreats & Chat CTAs */}
      <section className="mb-10 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-card-border bg-card p-5">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md bg-primary/15">
            <Compass className="h-4.5 w-4.5 text-primary" />
          </div>
          <h2 className="text-sm font-semibold" data-testid="text-retreats-cta-heading">
            {t.retreatsCtaHeading}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t.retreatsCtaText}</p>
          <Button asChild size="sm" variant="outline" className="mt-3" data-testid="button-retreats-cta">
            <Link href="/retreats">
              {t.retreatsCtaButton}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="rounded-lg border border-card-border bg-card p-5">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md bg-primary/15">
            <MessageCircle className="h-4.5 w-4.5 text-primary" />
          </div>
          <h2 className="text-sm font-semibold" data-testid="text-chat-cta-heading">
            {t.chatCtaHeading}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t.chatCtaText}</p>
          <Button asChild size="sm" variant="outline" className="mt-3" data-testid="button-chat-cta">
            <Link href="/chat">
              {t.chatCtaButton}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Five Pillars */}
      <section>
        <h2 className="mb-4 text-lg font-semibold" data-testid="text-pillars-heading">
          {t.pillarsHeading}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {pillars.map((pillar) => {
            const Icon = pillarIcons[pillar.icon] ?? Eye;
            return (
              <Link key={pillar.id} href={`/pillar/${pillar.id}`} data-testid={`link-pillar-card-${pillar.id}`}>
                <Card className="group h-full p-4 hover-elevate active-elevate-2 cursor-pointer border-card-border">
                  <div className="flex items-start gap-3">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
                      style={{ backgroundColor: `hsl(var(--${pillar.colorVar}) / 0.15)` }}
                    >
                      <Icon className="h-4.5 w-4.5" style={{ color: `hsl(var(--${pillar.colorVar}))` }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-mono text-muted-foreground">
                          {String(pillar.order).padStart(2, "0")}
                        </span>
                        <h3 className="text-sm font-semibold leading-tight">
                          {language === "en" ? pillar.name : pillar.vietnameseName}
                        </h3>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {language === "en" ? pillar.vietnameseName : pillar.name}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground line-clamp-2">
                        {language === "en" ? pillar.tagline : pillar.taglineVi}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Founder bio */}
      <section className="mt-10 rounded-lg border border-card-border bg-card p-5">
        <h2 className="text-sm font-semibold" data-testid="text-founder-heading">
          {t.aboutFounderHeading}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground" data-testid="text-founder-bio">
          {language === "en" ? founder.bio : founder.bioVi}
        </p>
      </section>
    </div>
  );
}
