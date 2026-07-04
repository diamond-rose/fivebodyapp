import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Journal entries — free-form reflections tied optionally to a pillar
export const journalEntries = sqliteTable("journal_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  pillarId: text("pillar_id").notNull(), // e.g. "awareness" | "connection" | "insight" | "purpose" | "neuroelasticity"
  mood: text("mood").notNull(), // emoji/label
  content: text("content").notNull(),
  createdAt: text("created_at").notNull(), // ISO string, set client-side
});

export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({
  id: true,
});

export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;

// Practice sessions — logs of completed guided practices (postures, breathwork, micro-audit)
export const practiceSessions = sqliteTable("practice_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  pillarId: text("pillar_id").notNull(),
  practiceId: text("practice_id").notNull(), // e.g. "thuc-1", "purifying-breath", "micro-audit"
  practiceName: text("practice_name").notNull(),
  durationMinutes: integer("duration_minutes").notNull().default(0),
  completedAt: text("completed_at").notNull(), // ISO string
});

export const insertPracticeSessionSchema = createInsertSchema(practiceSessions).omit({
  id: true,
});

export type InsertPracticeSession = z.infer<typeof insertPracticeSessionSchema>;
export type PracticeSession = typeof practiceSessions.$inferSelect;

// 5-Body Micro-Audit results — quick daily self-scan across the five bodies
export const microAudits = sqliteTable("micro_audits", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  physicalScore: integer("physical_score").notNull(), // 1-5
  energyScore: integer("energy_score").notNull(),
  emotionalScore: integer("emotional_score").notNull(),
  mentalScore: integer("mental_score").notNull(),
  spiritualScore: integer("spiritual_score").notNull(),
  note: text("note").notNull().default(""),
  createdAt: text("created_at").notNull(),
});

export const insertMicroAuditSchema = createInsertSchema(microAudits).omit({
  id: true,
});

export type InsertMicroAudit = z.infer<typeof insertMicroAuditSchema>;
export type MicroAudit = typeof microAudits.$inferSelect;

// Five Body Stress Assessment results — the 25-question diagnostic quiz
export const stressAssessments = sqliteTable("stress_assessments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().default(""),
  email: text("email").notNull().default(""),
  physicalScore: integer("physical_score").notNull(), // 0-100
  energyScore: integer("energy_score").notNull(),
  emotionalScore: integer("emotional_score").notNull(),
  mentalScore: integer("mental_score").notNull(),
  spiritualScore: integer("spiritual_score").notNull(),
  overallScore: integer("overall_score").notNull(),
  answers: text("answers").notNull(), // JSON string: { [questionId]: 1-5 }
  createdAt: text("created_at").notNull(),
});

export const insertStressAssessmentSchema = createInsertSchema(stressAssessments).omit({
  id: true,
});

export type InsertStressAssessment = z.infer<typeof insertStressAssessmentSchema>;
export type StressAssessment = typeof stressAssessments.$inferSelect;

// ============================================================
// CUSTOMER ACCOUNTS — email magic-link style (no password)
// ============================================================
export const customers = sqliteTable("customers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull().default(""),
  bio: text("bio").notNull().default(""),
  homeCity: text("home_city").notNull().default(""),
  focusPillar: text("focus_pillar").notNull().default(""), // preferred starting pillar
  createdAt: text("created_at").notNull(),
});

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  createdAt: true,
});
export const updateCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  email: true,
  createdAt: true,
});

export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type UpdateCustomer = z.infer<typeof updateCustomerSchema>;
export type Customer = typeof customers.$inferSelect;

// Login tokens — simulated magic link (in production this token would be emailed, not shown in UI)
export const loginTokens = sqliteTable("login_tokens", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull(),
  token: text("token").notNull().unique(),
  used: integer("used", { mode: "boolean" }).notNull().default(false),
  expiresAt: text("expires_at").notNull(),
  createdAt: text("created_at").notNull(),
});

