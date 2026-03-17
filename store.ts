import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  compounds?: string[];
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

interface ChatStore {
  chats: Chat[];
  currentChatId: string | null;
  isLoading: boolean;
  
  // Actions
  createChat: () => string;
  deleteChat: (id: string) => void;
  setCurrentChat: (id: string | null) => void;
  addMessage: (chatId: string, message: Omit<Message, 'id' | 'timestamp'>) => void;
  updateChatTitle: (chatId: string, title: string) => void;
  setLoading: (loading: boolean) => void;
  getCurrentChat: () => Chat | undefined;
  clearAllChats: () => void;
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      chats: [],
      currentChatId: null,
      isLoading: false,

      createChat: () => {
        const id = `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const newChat: Chat = {
          id,
          title: 'New Chat',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((state) => ({
          chats: [newChat, ...state.chats],
          currentChatId: id,
        }));
        return id;
      },

      deleteChat: (id) => {
        set((state) => ({
          chats: state.chats.filter((chat) => chat.id !== id),
          currentChatId: state.currentChatId === id ? null : state.currentChatId,
        }));
      },

      setCurrentChat: (id) => {
        set({ currentChatId: id });
      },

      addMessage: (chatId, message) => {
        const newMessage: Message = {
          ...message,
          id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          timestamp: Date.now(),
        };
        
        set((state) => ({
          chats: state.chats.map((chat) => {
            if (chat.id === chatId) {
              const updatedChat = {
                ...chat,
                messages: [...chat.messages, newMessage],
                updatedAt: Date.now(),
              };
              // Update title from first user message
              if (chat.messages.length === 0 && message.role === 'user') {
                updatedChat.title = message.content.slice(0, 30) + (message.content.length > 30 ? '...' : '');
              }
              return updatedChat;
            }
            return chat;
          }),
        }));
      },

      updateChatTitle: (chatId, title) => {
        set((state) => ({
          chats: state.chats.map((chat) =>
            chat.id === chatId ? { ...chat, title, updatedAt: Date.now() } : chat
          ),
        }));
      },

      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      getCurrentChat: () => {
        const state = get();
        return state.chats.find((chat) => chat.id === state.currentChatId);
      },

      clearAllChats: () => {
        set({ chats: [], currentChatId: null });
      },
    }),
    {
      name: 'atlabs-chats',
    }
  )
);
