import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DailyChartTooltip } from './ChartTooltip';
import type { UsageStats } from '@/types';

interface TokenChartProps {
  data: UsageStats[];
  viewMode: 'daily' | 'monthly';
}

export function TokenChart({ data, viewMode }: TokenChartProps) {
  const chartData = useMemo(() => {
    if (viewMode === 'daily') {
      return data.map((item) => ({
        ...item,
        displayDate: item.date.slice(5), // MM-DD
      }));
    }

    // Aggregate by month
    const monthly: Record<string, { tokens: number; requests: number; month: string }> = {};
    data.forEach((item) => {
      const month = item.date.slice(0, 7); // YYYY-MM
      if (!monthly[month]) {
        monthly[month] = { tokens: 0, requests: 0, month };
      }
      monthly[month].tokens += item.tokens;
      monthly[month].requests += item.requests;
    });

    return Object.values(monthly).map((item) => ({
      ...item,
      displayDate: item.month,
      date: item.month,
    }));
  }, [data, viewMode]);

  const totalTokens = useMemo(() => {
    return chartData.reduce((sum, item) => sum + item.tokens, 0);
  }, [chartData]);

  const totalRequests = useMemo(() => {
    return chartData.reduce((sum, item) => sum + item.requests, 0);
  }, [chartData]);

  // Find max value for color intensity
  const maxTokens = useMemo(() => {
    return Math.max(...chartData.map((d) => d.tokens));
  }, [chartData]);

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle>Token 消耗趋势</CardTitle>
            <CardDescription>
              {viewMode === 'daily' ? '过去 30 天' : '按月统计'}的 Token 使用情况
            </CardDescription>
          </div>
          <div className="flex gap-4 text-sm">
            <div className="text-right">
              <p className="text-muted-foreground text-xs">总 Token</p>
              <p className="font-semibold text-foreground">{totalTokens.toLocaleString()}</p>
            </div>
            <div className="text-right">
              <p className="text-muted-foreground text-xs">总请求</p>
              <p className="font-semibold text-foreground">{totalRequests.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="tokenGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#60a5fa" stopOpacity={1} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.8} />
                </linearGradient>
                <linearGradient id="tokenGradientHover" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#93c5fd" stopOpacity={1} />
                  <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.9} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 17%)" vertical={false} />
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
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<DailyChartTooltip />} cursor={{ fill: 'hsl(217 33% 17% / 0.3)' }} />
              <Bar
                dataKey="tokens"
                fill="url(#tokenGradient)"
                radius={[4, 4, 0, 0]}
                maxBarSize={50}
                animationDuration={1000}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.tokens > maxTokens * 0.8 ? 'url(#tokenGradientHover)' : 'url(#tokenGradient)'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
