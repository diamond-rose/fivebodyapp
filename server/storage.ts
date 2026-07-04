import {
  users,
  journalEntries,
  practiceSessions,
  microAudits,
  stressAssessments,
  customers,
  loginTokens,
  faqs,
  communityQuestions,
  communityAnswers,
  chatConversations,
  chatMessages,
  teamMessages,
  offerings,
  bookings,
  courseApplications,
  sessionVideos,
  progressUploads,
} from '@shared/schema';
import type {
  User,
  InsertUser,
  JournalEntry,
  InsertJournalEntry,
  PracticeSession,
  InsertPracticeSession,
  MicroAudit,
  InsertMicroAudit,
  StressAssessment,
  InsertStressAssessment,
  Customer,
  InsertCustomer,
  UpdateCustomer,
  LoginToken,
  InsertLoginToken,
  Faq,
  CommunityQuestion,
  InsertCommunityQuestion,
  CommunityAnswer,
  InsertCommunityAnswer,
  ChatConversation,
  ChatMessage,
  InsertChatMessage,
  TeamMessage,
  InsertTeamMessage,
  Offering,
  Booking,
  InsertBooking,
  CourseApplication,
  InsertCourseApplication,
  SessionVideo,
  ProgressUpload,
} from '@shared/schema';
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq, desc, asc } from "drizzle-orm";

