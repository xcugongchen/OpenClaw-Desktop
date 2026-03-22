import { BookOpen, ExternalLink, Github } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export function DocsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">文档与帮助</h2>
        <p className="text-muted-foreground mt-1">
          获取 OpenClaw 的使用帮助和文档
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              <CardTitle>使用文档</CardTitle>
            </div>
            <CardDescription>了解如何使用 OpenClaw Desktop</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              查看完整的使用指南，包括功能介绍、配置说明和常见问题解答。
            </p>
            <Button variant="outline" className="gap-2 w-full">
              查看文档 <ExternalLink className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Github className="w-5 h-5 text-foreground" />
              <CardTitle>开源项目</CardTitle>
            </div>
            <CardDescription>OpenClaw 是开源项目</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              访问 GitHub 仓库获取源代码、提交 Issue 或参与贡献。
            </p>
            <Button variant="outline" className="gap-2 w-full">
              访问 GitHub <ExternalLink className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>快速开始</CardTitle>
            <CardDescription>几步开始使用 OpenClaw Desktop</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-secondary/50">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                  <span className="text-primary font-bold">1</span>
                </div>
                <h4 className="font-medium mb-2">配置连接</h4>
                <p className="text-sm text-muted-foreground">
                  在系统配置中设置 OpenClaw API 地址和密钥
                </p>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                  <span className="text-primary font-bold">2</span>
                </div>
                <h4 className="font-medium mb-2">启用技能</h4>
                <p className="text-sm text-muted-foreground">
                  在技能工作室中启用需要的 AI 技能
                </p>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                  <span className="text-primary font-bold">3</span>
                </div>
                <h4 className="font-medium mb-2">开始对话</h4>
                <p className="text-sm text-muted-foreground">
                  创建新会话并开始与 AI 助手对话
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