export const insertLoginTokenSchema = createInsertSchema(loginTokens).omit({
  id: true,
  createdAt: true,
});
export type InsertLoginToken = z.infer<typeof insertLoginTokenSchema>;
export type LoginToken = typeof loginTokens.$inferSelect;

// ============================================================
// Q&A — curated FAQ + community questions/answers
// ============================================================
export const faqs = sqliteTable("faqs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  topic: text("topic").notNull(), // e.g. "method" | "practice" | "retreats" | "account"
  question: text("question").notNull(),
  questionVi: text("question_vi").notNull(),
  answer: text("answer").notNull(),
  answerVi: text("answer_vi").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export type Faq = typeof faqs.$inferSelect;

export const communityQuestions = sqliteTable("community_questions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  authorName: text("author_name").notNull(),
  authorEmail: text("author_email").notNull().default(""),
  title: text("title").notNull(),
  body: text("body").notNull(),
  pillarId: text("pillar_id").notNull().default(""),
  status: text("status").notNull().default("open"), // "open" | "answered"
  createdAt: text("created_at").notNull(),
});

export const insertCommunityQuestionSchema = createInsertSchema(communityQuestions).omit({
  id: true,
  status: true,
  createdAt: true,
});
export type InsertCommunityQuestion = z.infer<typeof insertCommunityQuestionSchema>;
export type CommunityQuestion = typeof communityQuestions.$inferSelect;

export const communityAnswers = sqliteTable("community_answers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  questionId: integer("question_id").notNull(),
  authorName: text("author_name").notNull(),
  isMaster: integer("is_master", { mode: "boolean" }).notNull().default(false),
  body: text("body").notNull(),
  createdAt: text("created_at").notNull(),
});

export const insertCommunityAnswerSchema = createInsertSchema(communityAnswers).omit({
  id: true,
  createdAt: true,
});
export type InsertCommunityAnswer = z.infer<typeof insertCommunityAnswerSchema>;
export type CommunityAnswer = typeof communityAnswers.$inferSelect;

// ============================================================
// CHAT WITH MASTER — AI chat (grounded) + escalation inbox
// ============================================================
export const chatConversations = sqliteTable("chat_conversations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  customerEmail: text("customer_email").notNull().default(""),
  customerName: text("customer_name").notNull().default(""),
  createdAt: text("created_at").notNull(),
});

export type ChatConversation = typeof chatConversations.$inferSelect;

export const chatMessages = sqliteTable("chat_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  conversationId: integer("conversation_id").notNull(),
  role: text("role").notNull(), // "user" | "assistant"
  content: text("content").notNull(),
  createdAt: text("created_at").notNull(),
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

// Escalated messages to the real Khí Tâm Therapy team (async inbox)
export const teamMessages = sqliteTable("team_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("open"), // "open" | "answered"
  createdAt: text("created_at").notNull(),
});

export const insertTeamMessageSchema = createInsertSchema(teamMessages).omit({
  id: true,
  status: true,
  createdAt: true,
});
export type InsertTeamMessage = z.infer<typeof insertTeamMessageSchema>;
export type TeamMessage = typeof teamMessages.$inferSelect;

// ============================================================
// RETREATS & COURSES — offerings + bookings (with mock checkout)
// ============================================================
export const offerings = sqliteTable("offerings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  type: text("type").notNull(), // "retreat" | "course"
  title: text("title").notNull(),
  titleVi: text("title_vi").notNull(),
  summary: text("summary").notNull(),
  summaryVi: text("summary_vi").notNull(),
  description: text("description").notNull(),
  descriptionVi: text("description_vi").notNull(),
  location: text("location").notNull().default(""),
  locationVi: text("location_vi").notNull().default(""),
  startDate: text("start_date").notNull().default(""),
  endDate: text("end_date").notNull().default(""),
  durationLabel: text("duration_label").notNull().default(""), // e.g. "3-Day Retreat" / "6-Week Course"
  durationLabelVi: text("duration_label_vi").notNull().default(""),
  priceCents: integer("price_cents").notNull(),
  currency: text("currency").notNull().default("GBP"),
  capacity: integer("capacity").notNull().default(0),
  seatsTaken: integer("seats_taken").notNull().default(0),
  pillarId: text("pillar_id").notNull().default(""),
  highlights: text("highlights").notNull().default("[]"), // JSON string array
  highlightsVi: text("highlights_vi").notNull().default("[]"),
});

