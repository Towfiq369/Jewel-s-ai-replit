import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import AssessmentCard from "./AssessmentCard";
import TypingIndicator from "./TypingIndicator";
import { type ChatMessage } from "@shared/schema";

interface ChatMessagesProps {
  messages: ChatMessage[];
  onSubmitAssessment: (assessmentId: string, userAnswers: any[]) => void;
  isSubmittingAssessment: boolean;
}

export default function ChatMessages({ 
  messages, 
  onSubmitAssessment, 
  isSubmittingAssessment 
}: ChatMessagesProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 chat-bg" data-testid="chat-messages">
      {messages.map((message) => (
        <div key={message.id}>
          {message.messageType === "assessment" && message.metadata ? (
            <AssessmentCard
              message={message}
              onSubmitAssessment={onSubmitAssessment}
              isSubmitting={isSubmittingAssessment}
            />
          ) : (
            <MessageBubble message={message} />
          )}
        </div>
      ))}
      
      {isSubmittingAssessment && <TypingIndicator />}
      
      <div ref={messagesEndRef} />
    </div>
  );
}
