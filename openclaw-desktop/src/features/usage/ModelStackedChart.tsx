import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatTokenNumber, getModelColor } from '@/utils/format';
import type { TokenUnit } from '@/stores/useAppStore';
import type { DailyUsage } from '@/types';

interface ModelStackedChartProps {
  data: DailyUsage[];
  tokenUnit: TokenUnit;
}

// Custom tooltip for stacked bar chart
function StackedTooltip({
  active,
  payload,
  label,
  tokenUnit,
}: {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
    dataKey: string;
  }>;
  label?: string;
  tokenUnit: TokenUnit;
}) {
  if (active && payload && payload.length) {
    // Filter out total and only show model data
    const modelPayloads = payload.filter((p) => p.dataKey !== 'total');
    const total = modelPayloads.reduce((sum, p) => sum + (p.value || 0), 0);

    return (
      <div className="bg-card border border-border rounded-lg shadow-lg p-3 min-w-[200px]">
        <p className="text-sm font-medium text-foreground mb-2">{label}</p>
        <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
          {modelPayloads
            .filter((p) => p.value > 0)
            .sort((a, b) => (b.value || 0) - (a.value || 0))
            .map((entry, index) => (
              <div key={index} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-xs text-muted-foreground">{entry.name}</span>
                </div>
                <span className="text-sm font-medium text-foreground">
                  {formatTokenNumber(entry.value || 0, tokenUnit)}
                </span>
              </div>
            ))}
        </div>
        <div className="border-t border-border mt-2 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">当日总计</span>
            <span className="text-sm font-bold text-foreground">
              {formatTokenNumber(total, tokenUnit)}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
}

export function ModelStackedChart({ data, tokenUnit }: ModelStackedChartProps) {
  // Get all unique models from data
  const allModels = useMemo(() => {
    const models = new Set<string>();
    data.forEach((day) => {
      Object.keys(day.models).forEach((model) => models.add(model));
    });
    return Array.from(models).sort();
  }, [data]);

  // Transform data for Recharts
  const chartData = useMemo(() => {
    return data.map((day) => {
      const row: Record<string, number | string> = {
        date: day.date,
        displayDate: day.date.slice(5), // MM-DD
        total: day.totalInput + day.totalOutput,
      };

      allModels.forEach((model) => {
        const modelData = day.models[model];
        row[model] = modelData
          ? modelData.inputTokens + modelData.outputTokens
          : 0;
      });

      return row;
    });
  }, [data, allModels]);

  // Calculate totals per model
  const modelTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    allModels.forEach((model) => {
      totals[model] = data.reduce((sum, day) => {
        const modelData = day.models[model];
        return sum + (modelData ? modelData.inputTokens + modelData.outputTokens : 0);
      }, 0);
    });
    return totals;
  }, [data, allModels]);

  // Sort models by total usage (descending) for legend
  const sortedModels = useMemo(() => {
    return [...allModels].sort((a, b) => modelTotals[b] - modelTotals[a]);
  }, [allModels, modelTotals]);

  // Calculate grand total
  const grandTotal = useMemo(() => {
    return Object.values(modelTotals).reduce((sum, val) => sum + val, 0);
  }, [modelTotals]);

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle>模型使用分布</CardTitle>
            <CardDescription>按模型细分的每日 Token 消耗堆叠图</CardDescription>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">30天总计</p>
            <p className="text-lg font-semibold text-foreground">
              {formatTokenNumber(grandTotal, tokenUnit)}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(217 33% 17%)"
                vertical={false}
              />
              <XAxis
                dataKey="displayDate"
                stroke="hsl(215 20% 65%)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
                minTickGap={30}
              />
              <YAxis
                stroke="hsl(215 20% 65%)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => formatTokenNumber(value, tokenUnit, 0)}
              />
              <Tooltip
                content={<StackedTooltip tokenUnit={tokenUnit} />}
                cursor={{ fill: 'hsl(217 33% 17% / 0.3)' }}
              />
              <Legend
                wrapperStyle={{ paddingTop: '20px' }}
                formatter={(value) => (
                  <span className="text-xs text-muted-foreground">
                    {value}
                    <span className="ml-1 text-xs opacity-60">
                      ({formatTokenNumber(modelTotals[value] || 0, tokenUnit)})
                    </span>
                  </span>
                )}
              />
              {sortedModels.map((model) => (
                <Bar
                  key={model}
                  dataKey={model}
                  stackId="total"
                  fill={getModelColor(model)}
                  radius={[0, 0, 0, 0]}
                  maxBarSize={40}
                  animationDuration={800}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
