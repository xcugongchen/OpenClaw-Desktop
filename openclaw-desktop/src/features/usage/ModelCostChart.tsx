import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, getModelColor, type Currency } from '@/utils/format';
import type { UsageSummary } from '@/types';

interface ModelCostChartProps {
  summary: UsageSummary;
  currency: Currency;
}

interface PieDataItem {
  name: string;
  value: number;
  color: string;
}

// Custom tooltip for cost pie chart
function CostTooltip({
  active,
  payload,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ payload: PieDataItem }>;
  currency: Currency;
}) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-card border border-border rounded-lg shadow-lg p-3 min-w-[160px]">
        <div className="flex items-center gap-2 mb-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: data.color }}
          />
          <span className="text-sm font-medium text-foreground">{data.name}</span>
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-muted-foreground">成本</span>
            <span className="text-sm font-medium text-foreground">
              {formatCurrency(data.value, currency)}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
}

export function ModelCostChart({ summary, currency }: ModelCostChartProps) {
  // Transform model breakdown to pie chart data
  const pieData: PieDataItem[] = useMemo(() => {
    return Object.entries(summary.modelBreakdown)
      .map(([model, data]) => ({
        name: model,
        value: data.cost,
        color: getModelColor(model),
      }))
      .filter((item) => item.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [summary]);

  const totalCost = useMemo(() => {
    return pieData.reduce((sum, item) => sum + item.value, 0);
  }, [pieData]);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <CardTitle>模型成本分布</CardTitle>
            <CardDescription>按模型细分的成本占比</CardDescription>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">总计</p>
            <p className="text-lg font-semibold text-foreground">
              {formatCurrency(totalCost, currency)}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
                animationDuration={800}
                animationBegin={200}
              >
                {pieData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    strokeWidth={0}
                  />
                ))}
              </Pie>
              <Tooltip content={<CostTooltip currency={currency} />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="grid grid-cols-1 gap-1 mt-4 max-h-[150px] overflow-y-auto">
          {pieData.map((item) => (
            <div key={item.name} className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2">
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-foreground truncate">{item.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">
                  {((item.value / totalCost) * 100).toFixed(1)}%
                </span>
                <span className="text-sm font-medium text-foreground w-16 text-right">
                  {formatCurrency(item.value, currency, false)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
