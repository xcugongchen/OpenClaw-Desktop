import { useState } from 'react';
import { Server, Key, Check, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ConnectionFormProps {
  apiUrl: string;
  apiKey: string;
  onChange: (values: { apiUrl: string; apiKey: string }) => void;
}

export function ConnectionForm({ apiUrl, apiKey, onChange }: ConnectionFormProps) {
  const [localUrl, setLocalUrl] = useState(apiUrl || 'http://127.0.0.1:18789');
  const [localKey, setLocalKey] = useState(apiKey || '');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);

    // Simulate API test
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Mock test result
    const success = localUrl.includes('18789');
    setTestResult(success ? 'success' : 'error');
    setTesting(false);

    // Auto-hide result after 3 seconds
    setTimeout(() => setTestResult(null), 3000);
  };

  const handleSave = () => {
    onChange({ apiUrl: localUrl, apiKey: localKey });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Server className="w-5 h-5 text-primary" />
          <CardTitle>连接设置</CardTitle>
        </div>
        <CardDescription>配置 OpenClaw API 连接信息</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* API URL */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <Server className="w-4 h-4 text-muted-foreground" />
            API 地址
          </label>
          <input
            type="text"
            value={localUrl}
            onChange={(e) => setLocalUrl(e.target.value)}
            placeholder="http://127.0.0.1:18789"
            className="w-full bg-secondary rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
          <p className="text-xs text-muted-foreground">
            OpenClaw 服务的地址，默认为 http://127.0.0.1:18789
          </p>
        </div>

        {/* API Key */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <Key className="w-4 h-4 text-muted-foreground" />
            API Key
          </label>
          <input
            type="password"
            value={localKey}
            onChange={(e) => setLocalKey(e.target.value)}
            placeholder="sk-..."
            className="w-full bg-secondary rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
          <p className="text-xs text-muted-foreground">
            用于身份验证的 API 密钥
          </p>
        </div>

        {/* Test Connection */}
        <div className="flex items-center gap-2 pt-2">
          <Button
            variant="outline"
            onClick={handleTestConnection}
            disabled={testing}
            className="gap-2"
          >
            {testing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                测试中...
              </>
            ) : (
              <>
                <Server className="w-4 h-4" />
                测试连接
              </>
            )}
          </Button>

          {testResult && (
            <div
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm',
                testResult === 'success'
                  ? 'bg-green-500/10 text-green-500'
                  : 'bg-destructive/10 text-destructive'
              )}
            >
              {testResult === 'success' ? (
                <>
                  <Check className="w-4 h-4" />
                  连接成功
                </>
              ) : (
                <>
                  <X className="w-4 h-4" />
                  连接失败
                </>
              )}
            </div>
          )}
        </div>

        {/* Save Button */}
        <Button onClick={handleSave} className="w-full gap-2">
          <Check className="w-4 h-4" />
          保存连接设置
        </Button>
      </CardContent>
    </Card>
  );
}
