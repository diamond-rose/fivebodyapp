import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import {
  Video,
  FileText,
  Download,
  Trash2,
  UploadCloud,
  Film,
  LogIn,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, apiUpload } from "@/lib/queryClient";
import type { SessionVideo } from "@shared/schema";
import { useLanguage } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";
import { useCustomer } from "@/components/customer-provider";
import { useAdmin } from "@/components/admin-provider";
import { AdminLoginCard } from "@/components/admin-login-card";

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function isPlayableVideo(mime: string): boolean {
  return mime.startsWith("video/");
}

const uploadFormSchema = z.object({
  customerEmail: z.string().email(),
  title: z.string().min(1),
  titleVi: z.string().optional(),
  description: z.string().optional(),
  descriptionVi: z.string().optional(),
});
type UploadFormValues = z.infer<typeof uploadFormSchema>;

function ClientSessionLibrary({ t }: { t: ReturnType<typeof useTranslation> }) {
  const { customer, sessionToken } = useCustomer();
  const { language } = useLanguage();

  const { data: videos, isLoading } = useQuery<SessionVideo[]>({
    queryKey: ["/api/session-videos", customer?.email],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/session-videos/${customer!.email}`, undefined, {
        "x-session-token": sessionToken ?? "",
      });
      return res.json();
    },
    enabled: !!customer && !!sessionToken,
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!videos || videos.length === 0) {
    return (
      <Card className="p-8 text-center border-card-border" data-testid="text-session-library-empty">
        <Film className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">{t.sessionLibraryEmpty}</p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {videos.map((video) => {
        const title = language === "vi" && video.titleVi ? video.titleVi : video.title;
        const description = language === "vi" && video.descriptionVi ? video.descriptionVi : video.description;
        const fileUrl = `/api/session-videos/file/${video.id}?sessionToken=${encodeURIComponent(sessionToken ?? "")}`;
        return (
          <Card key={video.id} className="p-4 border-card-border" data-testid={`card-session-video-${video.id}`}>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary/15">
                {isPlayableVideo(video.mimeType) ? (
                  <Video className="h-4.5 w-4.5 text-primary" />
                ) : (
                  <FileText className="h-4.5 w-4.5 text-primary" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate" data-testid={`text-session-video-title-${video.id}`}>
                  {title}
                </p>
                {description && (
                  <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{description}</p>
                )}
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {t.sessionLibraryUploadedOn} {formatDate(video.createdAt)} · {formatSize(video.sizeBytes)}
                </p>
                {isPlayableVideo(video.mimeType) && (
                  <video
                    controls
                    className="mt-3 w-full rounded-md border border-card-border max-h-80"
                    src={fileUrl}
                    data-testid={`video-player-${video.id}`}
                  />
                )}
                <div className="mt-3">
                  <a href={fileUrl} target="_blank" rel="noopener noreferrer" download={video.originalName}>
                    <Button variant="outline" size="sm" data-testid={`button-download-video-${video.id}`}>
                      <Download className="mr-1.5 h-3.5 w-3.5" />
                      {t.sessionLibraryDownload}
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

interface AdminClient {
  email: string;
  name: string;
}

function AdminSessionLibrary({ t }: { t: ReturnType<typeof useTranslation> }) {
  const { adminToken } = useAdmin();
  const { language } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);

  const { data: clients } = useQuery<AdminClient[]>({
    queryKey: ["/api/admin/clients", adminToken],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/admin/clients", undefined, {
        "x-admin-token": adminToken ?? "",
      });
      return res.json();
    },
    enabled: !!adminToken,
  });

  const { data: videos, isLoading: videosLoading } = useQuery<SessionVideo[]>({
    queryKey: ["/api/admin/session-videos", adminToken],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/admin/session-videos", undefined, {
        "x-admin-token": adminToken ?? "",
      });
      return res.json();
    },
    enabled: !!adminToken,
  });

  const form = useForm<UploadFormValues>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: { customerEmail: "", title: "", titleVi: "", description: "", descriptionVi: "" },
  });

  const upload = useMutation({
    mutationFn: async (values: UploadFormValues) => {
      if (!file) throw new Error("No file selected");
      const formData = new FormData();
      formData.append("file", file);
      formData.append("customerEmail", values.customerEmail);
      formData.append("title", values.title);
      formData.append("titleVi", values.titleVi ?? "");
      formData.append("description", values.description ?? "");
      formData.append("descriptionVi", values.descriptionVi ?? "");
      const res = await apiUpload("/api/admin/session-videos", formData, {
        "x-admin-token": adminToken ?? "",
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/session-videos"] });
      toast({ title: t.adminUploadSuccessToast });
      form.reset({ customerEmail: form.getValues("customerEmail"), title: "", titleVi: "", description: "", descriptionVi: "" });
      setFile(null);
    },
    onError: (err: Error) => {
      toast({ title: err.message, variant: "destructive" });
    },
  });

  const deleteVideo = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/session-videos/${id}`, undefined, {
        "x-admin-token": adminToken ?? "",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/session-videos"] });
      toast({ title: t.adminDeletedToast });
    },
  });

  return (
    <div className="space-y-6">
      <Card className="p-6 border-card-border">
        <h3 className="mb-4 text-sm font-semibold">{t.adminSessionLibraryHeading}</h3>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => upload.mutate(values))}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="customerEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">{t.adminSelectClientLabel}</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-admin-client">
                        <SelectValue placeholder={t.adminSelectClientPlaceholder} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(!clients || clients.length === 0) && (
                        <div className="px-2 py-2 text-xs text-muted-foreground">{t.adminNoClients}</div>
                      )}
                      {clients?.map((c) => (
                        <SelectItem key={c.email} value={c.email}>
                          {c.name ? `${c.name} — ${c.email}` : c.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">{t.adminTitleLabel}</FormLabel>
                    <FormControl>
                      <Input placeholder={t.adminTitlePlaceholder} data-testid="input-admin-video-title" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="titleVi"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">{t.adminTitleViLabel}</FormLabel>
                    <FormControl>
                      <Input placeholder={t.adminTitleViPlaceholder} data-testid="input-admin-video-title-vi" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">{t.adminDescriptionLabel}</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={t.adminDescriptionPlaceholder}
                        className="min-h-16 resize-none"
                        data-testid="input-admin-video-description"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="descriptionVi"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">{t.adminDescriptionViLabel}</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={t.adminDescriptionViPlaceholder}
                        className="min-h-16 resize-none"
                        data-testid="input-admin-video-description-vi"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            <div>
              <FormLabel className="text-xs">{t.progressUploadsFileLabel}</FormLabel>
              <Input
                type="file"
                className="mt-1.5"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                data-testid="input-admin-video-file"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">{t.progressUploadsFileHint}</p>
            </div>
            <Button
              type="submit"
              disabled={upload.isPending || !file}
              data-testid="button-admin-upload-video"
            >
              <UploadCloud className="mr-1.5 h-3.5 w-3.5" />
              {upload.isPending ? t.adminUploadingButton : t.adminUploadButton}
            </Button>
          </form>
        </Form>
      </Card>

      <Card className="p-6 border-card-border">
        <h3 className="mb-4 text-sm font-semibold">{t.adminAllVideosHeading}</h3>
        {videosLoading && (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}
        {!videosLoading && (!videos || videos.length === 0) && (
          <p className="text-xs text-muted-foreground" data-testid="text-admin-no-videos">{t.adminNoVideosYet}</p>
        )}
        {videos && videos.length > 0 && (
          <div className="space-y-2">
            {videos.map((video) => {
              const title = language === "vi" && video.titleVi ? video.titleVi : video.title;
              return (
                <div
                  key={video.id}
                  className="flex items-center justify-between gap-3 rounded-md border border-card-border p-3"
                  data-testid={`card-admin-video-${video.id}`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {isPlayableVideo(video.mimeType) ? (
                      <Video className="h-4 w-4 shrink-0 text-primary" />
                    ) : (
                      <FileText className="h-4 w-4 shrink-0 text-primary" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium">{title}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {t.adminForLabel}: {video.customerEmail} · {formatSize(video.sizeBytes)}
                      </p>
                    </div>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="shrink-0" data-testid={`button-delete-video-${video.id}`}>
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t.adminDeleteButton}</AlertDialogTitle>
                        <AlertDialogDescription>{t.adminDeleteConfirm}</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteVideo.mutate(video.id)} data-testid={`confirm-delete-video-${video.id}`}>
                          {t.adminDeleteButton}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

export default function SessionLibrary() {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const { customer } = useCustomer();
  const { isAdmin } = useAdmin();

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-8 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary/15">
          <Video className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-page-title">
            {t.sessionLibraryTitle}
          </h1>
          <p className="text-sm text-muted-foreground">{t.sessionLibrarySubtitle}</p>
        </div>
      </div>

      {isAdmin ? (
        <div className="space-y-6">
          <AdminLoginCard t={t} />
          <AdminSessionLibrary t={t} />
        </div>
      ) : customer ? (
        <ClientSessionLibrary t={t} />
      ) : (
        <div className="space-y-6">
          <Card className="p-8 text-center border-card-border" data-testid="text-session-library-signin-prompt">
            <LogIn className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">{t.sessionLibrarySignInPrompt}</p>
          </Card>
          <AdminLoginCard t={t} />
        </div>
      )}
    </div>
  );
}
