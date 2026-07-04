import type { Express } from "express";
import { createServer } from 'node:http';
import type { Server } from 'node:http';
import { randomBytes } from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import multer from "multer";
import Anthropic from "@anthropic-ai/sdk";
import { storage } from "./storage";
import { MASTER_SYSTEM_PROMPT } from "./master-knowledge";
import {
  insertJournalEntrySchema,
  insertPracticeSessionSchema,
  insertMicroAuditSchema,
  insertStressAssessmentSchema,
  insertCustomerSchema,
  updateCustomerSchema,
  insertCommunityQuestionSchema,
  insertCommunityAnswerSchema,
  insertChatMessageSchema,
  insertTeamMessageSchema,
  insertBookingSchema,
  insertCourseApplicationSchema,
} from "@shared/schema";

// ------------------------------------------------------------
// File uploads (Session Library + Progress Uploads)
// Stored on local disk under uploads/ — best-effort preserved across
// redeploys, but NOT durable production storage. Migrate to Supabase/S3
// before relying on this with real client data long-term.
// ------------------------------------------------------------
const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const MAX_UPLOAD_BYTES = 100 * 1024 * 1024; // ~100MB

const ALLOWED_UPLOAD_MIME_PREFIXES = ["video/", "image/", "application/pdf"];
const ALLOWED_UPLOAD_MIME_EXACT = new Set([
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
]);

function isAllowedUploadMime(mime: string): boolean {
  return (
    ALLOWED_UPLOAD_MIME_PREFIXES.some((prefix) => mime.startsWith(prefix)) ||
    ALLOWED_UPLOAD_MIME_EXACT.has(mime)
  );
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const unique = `${Date.now()}-${randomBytes(6).toString("hex")}`;
      const ext = path.extname(file.originalname).slice(0, 20);
      cb(null, `${unique}${ext}`);
    },
  }),
  limits: { fileSize: MAX_UPLOAD_BYTES },
  fileFilter: (_req, file, cb) => {
    if (!isAllowedUploadMime(file.mimetype)) {
      cb(new Error("Unsupported file type. Please upload a video, image, PDF, or document."));
      return;
    }
    cb(null, true);
  },
});

function handleUploadError(err: unknown, res: any): boolean {
  if (!err) return false;
  const message = err instanceof Error ? err.message : "Upload failed";
  const isSizeError = message.includes("File too large") || (err as any)?.code === "LIMIT_FILE_SIZE";
  res.status(isSizeError ? 413 : 400).json({
    error: isSizeError ? "File exceeds the 100MB limit." : message,
  });
  return true;
}

// In the published (production) environment, the Anthropic key is proxied in via
// custom credentials as CUSTOM_CRED_API_ANTHROPIC_COM_URL / _TOKEN env vars.
// In the dev sandbox preview, the platform's own key is available directly.
// Fall back gracefully between the two so "Chat with Master" works in both.
function getAnthropicClient(): Anthropic {
  const proxyUrl = process.env.CUSTOM_CRED_API_ANTHROPIC_COM_URL;
  const proxyToken = process.env.CUSTOM_CRED_API_ANTHROPIC_COM_TOKEN;
  if (proxyUrl && proxyToken) {
    return new Anthropic({ baseURL: proxyUrl, apiKey: proxyToken });
  }
  return new Anthropic();
}

function generateToken(): string {
  return randomBytes(24).toString("hex");
}

function generateOrderRef(): string {
  const rand = randomBytes(4).toString("hex").toUpperCase();
  return `KT-${rand}`;
}

function generateApplicationRef(): string {
  const rand = randomBytes(4).toString("hex").toUpperCase();
  return `KTS-${rand}`;
}

