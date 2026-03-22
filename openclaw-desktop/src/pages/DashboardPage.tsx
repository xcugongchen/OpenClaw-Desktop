import { useEffect, useState } from 'react';
import { 
  MessageSquare, 
  Clock, 
  Puzzle, 
  Zap,
  ArrowRight,
  Activity
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { openclawApi } from '@/services/openclaw-api';
import type { Session, Skill } from '@/types';

export function DashboardPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [stats, setStats] = useState({
    totalSessions: 0,
    activeSkills: 0,
    pendingTasks: 0,
    todayRequests: 0,
  });

  useEffect(() => {
    const loadData = async () => {
      const [sessionsData, skillsData] = await Promise.all([
        openclawApi.getSessions(),
        openclawApi.getSkills(),
      ]);
      setSessions(sessionsData.slice(0, 3));
      setSkills(skillsData.filter(s => s.enabled).slice(0, 4));
      setStats({
        totalSessions: sessionsData.length,
        activeSkills: skillsData.filter(s => s.enabled).length,
        pendingTasks: 5,
        todayRequests: 128,
      });
    };
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">欢迎回来</h2>
          <p className="text-muted-foreground mt-1">
            这是您的 OpenClaw 概览仪表盘，快速查看系统状态和活动
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 text-green-500 rounded-full text-sm">
            <Activity className="w-4 h-4" />
            <span>系统正常运行</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              会话总数
            </CardTitle>
            <MessageSquare className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSessions}</div>
            <p className="text-xs text-muted-foreground mt-1">
              最近更新于 5 分钟前
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              已启用技能
            </CardTitle>
            <Puzzle className="w-4 h-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeSkills}</div>
            <p className="text-xs text-muted-foreground mt-1">
              共 5 个可用技能
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              待执行任务
            </CardTitle>
            <Clock className="w-4 h-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingTasks}</div>
            <p className="text-xs text-muted-foreground mt-1">
              3 个任务即将到期
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              今日请求
            </CardTitle>
            <Zap className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.todayRequests}</div>
            <p className="text-xs text-muted-foreground mt-1">
              较昨日增长 12%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sessions & Active Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sessions */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>最近会话</CardTitle>
                <CardDescription>您最近的对话记录</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="gap-1">
                查看全部 <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-foreground truncate">
                    {session.title}
                  </h4>
                  <p className="text-sm text-muted-foreground truncate">
                    {session.lastMessage}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {session.messageCount} 条消息
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Active Skills */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>活跃技能</CardTitle>
                <CardDescription>当前已启用的技能</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="gap-1">
                管理技能 <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50"
              >
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                  <Puzzle className="w-5 h-5 text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-foreground">{skill.name}</h4>
                  <p className="text-sm text-muted-foreground truncate">
                    {skill.description}
                  </p>
                </div>
                <div className="w-2 h-2 rounded-full bg-green-500" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
