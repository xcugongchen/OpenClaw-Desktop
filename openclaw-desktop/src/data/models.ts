import type { ModelOption, ModelTemplate } from '@/types';

// Provider icons/colors mapping
export const PROVIDER_CONFIG = {
  openai: {
    name: 'OpenAI',
    color: '#3b82f6', // blue-500
    icon: '☁️',
    bgColor: 'bg-blue-500/10',
    textColor: 'text-blue-500',
  },
  anthropic: {
    name: 'Anthropic',
    color: '#8b5cf6', // violet-500
    icon: '🧠',
    bgColor: 'bg-violet-500/10',
    textColor: 'text-violet-500',
  },
  deepseek: {
    name: 'DeepSeek',
    color: '#10b981', // emerald-500
    icon: '🚀',
    bgColor: 'bg-emerald-500/10',
    textColor: 'text-emerald-500',
  },
  others: {
    name: 'Others',
    color: '#6b7280', // gray-500
    icon: '🔧',
    bgColor: 'bg-gray-500/10',
    textColor: 'text-gray-500',
  },
};

// Mock model data
export const MOCK_MODELS: ModelOption[] = [
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'openai',
    isPaid: true,
    description: 'OpenAI 最新旗舰模型，多模态能力强',
    avgResponseTime: 1200,
    inputPrice: 0.005,
    outputPrice: 0.015,
    strengths: ['代码生成', '逻辑推理', '创意写作', '多语言'],
  },
  {
    id: 'gpt-4-turbo',
    name: 'GPT-4 Turbo',
    provider: 'openai',
    isPaid: true,
    description: '高性能模型，适合复杂任务',
    avgResponseTime: 1500,
    inputPrice: 0.01,
    outputPrice: 0.03,
    strengths: ['复杂推理', '长文本处理', '专业分析'],
  },
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    provider: 'openai',
    isPaid: true,
    description: '性价比高，适合日常对话',
    avgResponseTime: 800,
    inputPrice: 0.0005,
    outputPrice: 0.0015,
    strengths: ['日常对话', '快速响应', '基础代码'],
  },
  {
    id: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'anthropic',
    isPaid: true,
    description: 'Anthropic 平衡型模型，擅长长文本',
    avgResponseTime: 1400,
    inputPrice: 0.003,
    outputPrice: 0.015,
    strengths: ['长文本处理', '代码审查', '文档理解', '安全性'],
  },
  {
    id: 'claude-3-opus',
    name: 'Claude 3 Opus',
    provider: 'anthropic',
    isPaid: true,
    description: 'Anthropic 最强模型，顶级推理能力',
    avgResponseTime: 2000,
    inputPrice: 0.015,
    outputPrice: 0.075,
    strengths: ['复杂推理', '学术研究', '深度分析'],
  },
  {
    id: 'deepseek-chat',
    name: 'DeepSeek Chat',
    provider: 'deepseek',
    isPaid: false,
    description: '国产开源模型，中文表现优秀',
    avgResponseTime: 1000,
    inputPrice: 0.00014,
    outputPrice: 0.00028,
    strengths: ['中文对话', '代码生成', '数学推理'],
  },
  {
    id: 'deepseek-coder',
    name: 'DeepSeek Coder',
    provider: 'deepseek',
    isPaid: false,
    isExperimental: true,
    description: '专为编程优化的模型',
    avgResponseTime: 1100,
    inputPrice: 0.00014,
    outputPrice: 0.00028,
    strengths: ['代码补全', 'Bug修复', '代码解释'],
  },
];

// Default model ID
export const DEFAULT_MODEL_ID = 'gpt-4o';

// Model preset templates
export const MODEL_TEMPLATES: ModelTemplate[] = [
  {
    id: 'coding',
    name: '写代码模式',
    icon: '💻',
    description: '切换到最适合编程的模型组合',
    modelId: 'gpt-4o',
    systemPrompt: 'You are an expert programmer. Provide clean, efficient, and well-documented code.',
  },
  {
    id: 'creative',
    name: '创意写作模式',
    icon: '✍️',
    description: '适合创意写作和内容生成',
    modelId: 'claude-3-5-sonnet',
    systemPrompt: 'You are a creative writing assistant. Help with storytelling, copywriting, and content creation.',
  },
  {
    id: 'analysis',
    name: '数据分析模式',
    icon: '📊',
    description: '适合数据处理和逻辑分析',
    modelId: 'gpt-4-turbo',
    systemPrompt: 'You are a data analysis expert. Help analyze data, create visualizations, and extract insights.',
  },
];

// Get model by ID
export function getModelById(id: string): ModelOption | undefined {
  return MOCK_MODELS.find((m) => m.id === id);
}

// Get default model
export function getDefaultModel(): ModelOption {
  return getModelById(DEFAULT_MODEL_ID) || MOCK_MODELS[0];
}

// Filter models by search query
export function filterModels(query: string): ModelOption[] {
  const lowerQuery = query.toLowerCase();
  return MOCK_MODELS.filter(
    (m) =>
      m.id.toLowerCase().includes(lowerQuery) ||
      m.name.toLowerCase().includes(lowerQuery) ||
      m.provider.toLowerCase().includes(lowerQuery)
  );
}

// Recommend model based on content
export function recommendModel(content: string): ModelOption {
  const lowerContent = content.toLowerCase();

  // Code-related keywords
  const codeKeywords = ['代码', 'code', '编程', 'programming', 'bug', 'debug', '函数', 'class', 'api'];
  if (codeKeywords.some((k) => lowerContent.includes(k))) {
    return getModelById('deepseek-coder') || MOCK_MODELS[0];
  }

  // Creative writing keywords
  const creativeKeywords = ['写', '故事', 'story', '创意', 'creative', '文案', 'copy'];
  if (creativeKeywords.some((k) => lowerContent.includes(k))) {
    return getModelById('claude-3-5-sonnet') || MOCK_MODELS[0];
  }

  // Analysis keywords
  const analysisKeywords = ['分析', 'analyze', '数据', 'data', '报告', 'report'];
  if (analysisKeywords.some((k) => lowerContent.includes(k))) {
    return getModelById('gpt-4-turbo') || MOCK_MODELS[0];
  }

  // Default to GPT-4o
  return getModelById('gpt-4o') || MOCK_MODELS[0];
}
