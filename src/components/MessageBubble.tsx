import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Bot, User } from "lucide-react";
import { cn } from "../utils/cn";
import type { Message } from "../types/chat";

interface MessageBubbleProps {
  message: Message;
  isStreaming?: boolean;
}

export function MessageBubble({ message, isStreaming = false }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "group w-full flex items-start gap-4 py-6 px-4 md:px-8 transition-colors duration-200",
        isUser ? "bg-transparent" : "bg-[hsl(var(--muted)/0.3)] shadow-sm"
      )}
    >
      <div
        className={cn(
          "shrink-0 rounded-full w-8 h-8 flex items-center justify-center shadow-elegant border",
          isUser
            ? "bg-[hsl(var(--primary))] border-[hsl(var(--primary))] text-white"
            : "bg-[hsl(var(--card))] border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
        )}
      >
        {isUser ? <User size={18} /> : <Bot size={18} />}
      </div>
      <div className="flex-1 min-w-0 prose prose-slate dark:prose-invert max-w-none">
        <ReactMarkdown
          components={{
            code({ node, inline, className, children, ...props }: any) {
              const match = /language-(\w+)/.exec(className || "");
              return !inline && match ? (
                <div className="relative rounded-lg overflow-hidden shadow-elegant my-4 border border-[hsl(var(--border))]">
                  <div className="flex items-center justify-between px-4 py-2 bg-[hsl(var(--muted))] text-xs text-[hsl(var(--muted-foreground))]">
                    <span>{match[1]}</span>
                  </div>
                  <SyntaxHighlighter
                    {...props}
                    style={vscDarkPlus}
                    language={match[1]}
                    PreTag="div"
                    className="!m-0 !rounded-none !bg-[#1E1E1E]"
                  >
                    {String(children).replace(/\\n$/, "")}
                  </SyntaxHighlighter>
                </div>
              ) : (
                <code
                  {...props}
                  className={cn(
                    "px-1.5 py-0.5 rounded-md text-sm font-mono bg-[hsl(var(--muted))]",
                    className
                  )}
                >
                  {children}
                </code>
              );
            },
            p({ children }) {
              return (
                <p className="leading-7 text-[hsl(var(--foreground))] [&:not(:first-child)]:mt-6">
                  {children}
                </p>
              );
            },
          }}
        >
          {message.content + (isStreaming ? " ⬤" : "")}
        </ReactMarkdown>
      </div>
    </div>
  );
}