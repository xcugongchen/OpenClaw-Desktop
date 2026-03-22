// Currency and number formatting utilities

import type { TokenUnit } from '@/stores/useAppStore';

export type Currency = 'USD' | 'CNY';
export type PricingConfig = Record<string, {
  input: number;
  output: number;
  currency: Currency;
}>;

// Exchange rate (1 USD = 7.2 CNY)
const EXCHANGE_RATE = 7.2;

/**
 * Format number with compact notation (K, M only)
 * Examples: 1200 -> 1.2K, 1500000 -> 1.5M, 2000000000 -> 2000.0M
 * Note: Always use M for large numbers, never B
 */
export function formatCompactNumber(num: number, decimals: number = 1): string {
  if (num === 0) return '0';

  const absNum = Math.abs(num);

  // Always use M for numbers >= 1,000,000 (never use B)
  if (absNum >= 1_000_000) {
    return (num / 1_000_000).toFixed(decimals).replace(/\.0+$/, '') + 'M';
  }
  if (absNum >= 1_000) {
    return (num / 1_000).toFixed(decimals).replace(/\.0+$/, '') + 'K';
  }

  return num.toString();
}

/**
 * Format token number based on selected unit
 * Examples:
 *   - raw: 1,234,567
 *   - K: 1,234.6K
 *   - M: 1.2M
 */
export function formatTokenNumber(num: number, unit: TokenUnit, decimals: number = 1): string {
  if (num === 0) return '0';

  switch (unit) {
    case 'raw':
      return num.toLocaleString('en-US');
    case 'K':
      return (num / 1_000).toFixed(decimals).replace(/\.0+$/, '') + 'K';
    case 'M':
      return (num / 1_000_000).toFixed(decimals).replace(/\.0+$/, '') + 'M';
    default:
      return num.toLocaleString('en-US');
  }
}

/**
 * Format number with locale string and optional compact notation
 */
export function formatNumber(num: number, compact: boolean = false, decimals: number = 1): string {
  if (compact) {
    return formatCompactNumber(num, decimals);
  }
  return num.toLocaleString('en-US');
}

/**
 * Format currency with symbol
 */
export function formatCurrency(amount: number, currency: Currency, showSymbol: boolean = true): string {
  const symbol = currency === 'USD' ? '$' : '¥';
  const formatted = amount.toFixed(2);

  if (showSymbol) {
    return `${symbol}${formatted}`;
  }
  return formatted;
}

/**
 * Convert currency
 */
export function convertCurrency(amount: number, from: Currency, to: Currency): number {
  if (from === to) return amount;

  if (from === 'USD' && to === 'CNY') {
    return amount * EXCHANGE_RATE;
  }
  if (from === 'CNY' && to === 'USD') {
    return amount / EXCHANGE_RATE;
  }

  return amount;
}

// Model usage record interface
export interface ModelUsageRecord {
  date: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
}

// Daily aggregated data with model breakdown
export interface DailyModelUsage {
  date: string;
  models: Record<string, {
    inputTokens: number;
    outputTokens: number;
    cost: number;
  }>;
  totalInput: number;
  totalOutput: number;
  totalCost: number;
}

/**
 * Calculate cost for a single record
 */
export function calculateRecordCost(
  inputTokens: number,
  outputTokens: number,
  model: string,
  pricingConfig: PricingConfig,
  targetCurrency: Currency
): number {
  const config = pricingConfig[model];
  if (!config) return 0;

  const inputCost = (inputTokens / 1000) * config.input;
  const outputCost = (outputTokens / 1000) * config.output;
  const totalCost = inputCost + outputCost;

  // Convert to target currency if needed
  if (config.currency !== targetCurrency) {
    return convertCurrency(totalCost, config.currency, targetCurrency);
  }

  return totalCost;
}

/**
 * Calculate total cost from multiple records
 */