export type Offering = typeof offerings.$inferSelect;

export const bookings = sqliteTable("bookings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  offeringId: integer("offering_id").notNull(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  seats: integer("seats").notNull().default(1),
  totalCents: integer("total_cents").notNull(),
  currency: text("currency").notNull().default("GBP"),
  paymentStatus: text("payment_status").notNull().default("paid"), // simulated card checkout — "paid"
  cardBrand: text("card_brand").notNull().default(""),
  cardLast4: text("card_last4").notNull().default(""),
  orderRef: text("order_ref").notNull(),
  createdAt: text("created_at").notNull(),
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  paymentStatus: true,
  orderRef: true,
  createdAt: true,
});
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;

// ============================================================
// KHÍ TÂM SCHOOL — 3-Year Course Registration (application-only admissions)
// ============================================================
export const courseApplications = sqliteTable("course_applications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  applicantName: text("applicant_name").notNull(),
  applicantEmail: text("applicant_email").notNull(),
  phone: text("phone").notNull().default(""),
  track: text("track").notNull(), // "local_residential" | "vietnam_asia" | "global_flyin"
  paymentPlan: text("payment_plan").notNull(), // "pay_in_full" | "monthly" | "stage_by_stage"
  careerGoals: text("career_goals").notNull(), // Career Goal Audit — motivation / goals
  professionalBackground: text("professional_background").notNull().default(""),
  yogaCertification: text("yoga_certification").notNull().default("none"), // "none" | "rys_200" | "rys_500"
  status: text("status").notNull().default("submitted"), // "submitted" | "interview_scheduled" | "accepted" | "declined"
  referenceCode: text("reference_code").notNull(),
  createdAt: text("created_at").notNull(),
});

export const insertCourseApplicationSchema = createInsertSchema(courseApplications).omit({
  id: true,
  status: true,
  referenceCode: true,
  createdAt: true,
});
export type InsertCourseApplication = z.infer<typeof insertCourseApplicationSchema>;
export type CourseApplication = typeof courseApplications.$inferSelect;

// ============================================================
// SESSION LIBRARY — therapist uploads videos/files for a specific client
// ============================================================
export const sessionVideos = sqliteTable("session_videos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  customerEmail: text("customer_email").notNull(), // owner — the client who can view this
  title: text("title").notNull(),
  titleVi: text("title_vi").notNull().default(""),
  description: text("description").notNull().default(""),
  descriptionVi: text("description_vi").notNull().default(""),
  fileName: text("file_name").notNull(), // stored filename on disk (uploads/)
  originalName: text("original_name").notNull(), // filename as uploaded
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  createdAt: text("created_at").notNull(),
});

export type SessionVideo = typeof sessionVideos.$inferSelect;

// ============================================================
// PROGRESS UPLOADS — client uploads videos/files/photos for therapist review
// ============================================================
export const progressUploads = sqliteTable("progress_uploads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  customerEmail: text("customer_email").notNull(), // owner — the client who uploaded this
  note: text("note").notNull().default(""),
  fileName: text("file_name").notNull(), // stored filename on disk (uploads/)
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  reviewed: integer("reviewed", { mode: "boolean" }).notNull().default(false),
  therapistNote: text("therapist_note").notNull().default(""),
  createdAt: text("created_at").notNull(),
});

export type ProgressUpload = typeof progressUploads.$inferSelect;
