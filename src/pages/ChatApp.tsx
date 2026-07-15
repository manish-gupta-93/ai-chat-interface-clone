import { useState, useEffect, useRef } from "react";
import { Menu, Sparkles } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { Sidebar } from "../components/Sidebar";
import { ChatInput } from "../components/ChatInput";
import { MessageBubble } from "../components/MessageBubble";
import { ChatStore } from "../services/store";
import { streamAIResponse } from "../services/ai";
import type { ChatSession, Message } from "../types/chat";

export function ChatApp() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const loadedSessions = ChatStore.getSessions();
    setSessions(loadedSessions);

    if (id) {
      const session = loadedSessions.find((s) => s.id === id);
      if (session) setCurrentSession(session);
      else navigate("/", { replace: true });
    } else if (loadedSessions.length > 0) {
      navigate(`/chat/${loadedSessions[0].id}`, { replace: true });
    } else {
      handleNewChat();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentSession?.messages]);

  const handleNewChat = () => {
    const newSession = ChatStore.createEmptySession();
    ChatStore.saveSession(newSession);
    setSessions(ChatStore.getSessions());
    navigate(`/chat/${newSession.id}`);
  };

  const handleDeleteChat = (deleteId: string) => {
    ChatStore.deleteSession(deleteId);
    const updated = ChatStore.getSessions();
    setSessions(updated);
    if (id === deleteId) {
      if (updated.length > 0) navigate(`/chat/${updated[0].id}`);
      else handleNewChat();
    }
  };

  const handleSend = async (content: string) => {
    if (!currentSession) return;

    abortControllerRef.current = new AbortController();
    
    // Add user message
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      timestamp: Date.now(),
    };

    // Update title for new chats
    const isFirstMessage = currentSession.messages.length === 0;
    const title = isFirstMessage ? content.slice(0, 30) + (content.length > 30 ? "..." : "") : currentSession.title;

    // Initial assistant empty message for streaming
    const assistantMessageId = crypto.randomUUID();
    let assistantMessage: Message = {
      id: assistantMessageId,
      role: "assistant",
      content: "",
      timestamp: Date.now(),
    };

    const nextSession = {
      ...currentSession,
      title,
      messages: [...currentSession.messages, userMessage, assistantMessage],
      updatedAt: Date.now(),
    };
    
    setCurrentSession(nextSession);
    ChatStore.saveSession(nextSession);
    setSessions(ChatStore.getSessions());
    setIsStreaming(true);

    try {
      const generator = streamAIResponse(content);
      for await (const chunk of generator) {
        if (abortControllerRef.current?.signal.aborted) break;
        
        assistantMessage = {
          ...assistantMessage,
          content: assistantMessage.content + chunk,
        };

        setCurrentSession((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            messages: prev.messages.map((m) => (m.id === assistantMessageId ? assistantMessage : m)),
          };
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsStreaming(false);
      setCurrentSession((prev) => {
        if (!prev) return prev;
        ChatStore.saveSession(prev);
        setSessions(ChatStore.getSessions());
        return prev;
      });
    }
  };

  const handleStop = () => {
    abortControllerRef.current?.abort();
    setIsStreaming(false);
  };

  return (
    <div className="flex h-screen w-full bg-[hsl(var(--background))] overflow-hidden">
      <Sidebar
        sessions={sessions}
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
      />

      <div className="flex-1 flex flex-col min-w-0 relative">
        <header className="sticky top-0 z-30 flex items-center justify-between px-4 h-16 bg-[hsl(var(--background)/0.8)] backdrop-blur-md border-b border-[hsl(var(--border))]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 -ml-2 rounded-lg hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] transition-colors"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2 font-semibold">
              <Sparkles size={18} className="text-[hsl(var(--primary))]" />
              <span>AI Assistant</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto custom-scrollbar">
          {!currentSession || currentSession.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
              <div className="w-16 h-16 rounded-2xl bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))] flex items-center justify-center mb-6 shadow-glow">
                <Sparkles size={32} />
              </div>
              <h2 className="text-2xl font-bold mb-2">How can I help you today?</h2>
              <p className="text-[hsl(var(--muted-foreground))] max-w-md">
                Ask a question, request code examples, or explore a new topic.
              </p>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto w-full pb-20">
              {currentSession.messages.map((message, idx) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isStreaming={isStreaming && idx === currentSession.messages.length - 1 && message.role === "assistant"}
                />
              ))}
              <div ref={bottomRef} className="h-4" />
            </div>
          )}
        </main>

        <div className="border-t border-[hsl(var(--border))] bg-gradient-to-t from-[hsl(var(--background))] via-[hsl(var(--background))] to-transparent pb-safe">
          <ChatInput onSend={handleSend} isStreaming={isStreaming} onStop={handleStop} />
        </div>
      </div>
    </div>
  );
}