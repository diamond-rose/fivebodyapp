import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, MapPin, Users, ArrowRight, Compass } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Offering } from "@shared/schema";
import { useLanguage } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";

const filters = ["all", "retreat", "course"] as const;

function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(cents / 100);
}

function formatDateRange(start: string, end: string) {
  if (!start) return "";
  const s = new Date(start);
  const startStr = s.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  if (!end || end === start) return startStr;
  const e = new Date(end);
  const endStr = e.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return `${startStr.replace(`, ${s.getFullYear()}`, "")} – ${endStr}, ${e.getFullYear()}`;
}

export default function Retreats() {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");

  const { data: offerings, isLoading } = useQuery<Offering[]>({ queryKey: ["/api/offerings"] });

  const filterLabels: Record<(typeof filters)[number], string> = {
    all: t.filterAll,
    retreat: t.filterRetreats,
    course: t.filterCourses,
  };

  const filtered = useMemo(() => {
    if (!offerings) return [];
    return offerings.filter((o) => filter === "all" || o.type === filter);
  }, [offerings, filter]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-8 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary/15">
          <Compass className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-page-title">
            {t.retreatsTitle}
          </h1>
          <p className="text-sm text-muted-foreground max-w-lg">{t.retreatsSubtitle}</p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-1.5">
        {filters.map((f) => (
          <Badge
            key={f}
            variant={filter === f ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setFilter(f)}
            data-testid={`badge-filter-${f}`}
          >
            {filterLabels[f]}
          </Badge>
        ))}
      </div>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {filtered.map((o) => {
          const seatsRemaining = o.capacity > 0 ? o.capacity - o.seatsTaken : null;
          const isFull = seatsRemaining !== null && seatsRemaining <= 0;
          return (
            <Link key={o.id} href={`/retreats/${o.slug}`} data-testid={`link-offering-${o.slug}`}>
              <Card className="group flex h-full flex-col overflow-hidden border-card-border p-5 hover-elevate active-elevate-2 cursor-pointer">
                <div className="mb-2 flex items-center gap-2">
                  <Badge variant="secondary" className="text-[10px] uppercase tracking-wide">
                    {o.type === "retreat" ? t.filterRetreats.replace(/s$/, "") : t.filterCourses.replace(/s$/, "")}
                  </Badge>
                  {isFull && (
                    <Badge variant="outline" className="text-[10px]">{t.seatsFull}</Badge>
                  )}
                </div>
                <h2 className="text-sm font-semibold leading-tight" data-testid={`text-offering-title-${o.slug}`}>
                  {language === "en" ? o.title : o.titleVi}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground line-clamp-2">
                  {language === "en" ? o.summary : o.summaryVi}
                </p>
                <div className="mt-3 space-y-1.5 text-[11px] text-muted-foreground">
                  {o.startDate && (
                    <div className="flex items-center gap-1.5">
                      <CalendarDays className="h-3 w-3 shrink-0" />
                      <span>{formatDateRange(o.startDate, o.endDate)}</span>
                    </div>
                  )}
                  {o.location && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span>{language === "en" ? o.location : o.locationVi}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <Users className="h-3 w-3 shrink-0" />
                    <span>
                      {o.capacity === 0
                        ? t.unlimitedSeats
                        : isFull
                          ? t.seatsFull
                          : t.seatsLeft(seatsRemaining ?? 0)}
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between pt-2 border-t border-card-border">
                  <span className="text-sm font-semibold">{formatPrice(o.priceCents, o.currency)}</span>
                  <span className="flex items-center gap-1 text-xs font-medium text-primary">
                    {t.viewDetailsButton}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