// Shared-secret guard for internal/admin endpoints not meant for public access.
// Pass the secret as `x-admin-token` header or `?token=` query param.
function requireAdminToken(req: any, res: any): boolean {
  const expected = process.env.ADMIN_API_TOKEN;
  if (!expected) {
    // Fail closed: if no token is configured, block access rather than allow it silently.
    res.status(503).json({ error: "Admin endpoint not configured" });
    return false;
  }
  const provided = req.get("x-admin-token") || req.query.token;
  if (provided !== expected) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Journal entries
  // NOTE: Journaling is intentionally anonymous/open in this app today (no
  // login required to write or read reflections — matches existing product
  // behavior). Entries have no per-customer owner field in the schema, so
  // they cannot be scoped to a specific logged-in user without a schema
  // migration (adding a customerEmail column) and a UX decision about
  // whether journaling should require login going forward. Flagged as a
  // follow-up rather than changed here to avoid breaking the anonymous
  // journaling feature as currently designed.
  app.get("/api/journal", async (_req, res) => {
    const entries = await storage.getJournalEntries();
    res.json(entries);
  });

  app.post("/api/journal", async (req, res) => {
    const parsed = insertJournalEntrySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const entry = await storage.createJournalEntry(parsed.data);
    res.status(201).json(entry);
  });

  app.delete("/api/journal/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    await storage.deleteJournalEntry(id);
    res.status(204).end();
  });

  // Practice sessions
  app.get("/api/practice-sessions", async (_req, res) => {
    const sessions = await storage.getPracticeSessions();
    res.json(sessions);
  });

  app.post("/api/practice-sessions", async (req, res) => {
    const parsed = insertPracticeSessionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const session = await storage.createPracticeSession(parsed.data);
    res.status(201).json(session);
  });

  // 5-Body Micro-Audit
  app.get("/api/micro-audits", async (_req, res) => {
    const audits = await storage.getMicroAudits();
    res.json(audits);
  });

  app.post("/api/micro-audits", async (req, res) => {
    const parsed = insertMicroAuditSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const audit = await storage.createMicroAudit(parsed.data);
    res.status(201).json(audit);
  });

  // Five Body Stress Assessment
  app.get("/api/stress-assessments", async (_req, res) => {
    const assessments = await storage.getStressAssessments();
    res.json(assessments);
  });

  app.post("/api/stress-assessments", async (req, res) => {
    const parsed = insertStressAssessmentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const assessment = await storage.createStressAssessment(parsed.data);
    res.status(201).json(assessment);
  });

  // ============================================================
  // AUTH — email magic-link (simulated: token returned directly
  // instead of emailed, since no email connector is wired up yet)
  // ============================================================
  app.post("/api/auth/request-link", async (req, res) => {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return res.status(400).json({ error: "Valid email required" });
    }
    const token = generateToken();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 15).toISOString(); // 15 min to click the link
    await storage.createLoginToken({ email, token, used: false, expiresAt });
    // NOTE: In production this token would be emailed as a magic link.
    // For this preview, we return it directly so the flow is testable end-to-end.
    res.status(201).json({ token, expiresAt });
  });

  app.post("/api/auth/verify", async (req, res) => {
    const token = String(req.body?.token ?? "");
    const loginToken = await storage.getLoginToken(token);
    if (!loginToken) return res.status(404).json({ error: "Invalid link" });
    if (loginToken.used) return res.status(400).json({ error: "Link already used" });
    if (new Date(loginToken.expiresAt).getTime() < Date.now()) {
      return res.status(400).json({ error: "Link expired" });
    }
    // Extend this same token into a session credential (7 days) instead of
    // invalidating it, so the client can present it on subsequent requests
    // to prove ownership of the account without a separate sessions table.
    const sessionExpiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString();
    await storage.markLoginTokenUsed(loginToken.id, sessionExpiresAt);
    let customer = await storage.getCustomerByEmail(loginToken.email);
    if (!customer) {
      customer = await storage.createCustomer({
        email: loginToken.email,
        name: "",
        bio: "",
        homeCity: "",
        focusPillar: "",
      });
    }
    res.json({ customer, sessionToken: token });
  });

  // Verifies the caller presents a valid, unexpired session token that was
  // issued to the given email via the magic-link flow. Prevents anyone who
  // simply knows/guesses an email from reading that customer's data.
  async function requireOwnSession(req: any, res: any, email: string): Promise<boolean> {
    const sessionToken = req.get("x-session-token") || req.query.sessionToken;
    if (!sessionToken || typeof sessionToken !== "string") {
      res.status(401).json({ error: "Missing session token" });
      return false;
    }
    const loginToken = await storage.getLoginToken(sessionToken);
    if (!loginToken || !loginToken.used) {
      res.status(401).json({ error: "Invalid session" });
      return false;
    }
    if (loginToken.email.toLowerCase() !== email.toLowerCase()) {
      res.status(403).json({ error: "Session does not match requested account" });
      return false;
    }
    if (new Date(loginToken.expiresAt).getTime() < Date.now()) {
      res.status(401).json({ error: "Session expired, please log in again" });
      return false;
    }
    return true;
  }

  app.get("/api/customers/:email", async (req, res) => {
    const email = req.params.email.toLowerCase();
    if (!(await requireOwnSession(req, res, email))) return;
    const customer = await storage.getCustomerByEmail(email);
    if (!customer) return res.status(404).json({ error: "Not found" });
    res.json(customer);
  });

  app.patch("/api/customers/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const existing = await storage.getCustomerById(id);
    if (!existing) return res.status(404).json({ error: "Not found" });
    if (!(await requireOwnSession(req, res, existing.email))) return;
    const parsed = updateCustomerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const customer = await storage.updateCustomer(id, parsed.data);
    res.json(customer);
  });

  // Profile activity summary (journal + sessions + audits + assessments + bookings tied loosely by email for bookings)
  app.get("/api/customers/:email/activity", async (req, res) => {
    const email = req.params.email.toLowerCase();
    if (!(await requireOwnSession(req, res, email))) return;
    const [journal, sessions, audits, bookings, courseApplications] = await Promise.all([
      storage.getJournalEntries(),
      storage.getPracticeSessions(),
      storage.getMicroAudits(),
      storage.getBookingsByEmail(email),
      storage.getCourseApplicationsByEmail(email),
    ]);
    res.json({
      journalCount: journal.length,
      sessionsCount: sessions.length,
      auditsCount: audits.length,
      bookings,
      courseApplications,
    });
  });

  // ============================================================
  // Q&A — curated FAQ + community
  // ============================================================
  app.get("/api/faqs", async (_req, res) => {
    const faqs = await storage.getFaqs();
    res.json(faqs);
  });

  // Admin: combined inbox of pending community questions and unreviewed progress
  // uploads — used by the daily community-support digest.
  // Optional ?since=ISO_DATE query param filters to items created on/after that date.
  app.get("/api/admin/community-inbox-summary", async (req, res) => {
    if (!requireAdminToken(req, res)) return;
    const since = typeof req.query.since === "string" ? new Date(req.query.since) : null;

    const [allQuestions, allUploads] = await Promise.all([
      storage.getCommunityQuestions(),
      storage.getAllProgressUploads(),
    ]);

    const pendingQuestions = allQuestions
      .filter((q) => q.status !== "answered")
      .filter((q) => (since ? new Date(q.createdAt) >= since : true))
      .map((q) => ({
        id: q.id,
        authorName: q.authorName,
        authorEmail: q.authorEmail,
        title: q.title,
        body: q.body,
        pillarId: q.pillarId,
        status: q.status,
        createdAt: q.createdAt,
      }));

    const pendingUploads = allUploads
      .filter((u) => !u.reviewed)
      .filter((u) => (since ? new Date(u.createdAt) >= since : true))
      .map((u) => ({
        id: u.id,
        customerEmail: u.customerEmail,
        note: u.note,
        originalName: u.originalName,
        mimeType: u.mimeType,
        sizeBytes: u.sizeBytes,
        createdAt: u.createdAt,
      }));

    res.json({
      generatedAt: new Date().toISOString(),
      since: since ? since.toISOString() : null,
      pendingQuestionsCount: pendingQuestions.length,
      pendingUploadsCount: pendingUploads.length,
      pendingQuestions,
      pendingUploads,
    });
  });

  app.get("/api/community-questions", async (_req, res) => {
    const questions = await storage.getCommunityQuestions();
    res.json(questions);
  });

  app.post("/api/community-questions", async (req, res) => {
    const parsed = insertCommunityQuestionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const question = await storage.createCommunityQuestion(parsed.data);
    res.status(201).json(question);
  });

  app.get("/api/community-questions/:id/answers", async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const answers = await storage.getCommunityAnswers(id);
    res.json(answers);
  });

  app.post("/api/community-questions/:id/answers", async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const parsed = insertCommunityAnswerSchema.safeParse({ ...req.body, questionId: id });
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const answer = await storage.createCommunityAnswer(parsed.data);
    res.status(201).json(answer);
  });

  // ============================================================
  // CHAT WITH MASTER — AI chat + escalation inbox
  // ============================================================
  app.post("/api/chat/conversations", async (req, res) => {
    const customerEmail = String(req.body?.customerEmail ?? "");
    const customerName = String(req.body?.customerName ?? "");
    const conversation = await storage.createChatConversation(customerEmail, customerName);
    res.status(201).json(conversation);
  });

  app.get("/api/chat/conversations/:id/messages", async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const conversation = await storage.getChatConversationById(id);
    if (!conversation) return res.status(404).json({ error: "Not found" });
    if (!(await requireOwnSession(req, res, conversation.customerEmail))) return;
    const messages = await storage.getChatMessages(id);
    res.json(messages);
  });

  app.post("/api/chat/conversations/:id/messages", async (req, res) => {
    const conversationId = Number(req.params.id);
    if (Number.isNaN(conversationId)) return res.status(400).json({ error: "Invalid id" });
    const conversation = await storage.getChatConversationById(conversationId);
    if (!conversation) return res.status(404).json({ error: "Not found" });
    if (!(await requireOwnSession(req, res, conversation.customerEmail))) return;

    const parsed = insertChatMessageSchema.safeParse({
      conversationId,
      role: "user",
      content: req.body?.content,
    });
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    await storage.createChatMessage(parsed.data);

    const history = await storage.getChatMessages(conversationId);

    try {
      const anthropic = getAnthropicClient();
      const response = await anthropic.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 700,
        system: MASTER_SYSTEM_PROMPT,
        messages: history.map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.content,
        })),
      });
      const textBlock = response.content.find((b) => b.type === "text");
      const replyText = textBlock && textBlock.type === "text" ? textBlock.text : "";
      const assistantMessage = await storage.createChatMessage({
        conversationId,
        role: "assistant",
        content: replyText || "I'm here with you — could you say a little more about what you're experiencing?",
      });
      res.status(201).json(assistantMessage);
    } catch (err) {
      console.error("Chat AI error:", err);
      res.status(500).json({ error: "The Master's AI guide is unavailable right now. Please try again or message the team directly." });
    }
  });

  app.post("/api/chat/team-messages", async (req, res) => {
    const parsed = insertTeamMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const message = await storage.createTeamMessage(parsed.data);
    res.status(201).json(message);
  });

  // ============================================================
  // RETREATS & COURSES — offerings + booking with mock checkout
  // ============================================================
  app.get("/api/offerings", async (_req, res) => {
    const offerings = await storage.getOfferings();
    res.json(offerings);
  });

  app.get("/api/offerings/:slug", async (req, res) => {
    const offering = await storage.getOfferingBySlug(req.params.slug);
    if (!offering) return res.status(404).json({ error: "Not found" });
    res.json(offering);
  });

  app.post("/api/bookings", async (req, res) => {
    const parsed = insertBookingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const seats = parsed.data.seats ?? 1;
    const booking = await storage.createBooking({
      ...parsed.data,
      seats,
      paymentStatus: "paid",
      orderRef: generateOrderRef(),
      createdAt: new Date().toISOString(),
    });
    await storage.incrementSeatsTaken(parsed.data.offeringId, seats);
    res.status(201).json(booking);
  });

  app.get("/api/bookings/:email", async (req, res) => {
    const email = req.params.email.toLowerCase();
    if (!(await requireOwnSession(req, res, email))) return;
    const bookings = await storage.getBookingsByEmail(email);
    res.json(bookings);
  });

  // Admin: booking summary per offering — used by the weekly booking dashboard sync.
  // Optional ?since=ISO_DATE query param filters "new" bookings/enrollments to that date forward.
  app.get("/api/admin/booking-summary", async (req, res) => {
    if (!requireAdminToken(req, res)) return;
    const [allOfferings, allBookings] = await Promise.all([
      storage.getOfferings(),
      storage.getAllBookings(),
    ]);
    const since = typeof req.query.since === "string" ? new Date(req.query.since) : null;
    const summary = allOfferings.map((offering) => {
      const offeringBookings = allBookings.filter((b) => b.offeringId === offering.id);
      const newBookings = since
        ? offeringBookings.filter((b) => new Date(b.createdAt) >= since)
        : offeringBookings;
      const newSeats = newBookings.reduce((sum, b) => sum + b.seats, 0);
      const newRevenueCents = newBookings.reduce((sum, b) => sum + b.totalCents, 0);
      return {
        offeringId: offering.id,
        slug: offering.slug,
        type: offering.type,
        title: offering.title,
        startDate: offering.startDate,
        capacity: offering.capacity,
        seatsTaken: offering.seatsTaken,
        seatsRemaining: Math.max(0, offering.capacity - offering.seatsTaken),
        percentFull: offering.capacity > 0 ? Math.round((offering.seatsTaken / offering.capacity) * 100) : 0,
        newBookingsCount: newBookings.length,
        newSeats,
        newRevenueCents,
        currency: offering.currency,
        totalBookingsCount: offeringBookings.length,
      };
    });
    res.json({ generatedAt: new Date().toISOString(), since: since ? since.toISOString() : null, offerings: summary });
  });

  // ============================================================
  // KHÍ TÂM SCHOOL — 3-Year Course Registration (application-only admissions)
  // ============================================================
  app.post("/api/course-applications", async (req, res) => {
    const parsed = insertCourseApplicationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const application = await storage.createCourseApplication({
      ...parsed.data,
      applicantEmail: parsed.data.applicantEmail.toLowerCase(),
      referenceCode: generateApplicationRef(),
      createdAt: new Date().toISOString(),
    });
    res.status(201).json(application);
  });

  app.get("/api/course-applications/:email", async (req, res) => {
    const email = req.params.email.toLowerCase();
    if (!(await requireOwnSession(req, res, email))) return;
    const applications = await storage.getCourseApplicationsByEmail(email);
    res.json(applications);
  });

  // ============================================================
  // SESSION LIBRARY — therapist uploads videos/files for a specific client
  // ============================================================

  // Admin: upload a video/file for a client
  app.post("/api/admin/session-videos", (req, res) => {
    if (!requireAdminToken(req, res)) return;
    upload.single("file")(req, res, async (err) => {
      if (handleUploadError(err, res)) return;
      if (!req.file) return res.status(400).json({ error: "No file provided" });
      const customerEmail = String(req.body?.customerEmail ?? "").trim().toLowerCase();
      const title = String(req.body?.title ?? "").trim();
      if (!customerEmail || !title) {
        fs.unlink(req.file.path, () => {});
        return res.status(400).json({ error: "customerEmail and title are required" });
      }
      const video = await storage.createSessionVideo({
        customerEmail,
        title,
        titleVi: String(req.body?.titleVi ?? ""),
        description: String(req.body?.description ?? ""),
        descriptionVi: String(req.body?.descriptionVi ?? ""),
        fileName: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
      });
      res.status(201).json(video);
    });
  });

  // Admin: view all session videos across all clients
  app.get("/api/admin/session-videos", async (req, res) => {
    if (!requireAdminToken(req, res)) return;
    const videos = await storage.getAllSessionVideos();
    res.json(videos);
  });

  // Admin: delete a session video
  app.delete("/api/admin/session-videos/:id", async (req, res) => {
    if (!requireAdminToken(req, res)) return;
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const video = await storage.getSessionVideoById(id);
    if (!video) return res.status(404).json({ error: "Not found" });
    await storage.deleteSessionVideo(id);
    fs.unlink(path.join(UPLOADS_DIR, video.fileName), () => {});
    res.status(204).end();
  });

  // Client: view their own session videos
  app.get("/api/session-videos/:email", async (req, res) => {
    const email = req.params.email.toLowerCase();
    if (!(await requireOwnSession(req, res, email))) return;
    const videos = await storage.getSessionVideosByEmail(email);
    res.json(videos);
  });

  // Download/stream a session video — gated to admin OR the owning client's session
  app.get("/api/session-videos/file/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const video = await storage.getSessionVideoById(id);
    if (!video) return res.status(404).json({ error: "Not found" });

    const expected = process.env.ADMIN_API_TOKEN;
    const providedAdminToken = req.get("x-admin-token") || req.query.token;
    const isAdmin = !!expected && providedAdminToken === expected;
    if (!isAdmin) {
      if (!(await requireOwnSession(req, res, video.customerEmail))) return;
    }

    const filePath = path.join(UPLOADS_DIR, video.fileName);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: "File missing on server" });
    res.setHeader("Content-Type", video.mimeType);
    res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(video.originalName)}"`);
    fs.createReadStream(filePath).pipe(res);
  });

  // ============================================================
  // PROGRESS UPLOADS — client uploads videos/files/photos for therapist review
  // ============================================================

  // Client: upload a progress file (photo/video/document)
  app.post("/api/progress-uploads", (req, res) => {
    upload.single("file")(req, res, async (err) => {
      if (handleUploadError(err, res)) return;
      if (!req.file) return res.status(400).json({ error: "No file provided" });
      const customerEmail = String(req.body?.customerEmail ?? "").trim().toLowerCase();
      if (!customerEmail) {
        fs.unlink(req.file.path, () => {});
        return res.status(400).json({ error: "customerEmail is required" });
      }
      if (!(await requireOwnSession(req, res, customerEmail))) {
        fs.unlink(req.file.path, () => {});
        return;
      }
      const uploadRecord = await storage.createProgressUpload({
        customerEmail,
        note: String(req.body?.note ?? ""),
        fileName: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
      });
      res.status(201).json(uploadRecord);
    });
  });

  // Client: view their own progress uploads
  app.get("/api/progress-uploads/:email", async (req, res) => {
    const email = req.params.email.toLowerCase();
    if (!(await requireOwnSession(req, res, email))) return;
    const uploads = await storage.getProgressUploadsByEmail(email);
    res.json(uploads);
  });

  // Admin: view all clients' progress uploads
  app.get("/api/admin/progress-uploads", async (req, res) => {
    if (!requireAdminToken(req, res)) return;
    const uploads = await storage.getAllProgressUploads();
    res.json(uploads);
  });

  // Admin: mark a progress upload reviewed, optionally with a note back to the client
  app.patch("/api/admin/progress-uploads/:id", async (req, res) => {
    if (!requireAdminToken(req, res)) return;
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const existing = await storage.getProgressUploadById(id);
    if (!existing) return res.status(404).json({ error: "Not found" });
    const therapistNote = String(req.body?.therapistNote ?? "");
    const updated = await storage.markProgressUploadReviewed(id, therapistNote);
    res.json(updated);
  });

  // Admin: delete a progress upload
  app.delete("/api/admin/progress-uploads/:id", async (req, res) => {
    if (!requireAdminToken(req, res)) return;
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const uploadRecord = await storage.getProgressUploadById(id);
    if (!uploadRecord) return res.status(404).json({ error: "Not found" });
    await storage.deleteProgressUpload(id);
    fs.unlink(path.join(UPLOADS_DIR, uploadRecord.fileName), () => {});
    res.status(204).end();
  });

  // Download/stream a progress upload — gated to admin OR the owning client's session
  app.get("/api/progress-uploads/file/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const uploadRecord = await storage.getProgressUploadById(id);
    if (!uploadRecord) return res.status(404).json({ error: "Not found" });

    const expected = process.env.ADMIN_API_TOKEN;
    const providedAdminToken = req.get("x-admin-token") || req.query.token;
    const isAdmin = !!expected && providedAdminToken === expected;
    if (!isAdmin) {
      if (!(await requireOwnSession(req, res, uploadRecord.customerEmail))) return;
    }

    const filePath = path.join(UPLOADS_DIR, uploadRecord.fileName);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: "File missing on server" });
    res.setHeader("Content-Type", uploadRecord.mimeType);
    res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(uploadRecord.originalName)}"`);
    fs.createReadStream(filePath).pipe(res);
  });

  // Admin: list all clients who have any activity (videos, uploads, bookings) — used to populate the admin client picker
  app.get("/api/admin/clients", async (req, res) => {
    if (!requireAdminToken(req, res)) return;
    const [allBookings, allVideos, allUploads] = await Promise.all([
      storage.getAllBookings(),
      storage.getAllSessionVideos(),
      storage.getAllProgressUploads(),
    ]);
    const emails = new Set<string>();
    allBookings.forEach((b) => emails.add(b.customerEmail.toLowerCase()));
    allVideos.forEach((v) => emails.add(v.customerEmail.toLowerCase()));
    allUploads.forEach((u) => emails.add(u.customerEmail.toLowerCase()));
    const clients = await Promise.all(
      Array.from(emails).map(async (email) => {
        const customer = await storage.getCustomerByEmail(email);
        return { email, name: customer?.name ?? "" };
      })
    );
    clients.sort((a, b) => a.email.localeCompare(b.email));
    res.json(clients);
  });

  return httpServer;
}
