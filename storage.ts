import { type Conversation, type Message, type Assessment, type InsertConversation, type InsertMessage, type InsertAssessment } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Conversation methods
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  getConversation(sessionId: string): Promise<Conversation | undefined>;
  getConversationById(conversationId: string): Promise<Conversation | undefined>;
  updateConversationMode(sessionId: string, mode: string, topic?: string): Promise<void>;
  
  // Message methods
  addMessage(message: InsertMessage): Promise<Message>;
  getMessages(conversationId: string): Promise<Message[]>;
  
  // Assessment methods
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  updateAssessment(id: string, userAnswers: any[], score: string, feedback: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private conversations: Map<string, Conversation>;
  private messages: Map<string, Message>;
  private assessments: Map<string, Assessment>;

  constructor() {
    this.conversations = new Map();
    this.messages = new Map();
    this.assessments = new Map();
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    const conversation: Conversation = {
      ...insertConversation,
      id,
      mode: insertConversation.mode || "general",
      currentTopic: insertConversation.currentTopic || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  async getConversation(sessionId: string): Promise<Conversation | undefined> {
    return Array.from(this.conversations.values()).find(
      (conv) => conv.sessionId === sessionId
    );
  }

  async getConversationById(conversationId: string): Promise<Conversation | undefined> {
    return this.conversations.get(conversationId);
  }

  async updateConversationMode(sessionId: string, mode: string, topic?: string): Promise<void> {
    const conversation = await this.getConversation(sessionId);
    if (conversation) {
      conversation.mode = mode;
      conversation.currentTopic = topic || conversation.currentTopic;
      conversation.updatedAt = new Date();
      this.conversations.set(conversation.id, conversation);
    }
  }

  async addMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...insertMessage,
      id,
      conversationId: insertMessage.conversationId || null,
      metadata: insertMessage.metadata || null,
      messageType: insertMessage.messageType || "text",
      createdAt: new Date(),
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter((msg) => msg.conversationId === conversationId)
      .sort((a, b) => (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0));
  }

  async createAssessment(insertAssessment: InsertAssessment): Promise<Assessment> {
    const id = randomUUID();
    const assessment: Assessment = {
      ...insertAssessment,
      id,
      conversationId: insertAssessment.conversationId || null,
      userAnswers: insertAssessment.userAnswers || null,
      score: insertAssessment.score || null,
      feedback: insertAssessment.feedback || null,
      createdAt: new Date(),
    };
    this.assessments.set(id, assessment);
    return assessment;
  }

  async updateAssessment(id: string, userAnswers: any[], score: string, feedback: string): Promise<void> {
    const assessment = this.assessments.get(id);
    if (assessment) {
      assessment.userAnswers = userAnswers;
      assessment.score = score;
      assessment.feedback = feedback;
      this.assessments.set(id, assessment);
    }
  }
}

export const storage = new MemStorage();
