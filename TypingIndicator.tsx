import { Gem } from "lucide-react";

export default function TypingIndicator() {
  return (
    <div className="flex items-start space-x-3" data-testid="typing-indicator">
      <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
        <Gem className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1">
        <div className="bot-bubble border border-gray-200 dark:border-gray-700 rounded-2xl rounded-tl-md px-4 py-3 shadow-sm w-20">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
          </div>
        </div>
        <div className="flex items-center space-x-2 mt-1">
          <span className="text-xs text-gray-500 font-bengali">লিখছে...</span>
        </div>
      </div>
    </div>
  );
}
