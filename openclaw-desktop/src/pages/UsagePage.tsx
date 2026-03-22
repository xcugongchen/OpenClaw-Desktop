import { useEffect, useState, useMemo } from 'react';
import { Download, ArrowUpRight, ArrowDownRight, Loader2, DollarSign, LogIn, LogOut, Hash } from 'lucide-react';
import { ModelStackedChart } from '@/features/usage/ModelStackedChart';
import { ModelCostChart } from '@/features/usage/ModelCostChart';
import { AnimatedNumber } from '@/features/usage/AnimatedNumber';
import { exportToCSV } from '@/lib/export';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SelectToggle } from '@/components/ui/select-toggle';
import { openclawApi } from '@/services/openclaw-api';
import { useAppStore, type TokenUnit } from '@/stores/useAppStore';
import {
  formatTokenNumber,
  formatCurrency,
  type Currency,
} from '@/utils/format';
import type { DailyUsage, UsageSummary } from '@/types';
import { cn } from '@/lib/utils';

// Currency toggle component (dropdown style)
function CurrencyToggle({
  currency,
  onChange,
}: {
  currency: Currency;
  onChange: (c: Currency) => void;
}) {
  return (
    <SelectToggle
      value={currency}
      options={[
        { value: 'USD', label: 'USD ($)' },
        { value: 'CNY', label: 'CNY (¥)' },
      ]}
      onChange={onChange}
    />
  );
}

// Token Unit toggle component (dropdown style)
function TokenUnitToggle({
  unit,
  onChange,
}: {
  unit: TokenUnit;
  onChange: (u: TokenUnit) => void;
}) {
  return (
    <SelectToggle
      value={unit}
      options={[
        { value: 'raw', label: '原始' },
        { value: 'K', label: 'K (千)' },
        { value: 'M', label: 'M (百万)' },
      ]}
      onChange={onChange}
    />
  );
}

