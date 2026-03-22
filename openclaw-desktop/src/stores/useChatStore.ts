import { create } from 'zustand';
import type { Session, Message, ModelOption } from '@/types';
import { MOCK_MODELS, DEFAULT_MODEL_ID, getModelById, getDefaultModel } from '@/data/models';

interface ChatState {
  sessions: Session[];
  currentSessionId: string | null;
  messages: Message[];
  isStreaming: boolean;
  isLoading: boolean;
  availableModels: ModelOption[];
  currentModelId: string;

  // Actions
  setSessions: (sessions: Session[]) => void;
  addSession: (session: Session) => void;
  updateSession: (id: string, updates: Partial<Session>) => void;
  removeSession: (id: string) => void;
  selectSession: (id: string) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setIsStreaming: (streaming: boolean) => void;
  setIsLoading: (loading: boolean) => void;
  setCurrentModel: (modelId: string) => void;
  getCurrentModel: () => ModelOption;
  getSessionModel: (sessionId: string) => string;
}

export const useChatStore = create<ChatState>((set, get) => ({
  sessions: [],
  currentSessionId: null,
  messages: [],
  isStreaming: false,
  isLoading: false,
  availableModels: MOCK_MODELS,
  currentModelId: DEFAULT_MODEL_ID,

  setSessions: (sessions) => set({ sessions }),

  addSession: (session) => set((state) => ({
    sessions: [session, ...state.sessions],
    currentSessionId: session.id,
    messages: [],
    currentModelId: session.currentModel || DEFAULT_MODEL_ID,
  })),

  updateSession: (id, updates) => set((state) => ({
    sessions: state.sessions.map((s) =>
      s.id === id ? { ...s, ...updates } : s
    ),
  })),

  removeSession: (id) => set((state) => {
    const newSessions = state.sessions.filter((s) => s.id !== id);
    const newCurrentId = state.currentSessionId === id
      ? (newSessions[0]?.id || null)
      : state.currentSessionId;
    return {
      sessions: newSessions,
      currentSessionId: newCurrentId,
      messages: newCurrentId === state.currentSessionId ? state.messages : [],
    };
  }),

  selectSession: (id) => {
    const session = get().sessions.find((s) => s.id === id);
    set({
      currentSessionId: id,
      messages: [],
      currentModelId: session?.currentModel || DEFAULT_MODEL_ID,
    });
  },

  setMessages: (messages) => set({ messages }),

  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message],
  })),

  setIsStreaming: (streaming) => set({ isStreaming: streaming }),

  setIsLoading: (loading) => set({ isLoading: loading }),

  setCurrentModel: (modelId) => {
    const { currentSessionId } = get();
    if (currentSessionId) {
      // Update session's current model
      get().updateSession(currentSessionId, { currentModel: modelId });
    }
    set({ currentModelId: modelId });
  },

  getCurrentModel: () => {
    return getModelById(get().currentModelId) || getDefaultModel();
  },

  getSessionModel: (sessionId: string) => {
    const session = get().sessions.find((s) => s.id === sessionId);
    return session?.currentModel || DEFAULT_MODEL_ID;
  },
}));
