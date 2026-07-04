import { useState } from "react";
import { useParams, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  MapPin,
  Users,
  ChevronLeft,
  CheckCircle2,
  CreditCard,
  BadgeCheck,
  Sparkles,
} from "lucide-react";
import { z } from "zod";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { apiRequest } from "@/lib/queryClient";
import { insertBookingSchema, type Offering, type Booking } from "@shared/schema";
import { useLanguage } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";
import { useCustomer } from "@/components/customer-provider";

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

const bookingFormSchema = insertBookingSchema
  .omit({ offeringId: true, totalCents: true, currency: true, cardBrand: true, cardLast4: true })
  .extend({
    customerName: z.string().min(1),
    customerEmail: z.string().email(),
    seats: z.coerce.number().min(1).max(10),
    cardNumber: z.string().min(12, "Enter a card number"),
    cardExpiry: z.string().min(4, "Enter expiry"),
    cardCvc: z.string().min(3, "Enter CVC"),
  });
type BookingFormValues = z.infer<typeof bookingFormSchema>;

function BookingFlow({ offering, t }: { offering: Offering; t: ReturnType<typeof useTranslation> }) {
  const { customer } = useCustomer();
  const { language } = useLanguage();
  const queryClient = useQueryClient();
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      customerName: customer?.name ?? "",
      customerEmail: customer?.email ?? "",
      seats: 1,
      cardNumber: "",
      cardExpiry: "",
      cardCvc: "",
    },
  });

  const seats = form.watch("seats") || 1;
  const total = offering.priceCents * seats;

  const createBooking = useMutation({
    mutationFn: async (values: BookingFormValues) => {
      const cardDigits = values.cardNumber.replace(/\s/g, "");
      const payload = {
        offeringId: offering.id,
        customerName: values.customerName,
        customerEmail: values.customerEmail,
        seats: values.seats,
        totalCents: offering.priceCents * values.seats,
        currency: offering.currency,
        cardBrand: "Visa",
        cardLast4: cardDigits.slice(-4),
      };
      const res = await apiRequest("POST", "/api/bookings", payload);
      return res.json() as Promise<Booking>;
    },
    onSuccess: (booking) => {
      setConfirmedBooking(booking);
      queryClient.invalidateQueries({ queryKey: ["/api/offerings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/offerings", offering.slug] });
      queryClient.invalidateQueries({ queryKey: ["/api/customers", booking.customerEmail, "activity"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings", booking.customerEmail] });
    },
  });

  const seatsRemaining = offering.capacity > 0 ? offering.capacity - offering.seatsTaken : null;
  const maxSeats = seatsRemaining !== null ? Math.max(1, Math.min(10, seatsRemaining)) : 10;

  if (confirmedBooking) {
    return (
      <Card className="p-6 text-center border-card-border" data-testid="card-booking-confirmed">
        <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-primary" />
        <h3 className="text-sm font-semibold" data-testid="text-booking-confirmed-heading">
          {t.bookingConfirmedHeading}
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{t.bookingConfirmedText}</p>
        <div className="mx-auto mt-4 max-w-xs rounded-md border border-card-border bg-muted/50 p-3">
          <p className="text-[11px] text-muted-foreground">{t.orderRefLabel}</p>
          <p className="text-sm font-mono font-semibold" data-testid="text-order-ref">{confirmedBooking.orderRef}</p>
        </div>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button asChild variant="outline" size="sm" data-testid="button-browse-more">
            <Link href="/retreats">{t.bookAnotherButton}</Link>
          </Button>
          <Button asChild size="sm" data-testid="button-view-profile">
            <Link href="/profile">{t.goToProfileButton}</Link>
          </Button>
        </div>
      </Card>
    );
  }

  if (seatsRemaining !== null && seatsRemaining <= 0) {
    return (
      <Card className="p-6 text-center border-card-border">
        <p className="text-sm font-medium text-muted-foreground">{t.seatsFull}</p>
      </Card>
    );
  }

  return (
    <Card className="p-6 border-card-border">
      <h3 className="mb-4 text-sm font-semibold" data-testid="text-booking-title">{t.bookingTitle}</h3>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((values) => createBooking.mutate(values))} className="space-y-5">
          <div>
            <FormField
              control={form.control}
              name="seats"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.seatsLabel}</FormLabel>
                  <Select
                    onValueChange={(v) => field.onChange(Number(v))}
                    defaultValue={String(field.value)}
                  >
                    <FormControl>
                      <SelectTrigger data-testid="select-booking-seats">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Array.from({ length: maxSeats }, (_, i) => i + 1).map((n) => (
                        <SelectItem key={n} value={String(n)}>
                          {n}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </div>

          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t.contactHeading}
            </h4>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="customerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">{t.fullNameLabel}</FormLabel>
                    <FormControl>
                      <Input placeholder={t.fullNamePlaceholder} data-testid="input-booking-name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customerEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">{t.emailLabel}</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder={t.emailPlaceholder} data-testid="input-booking-email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t.paymentHeading}
            </h4>
            <Alert className="mb-3 border-primary/30 bg-primary/5">
              <BadgeCheck className="h-4 w-4 text-primary" />
              <AlertDescription className="text-[11px] leading-relaxed">
                <span className="font-medium">{t.paymentNoteTitle}: </span>
                {t.paymentNote}
              </AlertDescription>
            </Alert>
            <FormField
              control={form.control}
              name="cardNumber"
              render={({ field }) => (
                <FormItem className="mb-3">
                  <FormLabel className="text-xs">{t.cardNumberLabel}</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <CreditCard className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder={t.cardNumberPlaceholder}
                        className="pl-8"
                        data-testid="input-card-number"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="cardExpiry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">{t.cardExpiryLabel}</FormLabel>
                    <FormControl>
                      <Input placeholder={t.cardExpiryPlaceholder} data-testid="input-card-expiry" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cardCvc"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">{t.cardCvcLabel}</FormLabel>
                    <FormControl>
                      <Input placeholder={t.cardCvcPlaceholder} data-testid="input-card-cvc" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{t.totalLabel}</span>
            <span className="text-lg font-semibold" data-testid="text-booking-total">
              {formatPrice(total, offering.currency)}
            </span>
          </div>

          <Button type="submit" className="w-full" disabled={createBooking.isPending} data-testid="button-confirm-booking">
            {createBooking.isPending ? t.processingButton : t.confirmBookingButton}
          </Button>
        </form>
      </Form>
    </Card>
  );
}

export default function OfferingDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useLanguage();
  const t = useTranslation(language);

  const { data: offering, isLoading } = useQuery<Offering>({
    queryKey: ["/api/offerings", slug],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/offerings/${slug}`);
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 md:px-8 md:py-12">
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-40 w-full mb-4" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!offering) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-sm text-muted-foreground" data-testid="text-offering-not-found">{t.offeringNotFound}</p>
        <Button asChild variant="outline" size="sm" className="mt-4">
          <Link href="/retreats">{t.backToRetreats}</Link>
        </Button>
      </div>
    );
  }

  const seatsRemaining = offering.capacity > 0 ? offering.capacity - offering.seatsTaken : null;
  const highlights: string[] = JSON.parse(language === "en" ? offering.highlights : offering.highlightsVi);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8 md:py-12">
      <Link
        href="/retreats"
        className="mb-6 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        data-testid="link-back-to-retreats"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        {t.backToRetreats}
      </Link>

      <div className="mb-6">
        <Badge variant="secondary" className="mb-2 text-[10px] uppercase tracking-wide">
          {offering.type === "retreat" ? t.filterRetreats.replace(/s$/, "") : t.filterCourses.replace(/s$/, "")}
        </Badge>
        <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-page-title">
          {language === "en" ? offering.title : offering.titleVi}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {language === "en" ? offering.summary : offering.summaryVi}
        </p>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {offering.startDate && (
          <div className="rounded-md border border-card-border p-3">
            <CalendarDays className="mb-1.5 h-3.5 w-3.5 text-primary" />
            <p className="text-[10px] text-muted-foreground">{t.dateRangeLabel}</p>
            <p className="text-xs font-medium">{formatDateRange(offering.startDate, offering.endDate)}</p>
          </div>
        )}
        {offering.location && (
          <div className="rounded-md border border-card-border p-3">
            <MapPin className="mb-1.5 h-3.5 w-3.5 text-primary" />
            <p className="text-[10px] text-muted-foreground">{t.locationLabel}</p>
            <p className="text-xs font-medium">{language === "en" ? offering.location : offering.locationVi}</p>
          </div>
        )}
        <div className="rounded-md border border-card-border p-3">
          <Sparkles className="mb-1.5 h-3.5 w-3.5 text-primary" />
          <p className="text-[10px] text-muted-foreground">{t.durationLabel}</p>
          <p className="text-xs font-medium">
            {language === "en" ? offering.durationLabel : offering.durationLabelVi}
          </p>
        </div>
        <div className="rounded-md border border-card-border p-3">
          <Users className="mb-1.5 h-3.5 w-3.5 text-primary" />
          <p className="text-[10px] text-muted-foreground">{t.priceLabel}</p>
          <p className="text-xs font-medium">
            {formatPrice(offering.priceCents, offering.currency)}
            <span className="text-muted-foreground"> / {t.perSeatSuffix}</span>
          </p>
        </div>
      </div>

      <p className="mb-6 text-sm leading-relaxed text-muted-foreground" data-testid="text-offering-description">
        {language === "en" ? offering.description : offering.descriptionVi}
      </p>

      {highlights.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-3 text-sm font-semibold" data-testid="text-highlights-heading">{t.highlightsHeading}</h2>
          <ul className="space-y-2">
            {highlights.map((h, i) => (
              <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <BookingFlow offering={offering} t={t} />
    </div>
  );
}
