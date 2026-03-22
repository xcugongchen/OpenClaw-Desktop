import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SystemConfig, NavItem, PricingConfig, LocalConnectionConfig, ModelMetadata } from '@/types';

export type TokenUnit = 'raw' | 'K' | 'M';

interface AppState {
  // Navigation
  activeNavId: string;
  setActiveNavId: (id: string) => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;

  // Config (Legacy - will be deprecated)
  config: SystemConfig;
  updateConfig: (config: Partial<SystemConfig>) => void;

  // Model Pricing (Legacy - will be deprecated)
  pricingConfig: PricingConfig;
  updatePricingConfig: (config: PricingConfig) => void;

  // Token Display Unit
  tokenUnit: TokenUnit;
  setTokenUnit: (unit: TokenUnit) => void;

  // UI State
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;

  // ============================================
  // New: Local-First Configuration
  // ============================================

  // Local Service Connection
  localConnection: LocalConnectionConfig;
  updateLocalConnection: (config: Partial<LocalConnectionConfig>) => void;

  // Model Metadata Management
  modelMetadataList: ModelMetadata[];
  addModelMetadata: (metadata: Omit<ModelMetadata, 'id'>) => void;
  updateModelMetadata: (id: string, updates: Partial<ModelMetadata>) => void;
  removeModelMetadata: (id: string) => void;
  toggleModelActive: (id: string) => void;
}

export const navItems: NavItem[] = [
  { id: 'dashboard', label: '概览', icon: 'LayoutDashboard', path: '/' },
  { id: 'chat', label: '对话', icon: 'MessageSquare', path: '/chat' },
  { id: 'scheduler', label: '定时任务', icon: 'Clock', path: '/scheduler' },
  { id: 'skills', label: '技能工作室', icon: 'Puzzle', path: '/skills' },
  { id: 'usage', label: '用量统计', icon: 'BarChart3', path: '/usage' },
  { id: 'automation', label: '自动化', icon: 'Workflow', path: '/automation' },
  { id: 'settings', label: '系统配置', icon: 'Settings', path: '/settings' },
  { id: 'docs', label: '文档', icon: 'BookOpen', path: '/docs' },
];

// Default pricing configuration
const DEFAULT_PRICING_CONFIG: PricingConfig = {
  'gpt-4o': { input: 0.005, output: 0.015, currency: 'USD' },
  'gpt-4-turbo': { input: 0.01, output: 0.03, currency: 'USD' },
  'gpt-4': { input: 0.03, output: 0.06, currency: 'USD' },
  'gpt-3.5-turbo': { input: 0.0005, output: 0.0015, currency: 'USD' },
  'claude-3-5-sonnet': { input: 0.003, output: 0.015, currency: 'USD' },
  'claude-3-opus': { input: 0.015, output: 0.075, currency: 'USD' },
  'claude-3-sonnet': { input: 0.003, output: 0.015, currency: 'USD' },
  'deepseek-chat': { input: 0.00014, output: 0.00028, currency: 'USD' },
  'deepseek-coder': { input: 0.00014, output: 0.00028, currency: 'USD' },
  'gemini-pro': { input: 0.0005, output: 0.0015, currency: 'USD' },
  'gemini-ultra': { input: 0.001, output: 0.003, currency: 'USD' },
};

// Default local connection config
const DEFAULT_LOCAL_CONNECTION: LocalConnectionConfig = {
  baseUrl: 'http://127.0.0.1:18789',
  localToken: '',
};

// Default model metadata list
const DEFAULT_MODEL_METADATA: ModelMetadata[] = [
  { id: '1', modelId: 'gpt-4o', provider: 'OpenAI', inputPrice: 5, outputPrice: 15, currency: 'USD', isActive: true, description: 'OpenAI GPT-4o' },
  { id: '2', modelId: 'gpt-4-turbo', provider: 'OpenAI', inputPrice: 10, outputPrice: 30, currency: 'USD', isActive: true, description: 'OpenAI GPT-4 Turbo' },
  { id: '3', modelId: 'claude-3-5-sonnet', provider: 'Anthropic', inputPrice: 3, outputPrice: 15, currency: 'USD', isActive: true, description: 'Anthropic Claude 3.5 Sonnet' },
  { id: '4', modelId: 'deepseek-chat', provider: 'DeepSeek', inputPrice: 0.14, outputPrice: 0.28, currency: 'USD', isActive: true, description: 'DeepSeek Chat' },
];

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Navigation
      activeNavId: 'dashboard',
      setActiveNavId: (id) => set({ activeNavId: id }),
      sidebarCollapsed: false,
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      // Config
      config: {
        apiUrl: 'http://127.0.0.1:18789',
        apiKey: '',
        temperature: 0.7,
        maxTokens: 4096,
        proxyEnabled: false,
        proxyUrl: '',
      },
      updateConfig: (newConfig) =>
        set((state) => ({
          config: { ...state.config, ...newConfig },
        })),

      // Model Pricing
      pricingConfig: DEFAULT_PRICING_CONFIG,
      updatePricingConfig: (config) => set({ pricingConfig: config }),

      // Token Display Unit
      tokenUnit: 'raw',
      setTokenUnit: (unit) => set({ tokenUnit: unit }),

      // UI State
      isLoading: false,
      setIsLoading: (loading) => set({ isLoading: loading }),

      // ============================================
      // New: Local-First Configuration
      // ============================================

      // Local Service Connection
      localConnection: DEFAULT_LOCAL_CONNECTION,
      updateLocalConnection: (newConfig) =>
        set((state) => ({
          localConnection: { ...state.localConnection, ...newConfig },
        })),

      // Model Metadata Management
      modelMetadataList: DEFAULT_MODEL_METADATA,
      addModelMetadata: (metadata) =>
        set((state) => ({
          modelMetadataList: [
            ...state.modelMetadataList,
            { ...metadata, id: Date.now().toString() },
          ],
        })),
      updateModelMetadata: (id, updates) =>
        set((state) => ({
          modelMetadataList: state.modelMetadataList.map((m) =>
            m.id === id ? { ...m, ...updates } : m
          ),
        })),
      removeModelMetadata: (id) =>
        set((state) => ({
          modelMetadataList: state.modelMetadataList.filter((m) => m.id !== id),
        })),
      toggleModelActive: (id) =>
        set((state) => ({
          modelMetadataList: state.modelMetadataList.map((m) =>
            m.id === id ? { ...m, isActive: !m.isActive } : m
          ),
        })),
    }),
    {
      name: 'openclaw-app-storage',
      partialize: (state) => ({
        config: state.config,
        sidebarCollapsed: state.sidebarCollapsed,
        pricingConfig: state.pricingConfig,
        tokenUnit: state.tokenUnit,
        localConnection: state.localConnection,
        modelMetadataList: state.modelMetadataList,
      }),
    }
  )
);
