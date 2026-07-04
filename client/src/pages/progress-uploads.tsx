import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  UploadCloud,
  FileText,
  Video,
  Image as ImageIcon,
  Trash2,
  LogIn,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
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
import type { ProgressUpload } from "@shared/schema";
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

function fileIcon(mime: string) {
  if (mime.startsWith("video/")) return Video;
  if (mime.startsWith("image/")) return ImageIcon;
  return FileText;
}

function ClientProgressUploads({ t }: { t: ReturnType<typeof useTranslation> }) {
  const { customer, sessionToken } = useCustomer();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const { data: uploads, isLoading } = useQuery<ProgressUpload[]>({
    queryKey: ["/api/progress-uploads", customer?.email],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/progress-uploads/${customer!.email}`, undefined, {
        "x-session-token": sessionToken ?? "",
      });
      return res.json();
    },
    enabled: !!customer && !!sessionToken,
  });

  const upload = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error(t.progressUploadsSelectFileError);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("customerEmail", customer!.email);
      formData.append("note", note);
      const res = await apiUpload("/api/progress-uploads", formData, {
        "x-session-token": sessionToken ?? "",
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/progress-uploads", customer?.email] });
      toast({ title: t.progressUploadsUploadedToast });
      setNote("");
      setFile(null);
    },
    onError: (err: Error) => {
      toast({ title: err.message || t.progressUploadsUploadError, variant: "destructive" });
    },
  });

  return (
    <div className="space-y-6">
      <Card className="p-6 border-card-border">
        <h3 className="mb-4 text-sm font-semibold">{t.progressUploadsFormHeading}</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            upload.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="text-xs font-medium text-muted-foreground" htmlFor="progress-note">
              {t.progressUploadsNoteLabel}
            </label>
            <Textarea
              id="progress-note"
              className="mt-1.5 min-h-16 resize-none"
              placeholder={t.progressUploadsNotePlaceholder}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              data-testid="input-progress-note"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground" htmlFor="progress-file">
              {t.progressUploadsFileLabel}
            </label>
            <Input
              id="progress-file"
              type="file"
              className="mt-1.5"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              data-testid="input-progress-file"
            />
            <p className="mt-1 text-[11px] text-muted-foreground">{t.progressUploadsFileHint}</p>
          </div>
          <Button
            type="submit"
            disabled={upload.isPending || !file}
            data-testid="button-progress-upload-submit"
          >
            <UploadCloud className="mr-1.5 h-3.5 w-3.5" />
            {upload.isPending ? t.progressUploadsSubmittingButton : t.progressUploadsSubmitButton}
          </Button>
        </form>
      </Card>

      <Card className="p-6 border-card-border">
        <h3 className="mb-4 text-sm font-semibold">{t.progressUploadsHistoryHeading}</h3>
        {isLoading && (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}
        {!isLoading && (!uploads || uploads.length === 0) && (
          <p className="text-xs text-muted-foreground" data-testid="text-progress-uploads-empty">
            {t.progressUploadsEmpty}
          </p>
        )}
        {uploads && uploads.length > 0 && (
          <div className="space-y-3">
            {uploads.map((u) => {
              const Icon = fileIcon(u.mimeType);
              return (
                <div
                  key={u.id}
                  className="rounded-md border border-card-border p-3"
                  data-testid={`card-progress-upload-${u.id}`}
                >
                  <div className="flex items-start gap-2.5">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-xs font-medium">{u.originalName}</p>
                        {u.reviewed ? (
                          <Badge variant="secondary" className="gap-1" data-testid={`badge-reviewed-${u.id}`}>
                            <CheckCircle2 className="h-3 w-3" />
                            {t.progressUploadsReviewedBadge}
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="gap-1" data-testid={`badge-pending-${u.id}`}>
                            <Clock className="h-3 w-3" />
                            {t.progressUploadsPendingBadge}
                          </Badge>
                        )}
                      </div>
                      {u.note && <p className="mt-1 text-xs text-muted-foreground">{u.note}</p>}
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {formatDate(u.createdAt)} · {formatSize(u.sizeBytes)}
                      </p>
                      {u.therapistNote && (
                        <div className="mt-2 rounded-md bg-primary/10 p-2">
                          <p className="text-[11px] font-medium text-primary">
                            {t.progressUploadsTherapistNoteLabel}
                          </p>
                          <p className="text-xs">{u.therapistNote}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

function AdminReviewRow({
  u,
  t,
  adminToken,
}: {
  u: ProgressUpload;
  t: ReturnType<typeof useTranslation>;
  adminToken: string;
}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [reviewNote, setReviewNote] = useState(u.therapistNote ?? "");
  const Icon = fileIcon(u.mimeType);
  const fileUrl = `/api/progress-uploads/file/${u.id}?token=${encodeURIComponent(adminToken)}`;

  const markReviewed = useMutation({
    mutationFn: async () => {
      const res = await apiRequest(
        "PATCH",
        `/api/admin/progress-uploads/${u.id}`,
        { therapistNote: reviewNote },
        { "x-admin-token": adminToken },
      );
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/progress-uploads"] });
      toast({ title: t.adminReviewedToast });
    },
  });

  const deleteUpload = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/admin/progress-uploads/${u.id}`, undefined, {
        "x-admin-token": adminToken,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/progress-uploads"] });
      toast({ title: t.adminDeletedToast });
    },
  });

  return (
    <div className="rounded-md border border-card-border p-3" data-testid={`card-admin-progress-upload-${u.id}`}>
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium">{u.originalName}</p>
              <p className="text-[11px] text-muted-foreground">
                {t.adminForLabel}: {u.customerEmail} · {formatSize(u.sizeBytes)} · {formatDate(u.createdAt)}
              </p>
            </div>
            {u.reviewed ? (
              <Badge variant="secondary" className="gap-1 shrink-0" data-testid={`badge-admin-reviewed-${u.id}`}>
                <CheckCircle2 className="h-3 w-3" />
                {t.progressUploadsReviewedBadge}
              </Badge>
            ) : (
              <Badge variant="outline" className="gap-1 shrink-0" data-testid={`badge-admin-pending-${u.id}`}>
                <Clock className="h-3 w-3" />
                {t.progressUploadsPendingBadge}
              </Badge>
            )}
          </div>
          {u.note && <p className="mt-1.5 text-xs text-muted-foreground">{u.note}</p>}

          {u.mimeType.startsWith("video/") ? (
            <video controls className="mt-3 w-full max-h-64 rounded-md border border-card-border" src={fileUrl} />
          ) : u.mimeType.startsWith("image/") ? (
            <img src={fileUrl} alt={u.originalName} className="mt-3 max-h-64 rounded-md border border-card-border" />
          ) : (
            <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs text-primary underline">
              {u.originalName}
            </a>
          )}

          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="text-[11px] font-medium text-muted-foreground">
                {t.adminReviewNoteLabel}
              </label>
              <Textarea
                className="mt-1 min-h-12 resize-none text-xs"
                placeholder={t.adminReviewNotePlaceholder}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                data-testid={`input-review-note-${u.id}`}
              />
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => markReviewed.mutate()}
                disabled={markReviewed.isPending}
                data-testid={`button-mark-reviewed-${u.id}`}
              >
                {u.reviewed ? t.adminSaveReviewButton : t.adminMarkReviewedButton}
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" data-testid={`button-delete-upload-${u.id}`}>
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
                    <AlertDialogAction onClick={() => deleteUpload.mutate()} data-testid={`confirm-delete-upload-${u.id}`}>
                      {t.adminDeleteButton}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminProgressUploads({ t }: { t: ReturnType<typeof useTranslation> }) {
  const { adminToken } = useAdmin();

  const { data: uploads, isLoading } = useQuery<ProgressUpload[]>({
    queryKey: ["/api/admin/progress-uploads", adminToken],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/admin/progress-uploads", undefined, {
        "x-admin-token": adminToken ?? "",
      });
      return res.json();
    },
    enabled: !!adminToken,
  });

  return (
    <Card className="p-6 border-card-border">
      <h3 className="mb-4 text-sm font-semibold">{t.adminProgressUploadsHeading}</h3>
      {isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      )}
      {!isLoading && (!uploads || uploads.length === 0) && (
        <p className="text-xs text-muted-foreground" data-testid="text-admin-no-progress-uploads">
          {t.adminNoProgressUploads}
        </p>
      )}
      {uploads && uploads.length > 0 && (
        <div className="space-y-3">
          {uploads.map((u) => (
            <AdminReviewRow key={u.id} u={u} t={t} adminToken={adminToken ?? ""} />
          ))}
        </div>
      )}
    </Card>
  );
}

export default function ProgressUploads() {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const { customer } = useCustomer();
  const { isAdmin } = useAdmin();

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-8 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary/15">
          <UploadCloud className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-semibold tracking-tight" data-testid="text-page-title">
            {t.progressUploadsTitle}
          </h1>
          <p className="text-sm text-muted-foreground">{t.progressUploadsSubtitle}</p>
        </div>
      </div>

      {isAdmin ? (
        <div className="space-y-6">
          <AdminLoginCard t={t} />
          <AdminProgressUploads t={t} />
        </div>
      ) : customer ? (
        <ClientProgressUploads t={t} />
      ) : (
        <div className="space-y-6">
          <Card className="p-8 text-center border-card-border" data-testid="text-progress-uploads-signin-prompt">
            <LogIn className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">{t.progressUploadsSignInPrompt}</p>
          </Card>
          <AdminLoginCard t={t} />
        </div>
      )}
    </div>
  );
}
