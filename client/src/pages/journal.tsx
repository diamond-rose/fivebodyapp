import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PenLine, Trash2 } from "lucide-react";
import { z } from "zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { insertJournalEntrySchema, type JournalEntry } from "@shared/schema";
import { useLanguage } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";

const moods = ["Grounded", "Peaceful", "Tender", "Restless", "Energized", "Reflective"];

const formSchema = insertJournalEntrySchema.extend({
  content: z.string().min(1, "Write a few words before saving."),
});
type FormValues = z.infer<typeof formSchema>;

export default function Journal() {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: entries, isLoading } = useQuery<JournalEntry[]>({ queryKey: ["/api/journal"] });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { pillarId: "awareness", mood: moods[0], content: "", createdAt: "" },
  });

  const createEntry = useMutation({
    mutationFn: async (values: FormValues) =>
      apiRequest("POST", "/api/journal", { ...values, createdAt: new Date().toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
      form.reset({ pillarId: "awareness", mood: moods[0], content: "", createdAt: "" });
      toast({ title: t.toastEntrySaved });
    },
  });

  const deleteEntry = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/journal/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
    },
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-8 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary/15">
          <PenLine className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-page-title">
            {t.journalTitle}
          </h1>
          <p className="text-sm text-muted-foreground">{t.journalSubtitle}</p>
        </div>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((values) => createEntry.mutate(values))}
          className="mb-10 space-y-4 rounded-lg border border-card-border bg-card p-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <FormField
              control={form.control}
              name="pillarId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.labelPillar}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-journal-pillar">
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
              name="mood"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.labelMood}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-journal-mood">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {moods.map((m) => (
                        <SelectItem key={m} value={m}>
                          {t.moods[m] ?? m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs">{t.labelReflection}</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder={t.reflectionPlaceholder}
                    className="min-h-24 resize-none"
                    data-testid="input-journal-content"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={createEntry.isPending} data-testid="button-save-entry">
            {t.saveEntryButton}
          </Button>
        </form>
      </Form>

      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {t.pastEntriesHeading}
      </h2>
      {isLoading && (
        <div className="space-y-2">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      )}
      {!isLoading && (!entries || entries.length === 0) && (
        <p className="text-xs text-muted-foreground">{t.noEntriesYet}</p>
      )}
      <div className="space-y-3">
        {entries?.map((entry) => {
          const pillar = pillars.find((p) => p.id === entry.pillarId);
          return (
            <Card key={entry.id} className="p-4 border-card-border" data-testid={`card-journal-entry-${entry.id}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>
                      {new Date(entry.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <span>·</span>
                    <span>{t.moods[entry.mood] ?? entry.mood}</span>
                    {pillar && (
                      <>
                        <span>·</span>
                        <span>{language === "en" ? pillar.name : pillar.vietnameseName}</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed">{entry.content}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  onClick={() => deleteEntry.mutate(entry.id)}
                  data-testid={`button-delete-entry-${entry.id}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
