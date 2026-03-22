export interface Session {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  messageCount: number;
  currentModel?: string; // 当前会话使用的模型ID
}

// Model option for model switcher
export interface ModelOption {
  id: string; // 如 "gpt-4o"
  name: string; // 如 "GPT-4o"
  provider: 'openai' | 'anthropic' | 'deepseek' | 'others';
  isPaid?: boolean;
  isExperimental?: boolean;
  description?: string; // 悬停提示用
  // 性能指标
  avgResponseTime?: number; // 平均响应时间(ms)
  inputPrice?: number; // 每1k tokens输入价格
  outputPrice?: number; // 每1k tokens输出价格
  strengths?: string[]; // 擅长任务类型
}

// Model preset templates
export interface ModelTemplate {
  id: string;
  name: string;
  icon: string;
  description: string;
  modelId: string;
  systemPrompt?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
  config?: Record<string, unknown>;
}

// Legacy usage stats (for backward compatibility)
export interface UsageStats {
  date: string;
  tokens: number;
  requests: number;
}

// New model-level usage stats
export interface ModelUsageStats {
  date: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  requests: number;
}

// Daily aggregated usage with model breakdown
export interface DailyUsage {
  date: string;
  models: Record<string, {
    inputTokens: number;
    outputTokens: number;
    requests: number;
  }>;
  totalInput: number;
  totalOutput: number;
  totalRequests: number;
}

export interface ModelDistribution {
  name: string;
  value: number;
  color: string;
}

export interface SystemConfig {
  apiUrl: string;
  apiKey: string;
  temperature: number;
  maxTokens: number;
  proxyEnabled: boolean;
  proxyUrl?: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
}

export interface ScheduledTask {
  id: string;
  name: string;
  cron: string;
  enabled: boolean;
  lastRun?: string;
  nextRun?: string;
  description?: string;
}

export interface TaskLog {
  id: string;
  taskId: string;
  taskName: string;
  status: 'success' | 'failed' | 'running';
  startTime: string;
  endTime?: string;
  output?: string;
  error?: string;
}

// Model pricing configuration
export interface ModelPricing {
  input: number;      // Price per 1k input tokens
  output: number;     // Price per 1k output tokens
  currency: 'USD' | 'CNY';
}

export type PricingConfig = Record<string, ModelPricing>;

// Usage summary with cost calculation
export interface UsageSummary {
  totalTokens: number;
  totalInput: number;
  totalOutput: number;
  totalRequests: number;
  totalCost: number;
  currency: 'USD' | 'CNY';
  modelBreakdown: Record<string, {
    inputTokens: number;
    outputTokens: number;
    requests: number;
    cost: number;
  }>;
}

// ============================================
// New: Local-First Configuration Types
// ============================================

// Local service connection configuration
export interface LocalConnectionConfig {
  baseUrl: string; // e.g., http://127.0.0.1:18789
  localToken: string; // Local access token (not model API key)
}

// Model metadata for local service
export interface ModelMetadata {
  id: string; // Unique UUID for this metadata entry
  modelId: string; // Actual model name used in API calls, e.g., "gpt-4o"
  provider: string; // Provider name, e.g., "OpenAI", "Anthropic", "Custom-Provider"
  inputPrice: number; // per 1M tokens
  outputPrice: number; // per 1M tokens
  currency: 'USD' | 'CNY';
  isActive: boolean;
  description?: string;
}

// Available provider options (can be extended by user)
export const PROVIDER_OPTIONS = [
  'OpenAI',
  'Anthropic',
  'DeepSeek',
  'Google',
  'Moonshot',
  'Zhipu',
  'Custom',
] as const;