const sqlite = new Database("data.db");
sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getJournalEntries(): Promise<JournalEntry[]>;
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  deleteJournalEntry(id: number): Promise<void>;

  getPracticeSessions(): Promise<PracticeSession[]>;
  createPracticeSession(session: InsertPracticeSession): Promise<PracticeSession>;

  getMicroAudits(): Promise<MicroAudit[]>;
  createMicroAudit(audit: InsertMicroAudit): Promise<MicroAudit>;

  getStressAssessments(): Promise<StressAssessment[]>;
  createStressAssessment(assessment: InsertStressAssessment): Promise<StressAssessment>;

  // Customers / auth
  getCustomerByEmail(email: string): Promise<Customer | undefined>;
  getCustomerById(id: number): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: number, data: UpdateCustomer): Promise<Customer>;
  createLoginToken(token: InsertLoginToken): Promise<LoginToken>;
  getLoginToken(token: string): Promise<LoginToken | undefined>;
  markLoginTokenUsed(id: number, extendExpiresAt?: string): Promise<void>;

  // FAQ + community Q&A
  getFaqs(): Promise<Faq[]>;
  getCommunityQuestions(): Promise<CommunityQuestion[]>;
  createCommunityQuestion(q: InsertCommunityQuestion): Promise<CommunityQuestion>;
  getCommunityAnswers(questionId: number): Promise<CommunityAnswer[]>;
  createCommunityAnswer(a: InsertCommunityAnswer): Promise<CommunityAnswer>;
  markQuestionAnswered(id: number): Promise<void>;

  // Chat with Master
  createChatConversation(customerEmail: string, customerName: string): Promise<ChatConversation>;
  getChatConversationById(id: number): Promise<ChatConversation | undefined>;
  getChatMessages(conversationId: number): Promise<ChatMessage[]>;
  createChatMessage(msg: InsertChatMessage): Promise<ChatMessage>;
  createTeamMessage(msg: InsertTeamMessage): Promise<TeamMessage>;

  // Retreats & Courses
  getOfferings(): Promise<Offering[]>;
  getOfferingBySlug(slug: string): Promise<Offering | undefined>;
  incrementSeatsTaken(offeringId: number, seats: number): Promise<void>;
  createBooking(booking: InsertBooking & { paymentStatus: string; orderRef: string; createdAt: string }): Promise<Booking>;
  getBookingsByEmail(email: string): Promise<Booking[]>;
  getAllBookings(): Promise<Booking[]>;

  // Khí Tâm School — course applications
  createCourseApplication(app: InsertCourseApplication & { referenceCode: string; createdAt: string }): Promise<CourseApplication>;
  getCourseApplicationsByEmail(email: string): Promise<CourseApplication[]>;

  // Session Library (therapist -> client videos/files)
  createSessionVideo(video: Omit<SessionVideo, "id" | "createdAt">): Promise<SessionVideo>;
  getSessionVideosByEmail(email: string): Promise<SessionVideo[]>;
  getAllSessionVideos(): Promise<SessionVideo[]>;
  getSessionVideoById(id: number): Promise<SessionVideo | undefined>;
  deleteSessionVideo(id: number): Promise<void>;

  // Progress Uploads (client -> therapist videos/files/photos)
  createProgressUpload(upload: Omit<ProgressUpload, "id" | "createdAt" | "reviewed" | "therapistNote">): Promise<ProgressUpload>;
  getProgressUploadsByEmail(email: string): Promise<ProgressUpload[]>;
  getAllProgressUploads(): Promise<ProgressUpload[]>;
  getProgressUploadById(id: number): Promise<ProgressUpload | undefined>;
  markProgressUploadReviewed(id: number, therapistNote: string): Promise<ProgressUpload>;
  deleteProgressUpload(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    return db.select().from(users).where(eq(users.id, id)).get();
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return db.select().from(users).where(eq(users.username, username)).get();
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    return db.insert(users).values(insertUser).returning().get();
  }

  async getJournalEntries(): Promise<JournalEntry[]> {
    return db.select().from(journalEntries).orderBy(desc(journalEntries.createdAt)).all();
  }

  async createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry> {
    return db.insert(journalEntries).values(entry).returning().get();
  }

  async deleteJournalEntry(id: number): Promise<void> {
    db.delete(journalEntries).where(eq(journalEntries.id, id)).run();
  }

  async getPracticeSessions(): Promise<PracticeSession[]> {
    return db.select().from(practiceSessions).orderBy(desc(practiceSessions.completedAt)).all();
  }

  async createPracticeSession(session: InsertPracticeSession): Promise<PracticeSession> {
    return db.insert(practiceSessions).values(session).returning().get();
  }

  async getMicroAudits(): Promise<MicroAudit[]> {
    return db.select().from(microAudits).orderBy(desc(microAudits.createdAt)).all();
  }

  async createMicroAudit(audit: InsertMicroAudit): Promise<MicroAudit> {
    return db.insert(microAudits).values(audit).returning().get();
  }

  async getStressAssessments(): Promise<StressAssessment[]> {
    return db.select().from(stressAssessments).orderBy(desc(stressAssessments.createdAt)).all();
  }

  async createStressAssessment(assessment: InsertStressAssessment): Promise<StressAssessment> {
    return db.insert(stressAssessments).values(assessment).returning().get();
  }

  // ---------------- Customers / auth ----------------
  async getCustomerByEmail(email: string): Promise<Customer | undefined> {
    return db.select().from(customers).where(eq(customers.email, email)).get();
  }

  async getCustomerById(id: number): Promise<Customer | undefined> {
    return db.select().from(customers).where(eq(customers.id, id)).get();
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    return db.insert(customers).values({ ...customer, createdAt: new Date().toISOString() }).returning().get();
  }

  async updateCustomer(id: number, data: UpdateCustomer): Promise<Customer> {
    return db.update(customers).set(data).where(eq(customers.id, id)).returning().get();
  }

  async createLoginToken(token: InsertLoginToken): Promise<LoginToken> {
    return db.insert(loginTokens).values({ ...token, createdAt: new Date().toISOString() }).returning().get();
  }

  async getLoginToken(token: string): Promise<LoginToken | undefined> {
    return db.select().from(loginTokens).where(eq(loginTokens.token, token)).get();
  }

  async markLoginTokenUsed(id: number, extendExpiresAt?: string): Promise<void> {
    const updates: { used: boolean; expiresAt?: string } = { used: true };
    if (extendExpiresAt) updates.expiresAt = extendExpiresAt;
    db.update(loginTokens).set(updates).where(eq(loginTokens.id, id)).run();
  }

  // ---------------- FAQ + community Q&A ----------------
  async getFaqs(): Promise<Faq[]> {
    return db.select().from(faqs).orderBy(asc(faqs.sortOrder)).all();
  }

  async getCommunityQuestions(): Promise<CommunityQuestion[]> {
    return db.select().from(communityQuestions).orderBy(desc(communityQuestions.createdAt)).all();
  }

  async createCommunityQuestion(q: InsertCommunityQuestion): Promise<CommunityQuestion> {
    return db.insert(communityQuestions).values({ ...q, status: "open", createdAt: new Date().toISOString() }).returning().get();
  }

  async getCommunityAnswers(questionId: number): Promise<CommunityAnswer[]> {
    return db.select().from(communityAnswers).where(eq(communityAnswers.questionId, questionId)).orderBy(asc(communityAnswers.createdAt)).all();
  }

  async createCommunityAnswer(a: InsertCommunityAnswer): Promise<CommunityAnswer> {
    const created = db.insert(communityAnswers).values({ ...a, createdAt: new Date().toISOString() }).returning().get();
    this.markQuestionAnswered(a.questionId);
    return created;
  }

  async markQuestionAnswered(id: number): Promise<void> {
    db.update(communityQuestions).set({ status: "answered" }).where(eq(communityQuestions.id, id)).run();
  }

  // ---------------- Chat with Master ----------------
  async createChatConversation(customerEmail: string, customerName: string): Promise<ChatConversation> {
    return db.insert(chatConversations).values({ customerEmail, customerName, createdAt: new Date().toISOString() }).returning().get();
  }

  async getChatConversationById(id: number): Promise<ChatConversation | undefined> {
    return db.select().from(chatConversations).where(eq(chatConversations.id, id)).get();
  }

  async getChatMessages(conversationId: number): Promise<ChatMessage[]> {
    return db.select().from(chatMessages).where(eq(chatMessages.conversationId, conversationId)).orderBy(asc(chatMessages.createdAt)).all();
  }

  async createChatMessage(msg: InsertChatMessage): Promise<ChatMessage> {
    return db.insert(chatMessages).values({ ...msg, createdAt: new Date().toISOString() }).returning().get();
  }

  async createTeamMessage(msg: InsertTeamMessage): Promise<TeamMessage> {
    return db.insert(teamMessages).values({ ...msg, status: "open", createdAt: new Date().toISOString() }).returning().get();
  }

  // ---------------- Retreats & Courses ----------------
  async getOfferings(): Promise<Offering[]> {
    return db.select().from(offerings).all();
  }

  async getOfferingBySlug(slug: string): Promise<Offering | undefined> {
    return db.select().from(offerings).where(eq(offerings.slug, slug)).get();
  }

  async incrementSeatsTaken(offeringId: number, seats: number): Promise<void> {
    const offering = await db.select().from(offerings).where(eq(offerings.id, offeringId)).get();
    if (!offering) return;
    db.update(offerings).set({ seatsTaken: offering.seatsTaken + seats }).where(eq(offerings.id, offeringId)).run();
  }

  async createBooking(booking: InsertBooking & { paymentStatus: string; orderRef: string; createdAt: string }): Promise<Booking> {
    return db.insert(bookings).values(booking).returning().get();
  }

  async getBookingsByEmail(email: string): Promise<Booking[]> {
    return db.select().from(bookings).where(eq(bookings.customerEmail, email)).orderBy(desc(bookings.createdAt)).all();
  }

  async getAllBookings(): Promise<Booking[]> {
    return db.select().from(bookings).orderBy(desc(bookings.createdAt)).all();
  }

  // ---------------- Khí Tâm School — course applications ----------------
  async createCourseApplication(
    app: InsertCourseApplication & { referenceCode: string; createdAt: string }
  ): Promise<CourseApplication> {
    return db.insert(courseApplications).values(app).returning().get();
  }

  async getCourseApplicationsByEmail(email: string): Promise<CourseApplication[]> {
    return db
      .select()
      .from(courseApplications)
      .where(eq(courseApplications.applicantEmail, email))
      .orderBy(desc(courseApplications.createdAt))
      .all();
  }

  // ---------------- Session Library ----------------
  async createSessionVideo(video: Omit<SessionVideo, "id" | "createdAt">): Promise<SessionVideo> {
    return db
      .insert(sessionVideos)
      .values({ ...video, createdAt: new Date().toISOString() })
      .returning()
      .get();
  }

  async getSessionVideosByEmail(email: string): Promise<SessionVideo[]> {
    return db
      .select()
      .from(sessionVideos)
      .where(eq(sessionVideos.customerEmail, email))
      .orderBy(desc(sessionVideos.createdAt))
      .all();
  }

  async getAllSessionVideos(): Promise<SessionVideo[]> {
    return db.select().from(sessionVideos).orderBy(desc(sessionVideos.createdAt)).all();
  }

  async getSessionVideoById(id: number): Promise<SessionVideo | undefined> {
    return db.select().from(sessionVideos).where(eq(sessionVideos.id, id)).get();
  }

  async deleteSessionVideo(id: number): Promise<void> {
    db.delete(sessionVideos).where(eq(sessionVideos.id, id)).run();
  }

  // ---------------- Progress Uploads ----------------
  async createProgressUpload(
    upload: Omit<ProgressUpload, "id" | "createdAt" | "reviewed" | "therapistNote">
  ): Promise<ProgressUpload> {
    return db
      .insert(progressUploads)
      .values({ ...upload, reviewed: false, therapistNote: "", createdAt: new Date().toISOString() })
      .returning()
      .get();
  }

  async getProgressUploadsByEmail(email: string): Promise<ProgressUpload[]> {
    return db
      .select()
      .from(progressUploads)
      .where(eq(progressUploads.customerEmail, email))
      .orderBy(desc(progressUploads.createdAt))
      .all();
  }

  async getAllProgressUploads(): Promise<ProgressUpload[]> {
    return db.select().from(progressUploads).orderBy(desc(progressUploads.createdAt)).all();
  }

  async getProgressUploadById(id: number): Promise<ProgressUpload | undefined> {
    return db.select().from(progressUploads).where(eq(progressUploads.id, id)).get();
  }

  async markProgressUploadReviewed(id: number, therapistNote: string): Promise<ProgressUpload> {
    return db
      .update(progressUploads)
      .set({ reviewed: true, therapistNote })
      .where(eq(progressUploads.id, id))
      .returning()
      .get();
  }

  async deleteProgressUpload(id: number): Promise<void> {
    db.delete(progressUploads).where(eq(progressUploads.id, id)).run();
  }
}

export const storage = new DatabaseStorage();
