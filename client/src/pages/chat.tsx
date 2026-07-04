import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircle, Send, Users, Sparkles, Loader2 } from "lucide-react";
import { z } from "zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertTeamMessageSchema, type ChatConversation, type ChatMessage } from "@shared/schema";
import { useLanguage } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";
import { useCustomer } from "@/components/customer-provider";
import { Link } from "wouter";

// Defensive cleanup: strip stray Markdown syntax in case the model doesn't
// fully follow the plain-text formatting instruction, so chat bubbles never
// show raw "##", "**", "|table|" or "---" characters.
function cleanChatText(raw: string): string {
  return raw
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/(?<!\*)\*(?!\*)([^*\n]+)\*(?!\*)/g, "$1")
    .replace(/^-{3,}\s*$/gm, "")
    .replace(/\|/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function AiChatPanel({ t }: { t: ReturnType<typeof useTranslation> }) {
  const { customer, sessionToken } = useCustomer();
  const [conversation, setConversation] = useState<ChatConversation | null>(null);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const startConversation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/chat/conversations", {
        customerEmail: customer?.email ?? "",
        customerName: customer?.name ?? "",
      });
      return res.json() as Promise<ChatConversation>;
    },
    onSuccess: (conv) => setConversation(conv),
  });

  useEffect(() => {
    if (customer && !conversation && !startConversation.isPending) {
      startConversation.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer]);

  const { data: messages } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat/conversations", conversation?.id, "messages"],
    queryFn: async () => {
      const res = await apiRequest(
        "GET",
        `/api/chat/conversations/${conversation!.id}/messages`,
        undefined,
        { "x-session-token": sessionToken ?? "" },
      );
      return res.json();
    },
    enabled: !!conversation && !!sessionToken,
  });

  const sendMessage = useMutation({
    mutationFn: async (content: string) => {
      const res = await apiRequest(
        "POST",
        `/api/chat/conversations/${conversation!.id}/messages`,
        { content },
        { "x-session-token": sessionToken ?? "" },
      );
      return res.json() as Promise<ChatMessage>;
    },
    onMutate: async (content) => {
      await queryClient.cancelQueries({ queryKey: ["/api/chat/conversations", conversation?.id, "messages"] });
      const previous = queryClient.getQueryData<ChatMessage[]>(["/api/chat/conversations", conversation?.id, "messages"]);
      const optimisticUserMsg: ChatMessage = {
        id: Date.now(),
        conversationId: conversation!.id,
        role: "user",
        content,
        createdAt: new Date().toISOString(),
      };
      queryClient.setQueryData(
        ["/api/chat/conversations", conversation?.id, "messages"],
        [...(previous ?? []), optimisticUserMsg],
      );
      return { previous };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/conversations", conversation?.id, "messages"] });
    },
    onError: (_err, _content, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["/api/chat/conversations", conversation?.id, "messages"], context.previous);
      }
    },
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sendMessage.isPending]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || !conversation) return;
    sendMessage.mutate(trimmed);
    setInput("");
  };

  if (!customer) {
    return (
      <Card className="p-6 text-center border-card-border">
        <p className="text-sm text-muted-foreground" data-testid="text-chat-signin-required">
          {t.chatSignInRequired}
        </p>
        <Button asChild size="sm" className="mt-3" data-testid="link-chat-to-profile">
          <Link href="/profile">{t.navProfile}</Link>
        </Button>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col overflow-hidden border-card-border" style={{ height: "60vh" }}>
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
        <div className="flex items-start gap-2.5">
          <Avatar className="h-7 w-7 shrink-0 bg-primary/15">
            <AvatarFallback className="bg-transparent text-primary">
              <Sparkles className="h-3.5 w-3.5" />
            </AvatarFallback>
          </Avatar>
          <div className="max-w-[80%] rounded-lg rounded-tl-none bg-muted px-3 py-2 text-xs leading-relaxed">
            {t.chatWelcomeMessage}
          </div>
        </div>
        {messages?.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2.5 ${m.role === "user" ? "flex-row-reverse" : ""}`}
            data-testid={`message-${m.role}-${m.id}`}
          >
            <Avatar className="h-7 w-7 shrink-0 bg-primary/15">
              <AvatarFallback className="bg-transparent text-primary">
                {m.role === "user" ? customer.name?.[0]?.toUpperCase() || "U" : <Sparkles className="h-3.5 w-3.5" />}
              </AvatarFallback>
            </Avatar>
            <div
              className={`max-w-[80%] whitespace-pre-line rounded-lg px-3 py-2 text-xs leading-relaxed ${
                m.role === "user"
                  ? "rounded-tr-none bg-primary text-primary-foreground"
                  : "rounded-tl-none bg-muted"
              }`}
            >
              {m.role === "assistant" ? cleanChatText(m.content) : m.content}
            </div>
          </div>
        ))}
        {sendMessage.isPending && (
          <div className="flex items-start gap-2.5">
            <Avatar className="h-7 w-7 shrink-0 bg-primary/15">
              <AvatarFallback className="bg-transparent text-primary">
                <Sparkles className="h-3.5 w-3.5" />
              </AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-1.5 rounded-lg rounded-tl-none bg-muted px-3 py-2 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" />
              {t.chatThinking}
            </div>
          </div>
        )}
        {sendMessage.isError && (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive" data-testid="text-chat-error">
            {t.chatErrorMessage}
          </div>
        )}
      </div>
      <div className="border-t border-card-border p-3">
        <div className="flex items-end gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={t.chatInputPlaceholder}
            className="min-h-10 resize-none text-sm"
            rows={1}
            data-testid="input-chat-message"
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!input.trim() || sendMessage.isPending || !conversation}
            data-testid="button-send-chat"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">{t.chatDisclaimer}</p>
      </div>
    </Card>
  );
}

function TeamMessagePanel({ t }: { t: ReturnType<typeof useTranslation> }) {
  const { customer } = useCustomer();
  const { toast } = useToast();

  const formSchema = insertTeamMessageSchema.extend({
    name: z.string().min(1),
    email: z.string().email(),
    message: z.string().min(1),
  });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: customer?.name ?? "",
      email: customer?.email ?? "",
      message: "",
    },
  });

  const sendMessage = useMutation({
    mutationFn: async (values: FormValues) => apiRequest("POST", "/api/chat/team-messages", values),
    onSuccess: () => {
      form.reset({ name: customer?.name ?? "", email: customer?.email ?? "", message: "" });
      toast({ title: t.teamMessageSentToast, description: t.teamMessageSentDesc });
    },
  });

  return (
    <Card className="p-6 border-card-border">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/15">
          <Users className="h-4.5 w-4.5 text-primary" />
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{t.teamMessageIntro}</p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((values) => sendMessage.mutate(values))} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.yourNameLabel}</FormLabel>
                  <FormControl>
                    <Input placeholder={t.yourNamePlaceholder} data-testid="input-team-name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.emailLabel}</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder={t.emailPlaceholder} data-testid="input-team-email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs">{t.teamMessageBodyLabel}</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder={t.teamMessageBodyPlaceholder}
                    className="min-h-24 resize-none"
                    data-testid="input-team-message"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={sendMessage.isPending} data-testid="button-send-team-message">
            {sendMessage.isPending ? t.sendingMessageButton : t.sendMessageButton}
          </Button>
        </form>
      </Form>
    </Card>
  );
}

export default function Chat() {
  const { language } = useLanguage();
  const t = useTranslation(language);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-8 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary/15">
          <MessageCircle className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-page-title">
            {t.chatTitle}
          </h1>
          <p className="text-sm text-muted-foreground">{t.chatSubtitle}</p>
        </div>
      </div>

      <Tabs defaultValue="ai">
        <TabsList className="mb-4">
          <TabsTrigger value="ai" data-testid="tab-ai-chat">{t.chatTabAi}</TabsTrigger>
          <TabsTrigger value="team" data-testid="tab-team-message">{t.chatTabTeam}</TabsTrigger>
        </TabsList>
        <TabsContent value="ai">
          <AiChatPanel t={t} />
        </TabsContent>
        <TabsContent value="team">
          <TeamMessagePanel t={t} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