// Stat Card Component with comparison
function StatCard({
  title,
  value,
  comparison,
  icon: Icon,
  iconColor,
  isLoading,
  formatter,
  prefix,
}: {
  title: string;
  value: number;
  comparison: { change: number };
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  isLoading: boolean;
  formatter?: (n: number) => string;
  prefix?: string;
}) {
  const isPositive = comparison.change >= 0;
  const displayValue = formatter ? formatter(value) : value.toLocaleString();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className={cn('w-4 h-4', iconColor)} />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-32" />
        ) : (
          <>
            <div className="text-2xl font-bold">
              {prefix}
              {typeof value === 'number' && !formatter ? (
                <AnimatedNumber value={value} duration={2} />
              ) : (
                displayValue
              )}
            </div>
            <div className="flex items-center gap-1 mt-1">
              <span
                className={cn(
                  'text-xs font-medium flex items-center gap-0.5',
                  isPositive ? 'text-green-500' : 'text-red-500'
                )}
              >
                {isPositive ? (
                  <ArrowUpRight className="w-3 h-3" />
                ) : (
                  <ArrowDownRight className="w-3 h-3" />
                )}
                {Math.abs(comparison.change)}%
              </span>
              <span className="text-xs text-muted-foreground">vs 昨日</span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function UsagePage() {
  const { tokenUnit, setTokenUnit } = useAppStore();
  const [currency, setCurrency] = useState<Currency>('USD');
  const [dailyData, setDailyData] = useState<DailyUsage[]>([]);
  const [summary, setSummary] = useState<UsageSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  // Load data
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const data = await openclawApi.getModelUsage(currency);
        setDailyData(data.daily);
        setSummary(data.summary);
      } catch (error) {
        console.error('Failed to load usage data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [currency]);

  // Calculate comparison data (mock)
  const comparisonData = useMemo(() => {
    if (!summary) {
      return {
        totalTokens: { change: 0 },
        totalInput: { change: 0 },
        totalOutput: { change: 0 },
        totalCost: { change: 0 },
      };
    }

    return {
      totalTokens: { change: 12 },
      totalInput: { change: 8 },
      totalOutput: { change: 15 },
      totalCost: { change: -5 },
    };
  }, [summary]);

  const handleExport = async () => {
    if (!summary) return;
    setIsExporting(true);
    try {
      exportToCSV({
        daily: dailyData.map((d) => ({
          date: d.date,
          tokens: d.totalInput + d.totalOutput,
          requests: d.totalRequests,
        })),
        models: Object.entries(summary.modelBreakdown).map(([name, data]) => ({
          name,
          value: Math.round((data.cost / summary.totalCost) * 100) || 0,
          color: '',
        })),
        summary: {
          totalTokens: summary.totalTokens,
          totalRequests: summary.totalRequests,
          avgDailyTokens: Math.round(summary.totalTokens / 30),
        },
      });
    } finally {
      setIsExporting(false);
    }
  };

  // Formatter with token unit
  const tokenFormatter = (value: number) => formatTokenNumber(value, tokenUnit);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">成本与用量分析</h2>
          <p className="text-muted-foreground mt-1">
            精确到模型粒度的 Token 消耗与成本分析
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <TokenUnitToggle unit={tokenUnit} onChange={setTokenUnit} />
          <CurrencyToggle currency={currency} onChange={setCurrency} />
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={isExporting || isLoading}
            className="gap-2"
          >
            {isExporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            导出 CSV
          </Button>
        </div>
      </div>

      {/* Summary Cards - 4 metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="总 Token 量"
          value={summary?.totalTokens || 0}
          comparison={comparisonData.totalTokens}
          icon={Hash}
          iconColor="text-primary"
          isLoading={isLoading}
          formatter={tokenFormatter}
        />
        <StatCard
          title="总输入 Token"
          value={summary?.totalInput || 0}
          comparison={comparisonData.totalInput}
          icon={LogIn}
          iconColor="text-blue-500"
          isLoading={isLoading}
          formatter={tokenFormatter}
        />
        <StatCard
          title="总输出 Token"
          value={summary?.totalOutput || 0}
          comparison={comparisonData.totalOutput}
          icon={LogOut}
          iconColor="text-purple-500"
          isLoading={isLoading}
          formatter={tokenFormatter}
        />
        <StatCard
          title="预估总费用"
          value={summary?.totalCost || 0}
          comparison={comparisonData.totalCost}
          icon={DollarSign}
          iconColor="text-green-500"
          isLoading={isLoading}
          formatter={(v) => formatCurrency(v, currency, false)}
          prefix={currency === 'USD' ? '$' : '¥'}
        />
      </div>

      {/* Charts */}
      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardContent className="p-6">
              <Skeleton className="h-[350px] w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-[350px] w-full" />
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ModelStackedChart data={dailyData} tokenUnit={tokenUnit} />
          {summary && <ModelCostChart summary={summary} currency={currency} />}
        </div>
      )}

      {/* Model Details Table */}
      {!isLoading && summary && (
        <Card>
          <CardHeader>
            <CardTitle>模型详细数据</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                      模型
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                      输入 Token
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                      输出 Token
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                      请求数
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                      占比
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                      预估费用
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(summary.modelBreakdown)
                    .sort((a, b) => b[1].cost - a[1].cost)
                    .map(([model, data]) => (
                      <tr key={model} className="border-b border-border/50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-2.5 h-2.5 rounded-full"
                              style={{
                                backgroundColor:
                                  {
                                    'gpt-4o': '#3b82f6',
                                    'gpt-4-turbo': '#8b5cf6',
                                    'gpt-3.5-turbo': '#06b6d4',
                                    'claude-3-5-sonnet': '#f59e0b',
                                    'claude-3-opus': '#ef4444',
                                    'deepseek-chat': '#10b981',
                                    'deepseek-coder': '#14b8a6',
                                    'gemini-pro': '#ec4899',
                                  }[model] || '#6b7280',
                              }}
                            />
                            <span className="text-sm font-medium text-foreground">
                              {model}
                            </span>
                          </div>
                        </td>
                        <td className="text-right py-3 px-4 text-sm text-muted-foreground">
                          {formatTokenNumber(data.inputTokens, tokenUnit)}
                        </td>
                        <td className="text-right py-3 px-4 text-sm text-muted-foreground">
                          {formatTokenNumber(data.outputTokens, tokenUnit)}
                        </td>
                        <td className="text-right py-3 px-4 text-sm text-muted-foreground">
                          {data.requests.toLocaleString()}
                        </td>
                        <td className="text-right py-3 px-4 text-sm text-muted-foreground">
                          {((data.cost / summary.totalCost) * 100).toFixed(1)}%
                        </td>
                        <td className="text-right py-3 px-4 text-sm font-medium text-foreground">
                          {formatCurrency(data.cost, currency)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
