import type { ChatSession } from "../types/chat";

const STORAGE_KEY = "ai_chat_sessions";

export const ChatStore = {
  getSessions: (): ChatSession[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveSession: (session: ChatSession) => {
    const sessions = ChatStore.getSessions();
    const existingIndex = sessions.findIndex((s) => s.id === session.id);
    if (existingIndex >= 0) {
      sessions[existingIndex] = session;
    } else {
      sessions.unshift(session); // put new at start
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  },

  deleteSession: (id: string) => {
    const sessions = ChatStore.getSessions().filter((s) => s.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  },
  
  createEmptySession: (): ChatSession => ({
    id: crypto.randomUUID(),
    title: "New Chat",
    messages: [],
    updatedAt: Date.now(),
  })
};