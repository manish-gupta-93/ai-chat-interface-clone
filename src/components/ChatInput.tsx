import { useState, useRef, useEffect } from "react";
import { Send, StopCircle } from "lucide-react";
import { cn } from "../utils/cn";

interface ChatInputProps {
  onSend: (message: string) => void;
  isStreaming: boolean;
  onStop: () => void;
}

export function ChatInput({ onSend, isStreaming, onStop }: ChatInputProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() && !isStreaming) {
      onSend(input.trim());
      setInput("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto py-4 px-4 md:px-8">
      <div className="relative flex items-end gap-2 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl shadow-elegant p-2 focus-within:ring-2 focus-within:ring-[hsl(var(--ring)/0.5)] transition-shadow">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything..."
          className="w-full max-h-[200px] bg-transparent border-0 resize-none outline-none p-3 text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] custom-scrollbar"
          rows={1}
        />
        <div className="shrink-0 mb-1">
          {isStreaming ? (
            <button
              type="button"
              onClick={onStop}
              className="p-3 rounded-xl bg-[hsl(var(--destructive)/0.1)] text-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive)/0.2)] transition-colors"
              title="Stop generating"
            >
              <StopCircle size={20} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!input.trim()}
              className={cn(
                "p-3 rounded-xl transition-all duration-200",
                input.trim()
                  ? "bg-[hsl(var(--primary))] text-white hover:opacity-90 shadow-glow hover:-translate-y-0.5"
                  : "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] cursor-not-allowed"
              )}
              title="Send message"
            >
              <Send size={20} className={cn(input.trim() && "translate-x-0.5")} />
            </button>
          )}
        </div>
      </div>
      <div className="text-center mt-3">
        <span className="text-xs text-[hsl(var(--muted-foreground))]">
          AI can make mistakes. Consider verifying important information.
        </span>
      </div>
    </div>
  );
}