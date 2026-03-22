import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ModelChartTooltip } from './ChartTooltip';
import type { ModelDistribution } from '@/types';

interface ModelDistributionChartProps {
  data: ModelDistribution[];
}

// Enhanced color palette with different saturations
const enhancedColors = [
  { main: '#3b82f6', light: '#60a5fa', dark: '#2563eb' }, // Blue
  { main: '#8b5cf6', light: '#a78bfa', dark: '#7c3aed' }, // Violet
  { main: '#10b981', light: '#34d399', dark: '#059669' }, // Emerald
  { main: '#f59e0b', light: '#fbbf24', dark: '#d97706' }, // Amber
  { main: '#ef4444', light: '#f87171', dark: '#dc2626' }, // Red
  { main: '#06b6d4', light: '#22d3ee', dark: '#0891b2' }, // Cyan
];

export function ModelDistributionChart({ data }: ModelDistributionChartProps) {
  const total = useMemo(() => {
    return data.reduce((sum, item) => sum + item.value, 0);
  }, [data]);

  // Enhance data with better colors
  const enhancedData = useMemo(() => {
    return data.map((item, index) => ({
      ...item,
      enhancedColor: enhancedColors[index % enhancedColors.length],
      total,
    }));
  }, [data, total]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>模型分布</CardTitle>
        <CardDescription>各模型使用占比</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={enhancedData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
                animationDuration={800}
                animationBegin={200}
              >
                {enhancedData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.enhancedColor.main}
                    stroke={entry.enhancedColor.dark}
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip content={<ModelChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 gap-2 mt-4">
          {enhancedData.map((item) => (
            <div key={item.name} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{
                  background: `linear-gradient(135deg, ${item.enhancedColor.light}, ${item.enhancedColor.main})`,
                }}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.value}%</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
