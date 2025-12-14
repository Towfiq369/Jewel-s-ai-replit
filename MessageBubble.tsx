import { format } from "date-fns";
import { bn } from "date-fns/locale";
import { Gem, User, CheckCheck } from "lucide-react";
import { type ChatMessage } from "@shared/schema";

interface MessageBubbleProps {
  message: ChatMessage;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const timestamp = format(new Date(message.timestamp), "p", { locale: bn });

  if (isUser) {
    return (
      <div className="flex justify-end" data-testid={`message-user-${message.id}`}>
        <div className="flex items-start space-x-3 max-w-xs sm:max-w-md">
          <div className="flex-1">
            <div className="user-bubble text-white rounded-2xl rounded-tr-md px-4 py-3 shadow-sm">
              <p className="font-bengali leading-relaxed">{message.content}</p>
            </div>
            <div className="flex items-center justify-end space-x-2 mt-1">
              <span className="text-xs text-gray-400">{timestamp}</span>
              <CheckCheck className="w-3 h-3 text-primary" />
            </div>
          </div>
          <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start space-x-3" data-testid={`message-bot-${message.id}`}>
      <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
        <Gem className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1">
        <div className="bot-bubble border border-gray-200 dark:border-gray-700 rounded-2xl rounded-tl-md px-4 py-3 shadow-sm">
          <p className="text-gray-800 dark:text-gray-200 font-bengali leading-relaxed">
            {message.content}
          </p>
        </div>
        <div className="flex items-center space-x-2 mt-1">
          <span className="text-xs text-gray-500">জুয়েলস কেয়ার</span>
          <span className="text-xs text-gray-400">{timestamp}</span>
        </div>
      </div>
    </div>
  );
}