export function calculateTotalCost(
  records: ModelUsageRecord[],
  pricingConfig: PricingConfig,
  targetCurrency: Currency
): number {
  return records.reduce((total, record) => {
    return total + calculateRecordCost(
      record.inputTokens,
      record.outputTokens,
      record.model,
      pricingConfig,
      targetCurrency
    );
  }, 0);
}

/**
 * Aggregate daily usage by model
 */
export function aggregateDailyByModel(
  records: ModelUsageRecord[],
  pricingConfig: PricingConfig,
  targetCurrency: Currency
): DailyModelUsage[] {
  const dailyMap: Record<string, DailyModelUsage> = {};

  records.forEach((record) => {
    if (!dailyMap[record.date]) {
      dailyMap[record.date] = {
        date: record.date,
        models: {},
        totalInput: 0,
        totalOutput: 0,
        totalCost: 0,
      };
    }

    const day = dailyMap[record.date];
    const cost = calculateRecordCost(
      record.inputTokens,
      record.outputTokens,
      record.model,
      pricingConfig,
      targetCurrency
    );

    if (!day.models[record.model]) {
      day.models[record.model] = {
        inputTokens: 0,
        outputTokens: 0,
        cost: 0,
      };
    }

    day.models[record.model].inputTokens += record.inputTokens;
    day.models[record.model].outputTokens += record.outputTokens;
    day.models[record.model].cost += cost;

    day.totalInput += record.inputTokens;
    day.totalOutput += record.outputTokens;
    day.totalCost += cost;
  });

  return Object.values(dailyMap).sort((a, b) =>
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );
}

/**
 * Get unique models from records
 */
export function getUniqueModels(records: ModelUsageRecord[]): string[] {
  const models = new Set(records.map((r) => r.model));
  return Array.from(models).sort();
}

/**
 * Calculate summary statistics
 */
export function calculateSummary(
  records: ModelUsageRecord[],
  pricingConfig: PricingConfig,
  targetCurrency: Currency
) {
  const totalInput = records.reduce((sum, r) => sum + r.inputTokens, 0);
  const totalOutput = records.reduce((sum, r) => sum + r.outputTokens, 0);
  const totalTokens = totalInput + totalOutput;
  const totalCost = calculateTotalCost(records, pricingConfig, targetCurrency);

  // Calculate yesterday's data for comparison (mock)
  const yesterdayInput = Math.round(totalInput * 0.92);
  const yesterdayOutput = Math.round(totalOutput * 0.95);
  const yesterdayCost = totalCost * 0.88;

  return {
    totalTokens,
    totalInput,
    totalOutput,
    totalCost,
    comparisons: {
      totalTokens: { change: Math.round(((totalTokens - (yesterdayInput + yesterdayOutput)) / (yesterdayInput + yesterdayOutput)) * 100) },
      totalInput: { change: Math.round(((totalInput - yesterdayInput) / yesterdayInput) * 100) },
      totalOutput: { change: Math.round(((totalOutput - yesterdayOutput) / yesterdayOutput) * 100) },
      totalCost: { change: Math.round(((totalCost - yesterdayCost) / yesterdayCost) * 100) },
    },
  };
}

// Model color palette (for consistent coloring across charts)
export const MODEL_COLORS: Record<string, string> = {
  'gpt-4o': '#3b82f6',           // Blue
  'gpt-4-turbo': '#8b5cf6',      // Violet
  'gpt-4': '#6366f1',            // Indigo
  'gpt-3.5-turbo': '#06b6d4',    // Cyan
  'claude-3-5-sonnet': '#f59e0b', // Amber
  'claude-3-opus': '#ef4444',    // Red
  'claude-3-sonnet': '#f97316',  // Orange
  'deepseek-chat': '#10b981',    // Emerald
  'deepseek-coder': '#14b8a6',   // Teal
  'gemini-pro': '#ec4899',       // Pink
  'gemini-ultra': '#d946ef',     // Fuchsia
  'default': '#6b7280',          // Gray
};

/**
 * Get color for a model
 */
export function getModelColor(model: string): string {
  return MODEL_COLORS[model] || MODEL_COLORS.default;
}
