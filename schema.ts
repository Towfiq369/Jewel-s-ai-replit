import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: text("session_id").notNull(),
  mode: text("mode").notNull().default("general"), // 'general' | 'topic-deepening' | 'teaching' | 'assessment'
  currentTopic: text("current_topic"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").references(() => conversations.id),
  content: text("content").notNull(),
  role: text("role").notNull(), // 'user' | 'assistant'
  messageType: text("message_type").default("text"), // 'text' | 'assessment' | 'topic-deepening'
  metadata: json("metadata"), // For storing assessment data, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

export const assessments = pgTable("assessments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").references(() => conversations.id),
  topic: text("topic").notNull(),
  questions: json("questions").notNull(), // Array of question objects
  userAnswers: json("user_answers"), // Array of user answers
  score: text("score"), // e.g., "8/10"
  feedback: text("feedback"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertAssessmentSchema = createInsertSchema(assessments).omit({
  id: true,
  createdAt: true,
});

export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;

export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Assessment = typeof assessments.$inferSelect;

// Chat-specific types
export type ChatMessage = {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  messageType?: 'text' | 'assessment' | 'topic-deepening';
  metadata?: any;
  timestamp: string;
};

export type AssessmentQuestion = {
  id: string;
  type: 'mcq' | 'short-answer';
  question: string;
  options?: string[]; // For MCQ
  correctAnswer?: string | number; // For MCQ (index) or short answer
  userAnswer?: string | number;
};

export type AssessmentData = {
  topic: string;
  questions: AssessmentQuestion[];
  score?: string;
  feedback?: string;
};
