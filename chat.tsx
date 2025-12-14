import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import ChatHeader from "@/components/chat/ChatHeader";
import ChatMessages from "@/components/chat/ChatMessages";
import ChatInput from "@/components/chat/ChatInput";
import { type ChatMessage } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function ChatPage() {
  const [sessionId] = useState(() => crypto.randomUUID());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const { toast } = useToast();

  // Initialize conversation
  const { data: conversationData, isLoading } = useQuery({
    queryKey: ["/api/conversation"],
    queryFn: async () => {
      const response = await apiRequest("POST", "/api/conversation", { sessionId });
      return response.json();
    },
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!conversationData?.conversation?.id) {
        throw new Error("Conversation not loaded");
      }
      const response = await apiRequest("POST", "/api/message", {
        conversationId: conversationData.conversation.id,
        content,
        role: "user",
      });
      return response.json();
    },
    onSuccess: (data) => {
      // Add user message
      const userMessage: ChatMessage = {
        id: data.userMessage.id,
        content: data.userMessage.content,
        role: "user",
        timestamp: new Date().toISOString(),
      };

      // Add AI message
      const aiMessage: ChatMessage = {
        id: data.aiMessage.id,
        content: data.aiMessage.content,
        role: "assistant",
        messageType: data.aiMessage.messageType,
        metadata: data.aiMessage.metadata,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMessage, aiMessage]);
    },
    onError: (error) => {
      toast({
        title: "ত্রুটি",
        description: "বার্তা পাঠানোতে সমস্যা হয়েছে। আবার চেষ্টা করুন।",
        variant: "destructive",
      });
    },
  });

  // Submit assessment mutation
  const submitAssessmentMutation = useMutation({
    mutationFn: async ({ assessmentId, userAnswers }: { assessmentId: string; userAnswers: any[] }) => {
      const response = await apiRequest("POST", `/api/assessment/${assessmentId}/submit`, {
        userAnswers,
      });
      return response.json();
    },
    onSuccess: (data, variables) => {
      // Update the assessment message with results
      setMessages((prev) =>
        prev.map((msg) => {
          if (msg.metadata?.id === variables.assessmentId) {
            return {
              ...msg,
              metadata: {
                ...msg.metadata,
                score: data.score,
                feedback: data.feedback,
                userAnswers: variables.userAnswers,
              },
            };
          }
          return msg;
        })
      );

      toast({
        title: "মূল্যায়ন সম্পন্ন",
        description: `আপনার স্কোর: ${data.score}`,
      });
    },
    onError: () => {
      toast({
        title: "ত্রুটি",
        description: "মূল্যায়ন জমা দিতে সমস্যা হয়েছে।",
        variant: "destructive",
      });
    },
  });

  // Load initial messages
  useEffect(() => {
    if (conversationData?.messages) {
      const formattedMessages: ChatMessage[] = conversationData.messages.map((msg: any) => ({
        id: msg.id,
        content: msg.content,
        role: msg.role,
        messageType: msg.messageType,
        metadata: msg.metadata,
        timestamp: msg.createdAt,
      }));
      setMessages(formattedMessages);
    }
  }, [conversationData]);

  // Add welcome message if no messages
  useEffect(() => {
    if (!isLoading && messages.length === 0) {
      const welcomeMessage: ChatMessage = {
        id: "welcome",
        content: "আস্সালামু আলাইকুম! আমি জুয়েলস কেয়ার, আপনার ব্যক্তিগত শিক্ষক। আমি এখানে আছি আপনাকে যেকোনো বিষয় শেখাতে, ধাপে ধাপে সহজ ভাবে। আপনি কী শিখতে চান?",
        role: "assistant",
        timestamp: new Date().toISOString(),
      };
      setMessages([welcomeMessage]);
    }
  }, [isLoading, messages.length]);

  const handleSendMessage = (content: string) => {
    if (!conversationData?.conversation?.id) {
      toast({
        title: "অপেক্ষা করুন",
        description: "কথোপকথন লোড হচ্ছে...",
        variant: "default",
      });
      return;
    }
    sendMessageMutation.mutate(content);
  };

  const handleSubmitAssessment = (assessmentId: string, userAnswers: any[]) => {
    submitAssessmentMutation.mutate({ assessmentId, userAnswers });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto bg-white dark:bg-gray-900 shadow-xl">
      <ChatHeader />
      <ChatMessages 
        messages={messages} 
        onSubmitAssessment={handleSubmitAssessment}
        isSubmittingAssessment={submitAssessmentMutation.isPending}
      />
      <ChatInput 
        onSendMessage={handleSendMessage} 
        isLoading={sendMessageMutation.isPending || isLoading || !conversationData?.conversation?.id}
      />
    </div>
  );
}
