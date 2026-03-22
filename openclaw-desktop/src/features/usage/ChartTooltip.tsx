interface DailyTooltipPayload {
  date: string;
  tokens: number;
  requests: number;
  displayDate?: string;
}

interface ModelTooltipPayload {
  name: string;
  value: number;
  color: string;
  total?: number;
}

interface DailyChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: DailyTooltipPayload;
  }>;
  label?: string;
}

interface ModelChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: ModelTooltipPayload;
  }>;
}

export function DailyChartTooltip({
  active,
  payload,
}: DailyChartTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-card border border-border rounded-lg shadow-lg p-3 min-w-[160px]">
        <p className="text-sm font-medium text-foreground mb-2">
          {data.date}
        </p>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span className="text-xs text-muted-foreground">Token 消耗</span>
            </div>
            <span className="text-sm font-medium text-foreground">
              {data.tokens.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-accent" />
              <span className="text-xs text-muted-foreground">请求次数</span>
            </div>
            <span className="text-sm font-medium text-foreground">
              {data.requests.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
}

export function ModelChartTooltip({
  active,
  payload,
}: ModelChartTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const total = data.total || 100;
    const absoluteValue = Math.round((data.value / 100) * total * 1000); // Simulated token count

    return (
      <div className="bg-card border border-border rounded-lg shadow-lg p-3 min-w-[160px]">
        <div className="flex items-center gap-2 mb-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: data.color }}
          />
          <span className="text-sm font-medium text-foreground">
            {data.name}
          </span>
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-muted-foreground">使用占比</span>
            <span className="text-sm font-medium text-foreground">
              {data.value}%
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-muted-foreground">约计 Token</span>
            <span className="text-sm font-medium text-foreground">
              ~{(absoluteValue / 1000).toFixed(1)}k
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
}
