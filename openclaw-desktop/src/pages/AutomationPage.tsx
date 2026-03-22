import { Workflow, Plus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export function AutomationPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">自动化</h2>
          <p className="text-muted-foreground mt-1">
            工作流编排和自动化场景 (预留功能)
          </p>
        </div>
        <Button className="gap-2" disabled>
          <Plus className="w-4 h-4" />
          新建工作流
        </Button>
      </div>

      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <Workflow className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            工作流功能即将推出
          </h3>
          <p className="text-muted-foreground text-center max-w-md">
            自动化模块正在开发中，将支持可视化的工作流编排，
            帮助您创建复杂的自动化场景。
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
