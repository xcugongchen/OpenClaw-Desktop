import type {
  Session,
  Message,
  Skill,
  UsageStats,
  ModelUsageStats,
  DailyUsage,
  ModelDistribution,
  SystemConfig,
  ScheduledTask,
  TaskLog,
  PricingConfig,
  UsageSummary,
} from '@/types';

// Model pricing configuration (Mock)
export const DEFAULT_PRICING_CONFIG: PricingConfig = {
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

// Exchange rate
const EXCHANGE_RATE = 7.2;

// Mock data store
let mockSessions: Session[] = [
  {
    id: '1',
    title: '代码优化讨论',
    lastMessage: '请帮我优化这段 Python 代码的性能...',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    messageCount: 12,
  },
  {
    id: '2',
    title: 'API 设计咨询',
    lastMessage: 'RESTful API 的最佳实践是什么？',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    messageCount: 8,
  },
  {
    id: '3',
    title: '数据库架构',
    lastMessage: '如何设计一个高并发的数据库架构？',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
    messageCount: 24,
  },
];

const mockMessages: Record<string, Message[]> = {
  '1': [
    { id: '1', role: 'user', content: '请帮我优化这段 Python 代码的性能...', timestamp: new Date(Date.now() - 1000 * 60 * 10) },
    { id: '2', role: 'assistant', content: '当然！请分享您的代码，我会帮您分析并提供优化建议。', timestamp: new Date(Date.now() - 1000 * 60 * 9) },
  ],
  '2': [
    { id: '1', role: 'user', content: 'RESTful API 的最佳实践是什么？', timestamp: new Date(Date.now() - 1000 * 60 * 35) },
    { id: '2', role: 'assistant', content: 'RESTful API 的最佳实践包括...', timestamp: new Date(Date.now() - 1000 * 60 * 30) },
  ],
  '3': [
    { id: '1', role: 'user', content: '如何设计一个高并发的数据库架构？', timestamp: new Date(Date.now() - 1000 * 60 * 130) },
    { id: '2', role: 'assistant', content: '高并发数据库架构设计要点...', timestamp: new Date(Date.now() - 1000 * 60 * 125) },
  ],
};

let mockSkills: Skill[] = [
  { id: '1', name: '代码助手', description: '帮助编写、优化和调试代码，支持多种编程语言', icon: 'Code', enabled: true, config: { languages: ['Python', 'TypeScript', 'Rust'] } },
  { id: '2', name: '文档生成', description: '自动生成代码文档和 API 文档', icon: 'FileText', enabled: true, config: { format: 'markdown' } },
  { id: '3', name: '数据分析', description: '分析数据并提供可视化建议', icon: 'BarChart3', enabled: false, config: { maxRows: 10000 } },
  { id: '4', name: '翻译助手', description: '支持多语言翻译和本地化', icon: 'Languages', enabled: true, config: { sourceLang: 'auto', targetLang: 'zh' } },
  { id: '5', name: '图像识别', description: '识别图像内容并生成描述', icon: 'Image', enabled: false, config: { maxSize: '5MB' } },
];

const mockTasks: ScheduledTask[] = [
  { id: '1', name: '每日数据备份', cron: '0 2 * * *', enabled: true, lastRun: '2024-03-20 02:00', nextRun: '2024-03-21 02:00', description: '自动备份数据库到云存储' },
  { id: '2', name: '清理临时文件', cron: '0 */6 * * *', enabled: true, lastRun: '2024-03-20 18:00', nextRun: '2024-03-21 00:00', description: '清理超过7天的临时文件' },
  { id: '3', name: '生成报表', cron: '0 9 * * 1', enabled: false, lastRun: '2024-03-18 09:00', nextRun: '2024-03-25 09:00', description: '每周一生成业务报表' },
];

const mockTaskLogs: TaskLog[] = [
  { id: '1', taskId: '1', taskName: '每日数据备份', status: 'success', startTime: '2024-03-20 02:00:00', endTime: '2024-03-20 02:05:23', output: '备份完成，共 1.2GB 数据' },
  { id: '2', taskId: '2', taskName: '清理临时文件', status: 'success', startTime: '2024-03-20 18:00:00', endTime: '2024-03-20 18:00:15', output: '清理了 156 个临时文件' },
];

// Available models for mock data generation
const AVAILABLE_MODELS = [
  'gpt-4o',
  'gpt-4-turbo',
  'gpt-3.5-turbo',
  'claude-3-5-sonnet',
  'claude-3-opus',
  'deepseek-chat',
  'deepseek-coder',
  'gemini-pro',
];

// Generate mock model-level usage data
function generateMockModelUsage(days: number = 30): ModelUsageStats[] {
  const data: ModelUsageStats[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    // Generate 3-6 model entries per day
    const numModels = Math.floor(Math.random() * 4) + 3;
    const shuffled = [...AVAILABLE_MODELS].sort(() => 0.5 - Math.random());
    const selectedModels = shuffled.slice(0, numModels);

    selectedModels.forEach((model) => {
      // Different models have different usage patterns
      let baseInput = 5000;
      let baseOutput = 2000;

      if (model.includes('gpt-4')) {
        baseInput = 15000;
        baseOutput = 8000;
      } else if (model.includes('claude')) {
        baseInput = 12000;
        baseOutput = 6000;
      } else if (model.includes('deepseek')) {
        baseInput = 25000;
        baseOutput = 10000;
      }

      // Add randomness
      const inputTokens = Math.floor(baseInput * (0.5 + Math.random()));
      const outputTokens = Math.floor(baseOutput * (0.5 + Math.random()));
      const requests = Math.floor((inputTokens + outputTokens) / 2000) + 1;

      data.push({
        date: dateStr,
        model,
        inputTokens,
        outputTokens,
        requests,
      });
    });
  }

  return data;
}

// Calculate cost for a record
function calculateCost(
  inputTokens: number,
  outputTokens: number,
  model: string,
  pricingConfig: PricingConfig,
  targetCurrency: 'USD' | 'CNY'
): number {
  const config = pricingConfig[model];
  if (!config) return 0;

  const inputCost = (inputTokens / 1000) * config.input;
  const outputCost = (outputTokens / 1000) * config.output;
  let totalCost = inputCost + outputCost;

  // Convert currency if needed
  if (config.currency !== targetCurrency) {
    totalCost = targetCurrency === 'CNY' ? totalCost * EXCHANGE_RATE : totalCost / EXCHANGE_RATE;
  }

  return totalCost;
}

// Aggregate daily usage by model
function aggregateDailyUsage(
  records: ModelUsageStats[],
  _pricingConfig: PricingConfig,
  _targetCurrency: 'USD' | 'CNY'
): DailyUsage[] {
  const dailyMap: Record<string, DailyUsage> = {};

  records.forEach((record) => {
    if (!dailyMap[record.date]) {
      dailyMap[record.date] = {
        date: record.date,
        models: {},
        totalInput: 0,
        totalOutput: 0,
        totalRequests: 0,
      };
    }

    const day = dailyMap[record.date];

    day.models[record.model] = {
      inputTokens: record.inputTokens,
      outputTokens: record.outputTokens,
      requests: record.requests,
    };

    day.totalInput += record.inputTokens;
    day.totalOutput += record.outputTokens;
    day.totalRequests += record.requests;
  });

  return Object.values(dailyMap).sort((a, b) =>
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );
}

// Calculate usage summary
function calculateUsageSummary(
  records: ModelUsageStats[],
  pricingConfig: PricingConfig,
  targetCurrency: 'USD' | 'CNY'
): UsageSummary {
  const totalInput = records.reduce((sum, r) => sum + r.inputTokens, 0);
  const totalOutput = records.reduce((sum, r) => sum + r.outputTokens, 0);
  const totalRequests = records.reduce((sum, r) => sum + r.requests, 0);

  // Calculate model breakdown
  const modelBreakdown: UsageSummary['modelBreakdown'] = {};
  records.forEach((record) => {
    if (!modelBreakdown[record.model]) {
      modelBreakdown[record.model] = {
        inputTokens: 0,
        outputTokens: 0,
        requests: 0,
        cost: 0,
      };
    }

    const cost = calculateCost(
      record.inputTokens,
      record.outputTokens,
      record.model,
      pricingConfig,
      targetCurrency
    );

    modelBreakdown[record.model].inputTokens += record.inputTokens;
    modelBreakdown[record.model].outputTokens += record.outputTokens;
    modelBreakdown[record.model].requests += record.requests;
    modelBreakdown[record.model].cost += cost;
  });

  const totalCost = Object.values(modelBreakdown).reduce((sum, m) => sum + m.cost, 0);

  return {
    totalTokens: totalInput + totalOutput,
    totalInput,
    totalOutput,
    totalRequests,
    totalCost,
    currency: targetCurrency,
    modelBreakdown,
  };
}

// Generate mock data
const mockModelUsageData = generateMockModelUsage(30);

// Mock data for sessions
export function mockGetSessions(): Session[] {
  return [...mockSessions];
}

export function mockCreateSession(title: string): Session {
  const newSession: Session = {
    id: Date.now().toString(),
    title,
    lastMessage: '',
    timestamp: new Date(),
    messageCount: 0,
  };
  mockSessions = [newSession, ...mockSessions];
  mockMessages[newSession.id] = [];
  return newSession;
}

export function mockDeleteSession(id: string): void {
  mockSessions = mockSessions.filter((s) => s.id !== id);
  delete mockMessages[id];
}

export function mockUpdateSessionTitle(id: string, title: string): void {
  const session = mockSessions.find((s) => s.id === id);
  if (session) {
    session.title = title;
  }
}

// Mock messages
export function mockGetMessages(sessionId: string): Message[] {
  return mockMessages[sessionId] || [];
}

export async function mockSendMessage(
  sessionId: string,
  content: string,
  modelId?: string
): Promise<Message> {
  const userMessage: Message = {
    id: Date.now().toString(),
    role: 'user',
    content,
    timestamp: new Date(),
  };

  if (!mockMessages[sessionId]) {
    mockMessages[sessionId] = [];
  }
  mockMessages[sessionId].push(userMessage);

  const session = mockSessions.find((s) => s.id === sessionId);
  if (session) {
    session.lastMessage = content;
    session.timestamp = new Date();
    session.messageCount = mockMessages[sessionId].length;
    // Store current model in session if provided
    if (modelId) {
      session.currentModel = modelId;
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Generate different responses based on model
  let responseContent = `我收到了您的消息："${content}"\n\n`;
  if (modelId) {
    responseContent += `[使用模型: ${modelId}]\n\n`;
  }
  responseContent += '这是一个模拟回复。';

  const assistantMessage: Message = {
    id: (Date.now() + 1).toString(),
    role: 'assistant',
    content: responseContent,
    timestamp: new Date(),
  };

  mockMessages[sessionId].push(assistantMessage);

  if (session) {
    session.lastMessage = assistantMessage.content.slice(0, 50) + '...';
    session.messageCount = mockMessages[sessionId].length;
  }

  return assistantMessage;
}

// Mock data for usage statistics (legacy)
export function mockGetStats(): { daily: UsageStats[]; models: ModelDistribution[] } {
  const daily: UsageStats[] = [];
  const today = new Date();

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    daily.push({
      date: date.toISOString().split('T')[0],
      tokens: Math.floor(Math.random() * 50000) + 10000,
      requests: Math.floor(Math.random() * 200) + 50,
    });
  }

  const models: ModelDistribution[] = [
    { name: 'GPT-4', value: 45, color: '#3b82f6' },
    { name: 'GPT-3.5', value: 30, color: '#8b5cf6' },
    { name: 'Claude', value: 15, color: '#10b981' },
    { name: '其他', value: 10, color: '#6b7280' },
  ];

  return { daily, models };
}

// New: Get model-level usage data
export function mockGetModelUsage(currency: 'USD' | 'CNY' = 'USD'): {
  records: ModelUsageStats[];
  daily: DailyUsage[];
  summary: UsageSummary;
} {
  const records = mockModelUsageData;
  const daily = aggregateDailyUsage(records, DEFAULT_PRICING_CONFIG, currency);
  const summary = calculateUsageSummary(records, DEFAULT_PRICING_CONFIG, currency);

  return { records, daily, summary };
}

// New: Get pricing configuration
export function mockGetPricingConfig(): PricingConfig {
  return { ...DEFAULT_PRICING_CONFIG };
}

// New: Update pricing configuration
export function mockUpdatePricingConfig(config: PricingConfig): void {
  Object.assign(DEFAULT_PRICING_CONFIG, config);
}

// Mock data for skills
export function mockGetSkills(): Skill[] {
  return [...mockSkills];
}

export function mockUpdateSkill(skill: Skill): void {
  const index = mockSkills.findIndex((s) => s.id === skill.id);
  if (index !== -1) {
    mockSkills[index] = skill;
  }
}

export function mockToggleSkill(id: string, enabled: boolean): void {
  const skill = mockSkills.find((s) => s.id === id);
  if (skill) {
    skill.enabled = enabled;
  }
}

export function mockDeleteSkill(id: string): void {
  mockSkills = mockSkills.filter((s) => s.id !== id);
}

export function mockUploadSkill(skill: Omit<Skill, 'id'>): Skill {
  const newSkill: Skill = {
    ...skill,
    id: Date.now().toString(),
  };
  mockSkills.push(newSkill);
  return newSkill;
}

// Mock system config
export function mockGetSystemConfig(): SystemConfig {
  return {
    apiUrl: 'http://127.0.0.1:18789',
    apiKey: 'sk-openclaw-demo-key',
    temperature: 0.7,
    maxTokens: 4096,
    proxyEnabled: false,
    proxyUrl: '',
  };
}

// Mock tasks
export function mockGetTasks(): ScheduledTask[] {
  return [...mockTasks];
}

export function mockCreateTask(task: Omit<ScheduledTask, 'id'>): ScheduledTask {
  const newTask: ScheduledTask = {
    ...task,
    id: Date.now().toString(),
  };
  mockTasks.push(newTask);
  return newTask;
}

export function mockUpdateTask(task: ScheduledTask): void {
  const index = mockTasks.findIndex((t) => t.id === task.id);
  if (index !== -1) {
    mockTasks[index] = task;
  }
}

export function mockDeleteTask(id: string): void {
  const index = mockTasks.findIndex((t) => t.id === id);
  if (index !== -1) {
    mockTasks.splice(index, 1);
  }
}

export function mockGetTaskLogs(taskId?: string): TaskLog[] {
  if (taskId) {
    return mockTaskLogs.filter((log) => log.taskId === taskId);
  }
  return [...mockTaskLogs];
}

// Real API client
export const openclawApi = {
  baseURL: 'http://127.0.0.1:18789',

  setBaseURL(url: string) {
    this.baseURL = url;
  },

  // Sessions
  async getSessions(): Promise<Session[]> {
    return mockGetSessions();
  },

  async createSession(title: string): Promise<Session> {
    return mockCreateSession(title);
  },

  async deleteSession(id: string): Promise<void> {
    return mockDeleteSession(id);
  },

  async updateSessionTitle(id: string, title: string): Promise<void> {
    return mockUpdateSessionTitle(id, title);
  },

  // Messages
  async getMessages(sessionId: string): Promise<Message[]> {
    return mockGetMessages(sessionId);
  },

  async sendMessage(sessionId: string, content: string, modelId?: string): Promise<Message> {
    return mockSendMessage(sessionId, content, modelId);
  },

  // Stats (legacy)
  async getStats(): Promise<{ daily: UsageStats[]; models: ModelDistribution[] }> {
    return mockGetStats();
  },

  // New: Model-level usage
  async getModelUsage(currency: 'USD' | 'CNY' = 'USD'): Promise<{
    records: ModelUsageStats[];
    daily: DailyUsage[];
    summary: UsageSummary;
  }> {
    return mockGetModelUsage(currency);
  },

  // New: Pricing config
  async getPricingConfig(): Promise<PricingConfig> {
    return mockGetPricingConfig();
  },

  async updatePricingConfig(config: PricingConfig): Promise<void> {
    return mockUpdatePricingConfig(config);
  },

  // Skills
  async getSkills(): Promise<Skill[]> {
    return mockGetSkills();
  },

  async updateSkill(skill: Skill): Promise<void> {
    return mockUpdateSkill(skill);
  },

  async toggleSkill(id: string, enabled: boolean): Promise<void> {
    return mockToggleSkill(id, enabled);
  },

  async deleteSkill(id: string): Promise<void> {
    return mockDeleteSkill(id);
  },

  async uploadSkill(skill: Omit<Skill, 'id'>): Promise<Skill> {
    return mockUploadSkill(skill);
  },

  // System Config
  async getSystemConfig(): Promise<SystemConfig> {
    return mockGetSystemConfig();
  },

  // Tasks
  async getTasks(): Promise<ScheduledTask[]> {
    return mockGetTasks();
  },

  async createTask(task: Omit<ScheduledTask, 'id'>): Promise<ScheduledTask> {
    return mockCreateTask(task);
  },

  async updateTask(task: ScheduledTask): Promise<void> {
    return mockUpdateTask(task);
  },

  async deleteTask(id: string): Promise<void> {
    return mockDeleteTask(id);
  },

  async getTaskLogs(taskId?: string): Promise<TaskLog[]> {
    return mockGetTaskLogs(taskId);
  },
};
