import { Link } from "wouter";
import {
  GraduationCap,
  Clock,
  Award,
  Plane,
  MapPin,
  Home as HomeIcon,
  Wallet,
  CheckCircle2,
  Sprout,
  TrendingUp,
  Star,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";

const stageIcons = [Sprout, TrendingUp, Star];

export default function Academy() {
  const { language } = useLanguage();
  const t = useTranslation(language);

  const stages = [
    {
      icon: stageIcons[0],
      title: t.academyStage1Title,
      hours: t.academyStage1Hours,
      qualification: t.academyStage1Qualification,
      designation: t.academyStage1Designation,
      rate: t.academyStage1Rate,
    },
    {
      icon: stageIcons[1],
      title: t.academyStage2Title,
      hours: t.academyStage2Hours,
      qualification: t.academyStage2Qualification,
      designation: t.academyStage2Designation,
      rate: t.academyStage2Rate,
    },
    {
      icon: stageIcons[2],
      title: t.academyStage3Title,
      hours: t.academyStage3Hours,
      qualification: t.academyStage3Qualification,
      designation: t.academyStage3Designation,
      rate: t.academyStage3Rate,
    },
  ];

  const modules = [
    t.academyModule1,
    t.academyModule2,
    t.academyModule3,
    t.academyModule4,
    t.academyModule5,
    t.academyModule6,
  ];

  const tuitionOptions = [
    { title: t.academyTuitionFullTitle, price: t.academyTuitionFullPrice, note: t.academyTuitionFullNote },
    { title: t.academyTuitionMonthlyTitle, price: t.academyTuitionMonthlyPrice, note: t.academyTuitionMonthlyNote },
    { title: t.academyTuitionStageTitle, price: t.academyTuitionStagePrice, note: t.academyTuitionStageNote },
  ];

  const tracks = [
    {
      icon: HomeIcon,
      title: t.academyTrackLocalTitle,
      desc: t.academyTrackLocalDesc,
    },
    {
      icon: MapPin,
      title: t.academyTrackVietnamTitle,
      desc: t.academyTrackVietnamDesc,
    },
    {
      icon: Plane,
      title: t.academyTrackGlobalTitle,
      desc: t.academyTrackGlobalDesc,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-8 md:py-12">
      {/* Hero */}
      <div className="mb-8 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary/15">
          <GraduationCap className="h-5 w-5 text-primary" />
        </div>
        <div>
          <Badge variant="secondary" className="mb-2 text-[11px]" data-testid="badge-academy-eyebrow">
            {t.academyEyebrow}
          </Badge>
          <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-page-title">
            {t.academyTitle}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground max-w-2xl" data-testid="text-page-subtitle">
            {t.academySubtitle}
          </p>
        </div>
      </div>

      {/* Key facts strip */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-md border border-card-border p-3 text-center">
          <Clock className="mx-auto mb-1.5 h-4 w-4 text-primary" />
          <p className="text-sm font-semibold" data-testid="text-fact-hours">1,200</p>
          <p className="text-[11px] text-muted-foreground">{t.academyFactHours}</p>
        </div>
        <div className="rounded-md border border-card-border p-3 text-center">
          <GraduationCap className="mx-auto mb-1.5 h-4 w-4 text-primary" />
          <p className="text-sm font-semibold" data-testid="text-fact-years">3</p>
          <p className="text-[11px] text-muted-foreground">{t.academyFactYears}</p>
        </div>
        <div className="rounded-md border border-card-border p-3 text-center">
          <Award className="mx-auto mb-1.5 h-4 w-4 text-primary" />
          <p className="text-sm font-semibold" data-testid="text-fact-accredited">CHP · CNHC</p>
          <p className="text-[11px] text-muted-foreground">{t.academyFactAccredited}</p>
        </div>
        <div className="rounded-md border border-card-border p-3 text-center">
          <Wallet className="mx-auto mb-1.5 h-4 w-4 text-primary" />
          <p className="text-sm font-semibold" data-testid="text-fact-earn">£13–£18/hr</p>
          <p className="text-[11px] text-muted-foreground">{t.academyFactEarn}</p>
        </div>
      </div>

      {/* Apply CTA (top) */}
      <Card className="mb-10 flex flex-col items-start gap-4 border-card-border bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold" data-testid="text-cta-heading">{t.academyCtaHeading}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{t.academyCtaText}</p>
        </div>
        <Link href="/academy/apply">
          <Button data-testid="button-start-application" className="shrink-0">
            {t.academyApplyButton}
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        </Link>
      </Card>

      {/* 3-Year Progression */}
      <section className="mb-10">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground" data-testid="text-stages-heading">
          {t.academyStagesHeading}
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {stages.map((stage, i) => (
            <Card key={i} className="p-5 border-card-border" data-testid={`card-stage-${i + 1}`}>
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-primary/15">
                <stage.icon className="h-4.5 w-4.5 text-primary" />
              </div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-primary">{stage.hours}</p>
              <h3 className="mt-1 text-sm font-semibold" data-testid={`text-stage-title-${i + 1}`}>{stage.title}</h3>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{stage.qualification}</p>
              <Separator className="my-3" />
              <p className="text-xs font-medium">{stage.designation}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{stage.rate}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Modules */}
      <section className="mb-10">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground" data-testid="text-modules-heading">
          {t.academyModulesHeading}
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {modules.map((m, i) => (
            <div
              key={i}
              className="flex items-start gap-2.5 rounded-md border border-card-border p-3"
              data-testid={`card-module-${i + 1}`}
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[10px] font-semibold text-primary">
                {i + 1}
              </span>
              <p className="text-xs leading-relaxed">{m}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Delivery tracks */}
      <section className="mb-10">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground" data-testid="text-tracks-heading">
          {t.academyTracksHeading}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tracks.map((track, i) => (
            <Card key={i} className="p-5 border-card-border" data-testid={`card-track-${i}`}>
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-primary/15">
                <track.icon className="h-4.5 w-4.5 text-primary" />
              </div>
              <h3 className="text-sm font-semibold">{track.title}</h3>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{track.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Tuition */}
      <section className="mb-10">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground" data-testid="text-tuition-heading">
          {t.academyTuitionHeading}
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {tuitionOptions.map((opt, i) => (
            <Card key={i} className="p-5 border-card-border" data-testid={`card-tuition-${i}`}>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{opt.title}</h3>
              <p className="mt-2 font-serif text-lg font-semibold">{opt.price}</p>
              <p className="mt-1.5 text-[11px] text-muted-foreground leading-relaxed">{opt.note}</p>
            </Card>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-muted-foreground" data-testid="text-tuition-note">
          {t.academyTuitionFootnote}
        </p>
      </section>

      {/* Admissions process */}
      <section className="mb-10">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground" data-testid="text-admissions-heading">
          {t.academyAdmissionsHeading}
        </h2>
        <Card className="p-5 border-card-border">
          <ol className="space-y-3">
            {[t.academyAdmissionsStep1, t.academyAdmissionsStep2, t.academyAdmissionsStep3].map((step, i) => (
              <li key={i} className="flex items-start gap-2.5" data-testid={`text-admissions-step-${i + 1}`}>
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="text-xs leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </Card>
      </section>

      {/* Bottom CTA */}
      <Card className="flex flex-col items-start gap-4 border-card-border bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold">{t.academyCtaHeadingBottom}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{t.academyCtaTextBottom}</p>
        </div>
        <Link href="/academy/apply">
          <Button data-testid="button-start-application-bottom" className="shrink-0">
            {t.academyApplyButton}
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        </Link>
      </Card>
    </div>
  );
}
