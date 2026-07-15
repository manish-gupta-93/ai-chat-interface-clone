import { PlusCircle, MessageSquare, Trash2, X } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { cn } from "../utils/cn";
import type { ChatSession } from "../types/chat";

interface SidebarProps {
  sessions: ChatSession[];
  isOpen: boolean;
  onToggle: () => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
}

export function Sidebar({ sessions, isOpen, onToggle, onNewChat, onDeleteChat }: SidebarProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-40 md:hidden backdrop-blur-sm"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed md:static inset-y-0 left-0 z-50 flex flex-col w-72 bg-[hsl(var(--card))] border-r border-[hsl(var(--border))] transition-transform duration-300 ease-in-out shadow-elegant md:shadow-none",
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0 md:w-[60px] lg:w-72"
        )}
      >
        <div className="flex items-center justify-between p-4 border-b border-[hsl(var(--border))]">
          <span className={cn("font-semibold text-lg ml-2", !isOpen && "md:hidden lg:block")}>
            Conversations
          </span>
          <button
            onClick={onToggle}
            className="md:hidden p-2 rounded-lg hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4">
          <button
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 768) onToggle();
            }}
            className={cn(
              "w-full flex items-center gap-3 p-3 rounded-xl bg-[hsl(var(--primary))] text-white hover:opacity-90 transition-all duration-200 shadow-glow font-medium",
              !isOpen && "md:justify-center md:px-0 lg:justify-start lg:px-3"
            )}
          >
            <PlusCircle size={20} />
            <span className={cn(!isOpen && "md:hidden lg:block")}>New Chat</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {sessions.map((session) => {
            const isActive = session.id === id;
            return (
              <div
                key={session.id}
                onClick={() => {
                  navigate(`/chat/${session.id}`);
                  if (window.innerWidth < 768) onToggle();
                }}
                className={cn(
                  "group flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors duration-200",
                  isActive
                    ? "bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]"
                    : "hover:bg-[hsl(var(--muted)/0.5)] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]",
                  !isOpen && "md:justify-center lg:justify-start"
                )}
              >
                <MessageSquare size={18} className="shrink-0" />
                <div className={cn("flex-1 min-w-0 flex items-center justify-between", !isOpen && "md:hidden lg:flex")}>
                  <span className="truncate text-sm font-medium">{session.title}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(session.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-[hsl(var(--destructive)/0.1)] text-[hsl(var(--destructive))] transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}