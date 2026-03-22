import { useState } from 'react';
import { Clock, CheckCircle, XCircle, Loader2, Terminal, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TaskLog } from '@/types';

interface TaskLogViewerProps {
  logs: TaskLog[];
}

export function TaskLogViewer({ logs }: TaskLogViewerProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const getStatusIcon = (status: TaskLog['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-destructive" />;
      case 'running':
        return <Loader2 className="w-4 h-4 text-primary animate-spin" />;
    }
  };

  const getStatusText = (status: TaskLog['status']) => {
    switch (status) {
      case 'success':
        return '成功';
      case 'failed':
        return '失败';
      case 'running':
        return '执行中';
    }
  };

  const formatDuration = (start: string, end?: string) => {
    if (!end) return '-';
    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime();
    const duration = endTime - startTime;
    if (duration < 1000) return `${duration}ms`;
    return `${(duration / 1000).toFixed(1)}s`;
  };

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground mb-3">执行日志</h3>
      {logs.map((log) => (
        <div
          key={log.id}
          className="border border-border rounded-lg overflow-hidden"
        >
          <button
            onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
            className="w-full flex items-center gap-3 p-3 bg-secondary/30 hover:bg-secondary/50 transition-colors"
          >
            {getStatusIcon(log.status)}
            <div className="flex-1 text-left">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{log.taskName}</span>
                <span
                  className={cn(
                    'text-xs px-1.5 py-0.5 rounded',
                    log.status === 'success' && 'bg-green-500/10 text-green-500',
                    log.status === 'failed' && 'bg-destructive/10 text-destructive',
                    log.status === 'running' && 'bg-primary/10 text-primary'
                  )}
                >
                  {getStatusText(log.status)}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                <span>{new Date(log.startTime).toLocaleString('zh-CN')}</span>
                <span>·</span>
                <span>耗时: {formatDuration(log.startTime, log.endTime)}</span>
              </div>
            </div>
            {expandedId === log.id ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </button>

          {expandedId === log.id && (
            <div className="p-3 bg-background border-t border-border">
              {log.output && (
                <div className="mb-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                    <Terminal className="w-3 h-3" />
                    输出
                  </div>
                  <pre className="text-xs font-mono bg-secondary/50 p-2 rounded overflow-x-auto">
                    {log.output}
                  </pre>
                </div>
              )}
              {log.error && (
                <div>
                  <div className="flex items-center gap-2 text-xs text-destructive mb-1">
                    <XCircle className="w-3 h-3" />
                    错误
                  </div>
                  <pre className="text-xs font-mono bg-destructive/10 text-destructive p-2 rounded overflow-x-auto">
                    {log.error}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      ))}

      {logs.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">暂无执行记录</p>
        </div>
      )}
    </div>
  );
}
