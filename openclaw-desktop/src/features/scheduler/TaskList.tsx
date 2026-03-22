import { useState } from 'react';
import { Clock, Play, Trash2, Edit2, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { ScheduledTask } from '@/types';

interface TaskListProps {
  tasks: ScheduledTask[];
  onToggle: (id: string, enabled: boolean) => void;
  onEdit: (task: ScheduledTask) => void;
  onDelete: (id: string) => void;
  onRunNow: (id: string) => void;
}

export function TaskList({ tasks, onToggle, onEdit, onDelete, onRunNow }: TaskListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    if (deletingId === id) {
      onDelete(id);
      setDeletingId(null);
    } else {
      setDeletingId(id);
      setTimeout(() => setDeletingId(null), 3000);
    }
  };

  const getCronDescription = (cron: string) => {
    const descriptions: Record<string, string> = {
      '0 2 * * *': '每天凌晨 2:00',
      '0 */6 * * *': '每 6 小时',
      '0 9 * * 1': '每周一 9:00',
      '0 0 * * *': '每天午夜',
    };
    return descriptions[cron] || cron;
  };

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <div
          key={task.id}
          className={cn(
            'flex items-center gap-4 p-4 rounded-xl border transition-all duration-200',
            task.enabled
              ? 'bg-card border-border'
              : 'bg-secondary/30 border-border/50 opacity-70'
          )}
        >
          {/* Icon */}
          <div
            className={cn(
              'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
              task.enabled ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
            )}
          >
            <Clock className="w-5 h-5" />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-foreground truncate">{task.name}</h4>
              {task.enabled && (
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              )}
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
              <code className="bg-secondary px-1.5 py-0.5 rounded text-xs">{task.cron}</code>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline">{getCronDescription(task.cron)}</span>
            </div>
            {task.description && (
              <p className="text-xs text-muted-foreground mt-1 truncate">{task.description}</p>
            )}
            <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
              {task.lastRun && <span>上次: {task.lastRun}</span>}
              {task.nextRun && <span>下次: {task.nextRun}</span>}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* Toggle */}
            <button
              onClick={() => onToggle(task.id, !task.enabled)}
              className={cn(
                'w-11 h-6 rounded-full transition-colors relative',
                task.enabled ? 'bg-primary' : 'bg-muted'
              )}
            >
              <span
                className={cn(
                  'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                  task.enabled ? 'left-6' : 'left-1'
                )}
              />
            </button>

            {/* Run Now */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onRunNow(task.id)}
              disabled={!task.enabled}
              className="h-8 w-8"
              title="立即执行"
            >
              <Play className="w-4 h-4" />
            </Button>

            {/* More Actions */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(task)}>
                  <Edit2 className="w-4 h-4 mr-2" />
                  编辑
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleDelete(task.id)}
                  className={cn(
                    'text-destructive focus:text-destructive',
                    deletingId === task.id && 'bg-destructive/10'
                  )}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  {deletingId === task.id ? '确认删除?' : '删除'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      ))}

      {tasks.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">暂无定时任务</p>
          <p className="text-sm">创建您的第一个定时任务</p>
        </div>
      )}
    </div>
  );
}
