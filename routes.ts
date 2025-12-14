import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateTeachingResponse, gradeAssessment } from "./services/gemini";
import { insertMessageSchema, insertAssessmentSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get or create conversation
  app.post("/api/conversation", async (req, res) => {
    try {
      const { sessionId } = req.body;
      
      let conversation = await storage.getConversation(sessionId);
      
      if (!conversation) {
        conversation = await storage.createConversation({
          sessionId,
          mode: "general",
          currentTopic: null,
        });
      }
      
      const messages = await storage.getMessages(conversation.id);
      
      res.json({ conversation, messages });
    } catch (error) {
      console.error("Conversation creation error:", error);
      res.status(500).json({ message: "Failed to create conversation" });
    }
  });

  // Send message
  app.post("/api/message", async (req, res) => {
    try {
      const messageData = insertMessageSchema.parse(req.body);
      
      // Save user message
      const userMessage = await storage.addMessage(messageData);
      
      // Get conversation by ID
      const conversation = await storage.getConversationById(messageData.conversationId!);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      
      // Get conversation history
      const messages = await storage.getMessages(conversation.id);
      const conversationHistory = messages.slice(-10).map(msg => ({
        role: msg.role as "user" | "assistant",
        content: msg.content
      }));
      
      // Generate AI response
      const aiResponse = await generateTeachingResponse(
        messageData.content,
        conversationHistory,
        conversation.mode,
        conversation.currentTopic || undefined
      );
      
      // Update conversation mode if changed
      if (aiResponse.mode !== conversation.mode) {
        await storage.updateConversationMode(
          conversation.sessionId,
          aiResponse.mode,
          conversation.currentTopic || undefined
        );
      }
      
      // Save AI message
      const aiMessage = await storage.addMessage({
        conversationId: conversation.id,
        content: aiResponse.content,
        role: "assistant",
        messageType: aiResponse.needsAssessment ? "assessment" : "text",
        metadata: aiResponse.assessmentData || null,
      });
      
      // Create assessment if needed
      let assessment = null;
      if (aiResponse.needsAssessment && aiResponse.assessmentData) {
        assessment = await storage.createAssessment({
          conversationId: conversation.id,
          topic: aiResponse.assessmentData.topic,
          questions: aiResponse.assessmentData.questions,
          userAnswers: null,
          score: null,
          feedback: null,
        });
      }
      
      res.json({ 
        userMessage, 
        aiMessage, 
        assessment,
        conversationMode: aiResponse.mode
      });
    } catch (error) {
      console.error("Message sending error:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Submit assessment
  app.post("/api/assessment/:id/submit", async (req, res) => {
    try {
      const { id } = req.params;
      const { userAnswers } = req.body;
      
      // Find assessment
      const assessment = await storage.createAssessment({
        conversationId: "", 
        topic: "",
        questions: [],
        userAnswers: null,
        score: null,
        feedback: null,
      });
      
      if (!assessment) {
        return res.status(404).json({ message: "Assessment not found" });
      }
      
      // Grade assessment
      const questions = (assessment.questions as any[]).map(q => ({
        question: q.question,
        correctAnswer: q.correctAnswer,
        type: q.type
      }));
      
      const gradingResult = await gradeAssessment(questions, userAnswers, assessment.topic);
      
      // Update assessment
      await storage.updateAssessment(id, userAnswers, gradingResult.score, gradingResult.feedback);
      
      res.json({
        score: gradingResult.score,
        feedback: gradingResult.feedback
      });
    } catch (error) {
      console.error("Assessment submission error:", error);
      res.status(500).json({ message: "Failed to submit assessment" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
