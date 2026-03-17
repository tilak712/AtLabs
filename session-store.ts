import { create } from 'zustand';

// Session-based storage - clears on tab close/refresh
// No persistence to localStorage for privacy

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}

interface ChatState {
  currentSession: ChatSession | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  createSession: () => void;
  addMessage: (role: 'user' | 'assistant', content: string) => void;
  clearSession: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  getMessages: () => Message[];
}

// Generate unique ID
const generateId = () => `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;

export const useChatStore = create<ChatState>((set, get) => ({
  currentSession: null,
  isLoading: false,
  error: null,

  createSession: () => {
    const session: ChatSession = {
      id: generateId(),
      title: 'New Chat',
      messages: [],
      createdAt: Date.now(),
    };
    set({ currentSession: session, error: null });
  },

  addMessage: (role, content) => {
    const message: Message = {
      id: generateId(),
      role,
      content,
      timestamp: Date.now(),
    };

    set((state) => {
      if (!state.currentSession) {
        const newSession: ChatSession = {
          id: generateId(),
          title: role === 'user' ? content.substring(0, 40) + (content.length > 40 ? '...' : '') : 'New Chat',
          messages: [message],
          createdAt: Date.now(),
        };
        return { currentSession: newSession };
      }

      const updatedMessages = [...state.currentSession.messages, message];
      const title = state.currentSession.messages.length === 0 && role === 'user'
        ? content.substring(0, 40) + (content.length > 40 ? '...' : '')
        : state.currentSession.title;

      return {
        currentSession: {
          ...state.currentSession,
          messages: updatedMessages,
          title,
        },
      };
    });
  },

  clearSession: () => {
    set({ currentSession: null, error: null });
  },

  setLoading: (loading) => {
    set({ isLoading: loading });
  },

  setError: (error) => {
    set({ error });
  },

  getMessages: () => {
    return get().currentSession?.messages || [];
  },
}));
