import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HelpCircle, Search, MessageSquare, Sparkles } from "lucide-react";
import { z } from "zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  insertCommunityQuestionSchema,
  insertCommunityAnswerSchema,
  type Faq,
  type CommunityQuestion,
  type CommunityAnswer,
} from "@shared/schema";
import { useLanguage } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";
import { useCustomer } from "@/components/customer-provider";

const topics = ["all", "method", "practice", "retreats", "account"] as const;

function AnswersThread({ questionId, t }: { questionId: number; t: ReturnType<typeof useTranslation> }) {
  const queryClient = useQueryClient();
  const { customer } = useCustomer();
  const { data: answers, isLoading } = useQuery<CommunityAnswer[]>({
    queryKey: ["/api/community-questions", questionId, "answers"],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/community-questions/${questionId}/answers`);
      return res.json();
    },
  });

  const answerSchema = insertCommunityAnswerSchema
    .omit({ questionId: true, isMaster: true })
    .extend({ body: z.string().min(1) });
  type AnswerValues = z.infer<typeof answerSchema>;

  const form = useForm<AnswerValues>({
    resolver: zodResolver(answerSchema),
    defaultValues: { authorName: customer?.name ?? "", body: "" },
  });

  const postAnswer = useMutation({
    mutationFn: async (values: AnswerValues) =>
      apiRequest("POST", `/api/community-questions/${questionId}/answers`, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community-questions", questionId, "answers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community-questions"] });
      form.reset({ authorName: customer?.name ?? "", body: "" });
    },
  });

  return (
    <div className="space-y-3 pt-2">
      {isLoading && <Skeleton className="h-12 w-full" />}
      {!isLoading && (!answers || answers.length === 0) && (
        <p className="text-xs text-muted-foreground" data-testid={`text-no-answers-${questionId}`}>
          {t.noAnswersYet}
        </p>
      )}
      {answers?.map((a) => (
        <div
          key={a.id}
          className={`rounded-md border p-3 ${a.isMaster ? "border-primary/40 bg-primary/5" : "border-card-border"}`}
          data-testid={`card-answer-${a.id}`}
        >
          <div className="mb-1 flex items-center gap-2">
            <span className="text-xs font-medium">{a.authorName}</span>
            {a.isMaster && (
              <Badge variant="default" className="text-[10px]">
                {t.answeredByMaster}
              </Badge>
            )}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">{a.body}</p>
        </div>
      ))}
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((values) => postAnswer.mutate(values))}
          className="flex flex-col gap-2 sm:flex-row sm:items-end"
        >
          <FormField
            control={form.control}
            name="authorName"
            render={({ field }) => (
              <FormItem className="sm:w-40">
                <FormControl>
                  <Input placeholder={t.yourNamePlaceholder} data-testid={`input-answer-name-${questionId}`} {...field} />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="body"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormControl>
                  <Input
                    placeholder={t.answerPlaceholder}
                    data-testid={`input-answer-body-${questionId}`}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <Button
            type="submit"
            size="sm"
            disabled={postAnswer.isPending}
            data-testid={`button-post-answer-${questionId}`}
          >
            {t.postAnswerButton}
          </Button>
        </form>
      </Form>
    </div>
  );
}

function AskQuestionDialog({ t }: { t: ReturnType<typeof useTranslation> }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { customer } = useCustomer();

  const formSchema = insertCommunityQuestionSchema.extend({
    title: z.string().min(1),
    body: z.string().min(1),
    authorName: z.string().min(1),
  });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      authorName: customer?.name ?? "",
      authorEmail: customer?.email ?? "",
      title: "",
      body: "",
      pillarId: "",
    },
  });

  const createQuestion = useMutation({
    mutationFn: async (values: FormValues) => apiRequest("POST", "/api/community-questions", values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community-questions"] });
      form.reset({ authorName: customer?.name ?? "", authorEmail: customer?.email ?? "", title: "", body: "", pillarId: "" });
      toast({ title: t.questionPostedToast });
      setOpen(false);
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" data-testid="button-ask-question">
          <MessageSquare className="mr-1.5 h-4 w-4" />
          {t.askQuestionButton}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.askQuestionTitle}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((values) => createQuestion.mutate(values))} className="space-y-3">
            <FormField
              control={form.control}
              name="authorName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.yourNameLabel}</FormLabel>
                  <FormControl>
                    <Input placeholder={t.yourNamePlaceholder} data-testid="input-question-author" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.questionTitleLabel}</FormLabel>
                  <FormControl>
                    <Input placeholder={t.questionTitlePlaceholder} data-testid="input-question-title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="body"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.questionBodyLabel}</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t.questionBodyPlaceholder}
                      className="min-h-20 resize-none"
                      data-testid="input-question-body"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={createQuestion.isPending} data-testid="button-submit-question">
              {createQuestion.isPending ? t.postingQuestionButton : t.postQuestionButton}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function QA() {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState<(typeof topics)[number]>("all");
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null);

  const { data: faqs, isLoading: faqsLoading } = useQuery<Faq[]>({ queryKey: ["/api/faqs"] });
  const { data: questions, isLoading: questionsLoading } = useQuery<CommunityQuestion[]>({
    queryKey: ["/api/community-questions"],
  });

  const topicLabels: Record<(typeof topics)[number], string> = {
    all: t.faqTopicAll,
    method: t.faqTopicMethod,
    practice: t.faqTopicPractice,
    retreats: t.faqTopicRetreats,
    account: t.faqTopicAccount,
  };

  const filteredFaqs = useMemo(() => {
    if (!faqs) return [];
    return faqs.filter((f) => {
      const matchesTopic = topic === "all" || f.topic === topic;
      const q = language === "en" ? f.question : f.questionVi;
      const a = language === "en" ? f.answer : f.answerVi;
      const matchesSearch =
        search.trim() === "" ||
        q.toLowerCase().includes(search.toLowerCase()) ||
        a.toLowerCase().includes(search.toLowerCase());
      return matchesTopic && matchesSearch;
    });
  }, [faqs, topic, search, language]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-8 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary/15">
          <HelpCircle className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-page-title">
            {t.qaTitle}
          </h1>
          <p className="text-sm text-muted-foreground">{t.qaSubtitle}</p>
        </div>
      </div>

      {/* FAQ Section */}
      <section className="mb-12">
        <h2 className="mb-3 text-sm font-semibold" data-testid="text-faq-heading">
          {t.faqHeading}
        </h2>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.faqSearchPlaceholder}
              className="pl-8"
              data-testid="input-faq-search"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {topics.map((tp) => (
              <Badge
                key={tp}
                variant={topic === tp ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setTopic(tp)}
                data-testid={`badge-topic-${tp}`}
              >
                {topicLabels[tp]}
              </Badge>
            ))}
          </div>
        </div>

        {faqsLoading && (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        )}
        {!faqsLoading && filteredFaqs.length === 0 && (
          <p className="text-xs text-muted-foreground" data-testid="text-no-faq-results">{t.noFaqResults}</p>
        )}
        {!faqsLoading && filteredFaqs.length > 0 && (
          <Accordion type="single" collapsible className="rounded-lg border border-card-border bg-card px-2">
            {filteredFaqs.map((f) => (
              <AccordionItem key={f.id} value={String(f.id)} data-testid={`item-faq-${f.id}`}>
                <AccordionTrigger className="text-sm">
                  {language === "en" ? f.question : f.questionVi}
                </AccordionTrigger>
                <AccordionContent className="text-xs leading-relaxed text-muted-foreground">
                  {language === "en" ? f.answer : f.answerVi}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </section>

      {/* Community Q&A */}
      <section>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold" data-testid="text-community-heading">{t.communityHeading}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{t.communitySubtext}</p>
          </div>
          <AskQuestionDialog t={t} />
        </div>

        {questionsLoading && (
          <div className="space-y-2">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}
        {!questionsLoading && (!questions || questions.length === 0) && (
          <p className="text-xs text-muted-foreground" data-testid="text-no-questions">{t.noQuestionsYet}</p>
        )}
        <div className="space-y-3">
          {questions?.map((q) => (
            <Card key={q.id} className="p-4 border-card-border" data-testid={`card-question-${q.id}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-medium">{q.title}</h3>
                    <Badge variant={q.status === "answered" ? "default" : "outline"} className="text-[10px]">
                      {q.status === "answered" ? t.statusAnswered : t.statusOpen}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{q.body}</p>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    — {q.authorName} ·{" "}
                    {new Date(q.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </p>
                </div>
                <Sparkles className="h-4 w-4 shrink-0 text-muted-foreground/40" />
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 h-auto p-0 text-xs text-primary"
                onClick={() => setExpandedQuestion(expandedQuestion === q.id ? null : q.id)}
                data-testid={`button-toggle-answers-${q.id}`}
              >
                {t.viewAnswersButton}
              </Button>
              {expandedQuestion === q.id && <AnswersThread questionId={q.id} t={t} />}
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
