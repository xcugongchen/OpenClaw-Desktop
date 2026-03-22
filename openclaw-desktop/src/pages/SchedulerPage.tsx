import { useEffect, useState, useCallback } from 'react';
import { Plus, Clock, Loader2 } from 'lucide-react';
import { TaskList } from '@/features/scheduler/TaskList';
import { TaskLogViewer } from '@/features/scheduler/TaskLogViewer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { openclawApi } from '@/services/openclaw-api';
import type { ScheduledTask, TaskLog } from '@/types';

export function SchedulerPage() {
  const [tasks, setTasks] = useState<ScheduledTask[]>([]);
  const [logs, setLogs] = useState<TaskLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [tasksData, logsData] = await Promise.all([
          openclawApi.getTasks(),
          openclawApi.getTaskLogs(),
        ]);
        setTasks(tasksData);
        setLogs(logsData);
      } catch (error) {
        console.error('Failed to load scheduler data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleToggle = useCallback(async (id: string, enabled: boolean) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      const updatedTask = { ...task, enabled };
      await openclawApi.updateTask(updatedTask);
      setTasks(tasks.map((t) => (t.id === id ? updatedTask : t)));
    }
  }, [tasks]);

  const handleEdit = useCallback((task: ScheduledTask) => {
    // TODO: Open edit modal
    console.log('Edit task:', task);
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    await openclawApi.deleteTask(id);
    setTasks(tasks.filter((t) => t.id !== id));
  }, [tasks]);

  const handleRunNow = useCallback((id: string) => {
    // TODO: Trigger immediate execution
    console.log('Run task now:', id);
  }, []);

  const enabledCount = tasks.filter((t) => t.enabled).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">定时任务</h2>
          <p className="text-muted-foreground mt-1">
            管理和配置自动化任务
            <span className="ml-2 text-sm">
              ({enabledCount}/{tasks.length} 已启用)
            </span>
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          新建任务
        </Button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Task List */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  <CardTitle>任务列表</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <TaskList
                  tasks={tasks}
                  onToggle={handleToggle}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onRunNow={handleRunNow}
                />
              </CardContent>
            </Card>
          </div>

          {/* Task Logs */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>执行日志</CardTitle>
              </CardHeader>
              <CardContent>
                <TaskLogViewer logs={logs} />
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
