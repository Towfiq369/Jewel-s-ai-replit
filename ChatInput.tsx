import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Paperclip, Smile } from "lucide-react";

interface ChatInputProps {
  onSendMessage: (content: string) => void;
  isLoading: boolean;
}

export default function ChatInput({ onSendMessage, isLoading }: ChatInputProps) {
  const [message, setMessage] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const autoResize = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  };

  const handleSend = () => {
    const trimmedMessage = message.trim();
    if (!trimmedMessage || isLoading) return;
    
    onSendMessage(trimmedMessage);
    setMessage("");
    
    // Reset textarea height
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    autoResize();
  }, [message]);

  return (
    <footer className="border-t bg-white dark:bg-gray-900 px-4 py-4">
      <div className="flex items-end space-x-3">
        <div className="flex-1">
          <div className="relative">
            <Textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full px-4 py-3 pr-24 border-2 border-gray-200 dark:border-gray-700 rounded-2xl resize-none focus:outline-none focus:border-primary dark:focus:border-primary font-bengali placeholder-gray-400 dark:placeholder-gray-500 transition-colors duration-200 min-h-[52px] max-h-32"
              placeholder="আপনার প্রশ্ন বা উত্তর লিখুন..."
              rows={1}
              data-testid="input-message"
            />
            <button 
              className="absolute right-12 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-primary transition-colors duration-200"
              data-testid="button-attach"
            >
              <Paperclip className="w-5 h-5" />
            </button>
            <button 
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-primary transition-colors duration-200"
              data-testid="button-emoji"
            >
              <Smile className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center justify-between mt-2 px-2">
            <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
              <span className="font-bengali">বাংলা কীবোর্ড: Ctrl+G</span>
              <span>|</span>
              <span className="font-bengali">যেকোনো ভাষায় লিখুন</span>
            </div>
            <div className="flex items-center space-x-2 text-xs text-gray-400 dark:text-gray-500">
              <span className="font-bengali">স্বয়ংক্রিয় অনুবাদ</span>
            </div>
          </div>
        </div>
        
        <Button
          onClick={handleSend}
          disabled={!message.trim() || isLoading}
          className="bg-primary hover:bg-primary-dark text-white p-3 rounded-full transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          size="icon"
          data-testid="button-send"
        >
          <Send className="w-5 h-5" />
        </Button>
      </div>
    </footer>
  );
}
