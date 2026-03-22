import { useState } from 'react';
import { Server, Key, Check, X, Loader2, Eye, EyeOff, Link2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { LocalConnectionConfig } from '@/types';

interface LocalConnectionFormProps {
  config: LocalConnectionConfig;
  onChange: (config: LocalConnectionConfig) => void;
}

export function LocalConnectionForm({ config, onChange }: LocalConnectionFormProps) {
  const [localUrl, setLocalUrl] = useState(config.baseUrl);
  const [localToken, setLocalToken] = useState(config.localToken);
  const [showToken, setShowToken] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);
  const [testMessage, setTestMessage] = useState('');

  // Extract protocol and validate URL
  const getProtocol = (url: string) => {
    try {
      const urlObj = new URL(url);
      return urlObj.protocol;
    } catch {
      return 'http:';
    }
  };

  const getHostAndPort = (url: string) => {
    try {
      const urlObj = new URL(url);
      return `${urlObj.hostname}:${urlObj.port || (urlObj.protocol === 'https:' ? '443' : '80')}`;
    } catch {
      return url.replace(/^https?:\/\//, '');
    }
  };

  const handleUrlChange = (value: string) => {
    // Only allow changing host and port, keep the protocol
    const protocol = getProtocol(localUrl);
    const newUrl = value.replace(/^(https?:\/\/)/, '');
    setLocalUrl(`${protocol}//${newUrl}`);
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    setTestMessage('');

    try {
      // Try to connect to the local service health endpoint
      const response = await fetch(`${localUrl}/health`, {
        method: 'GET',
        headers: localToken ? { 'Authorization': `Bearer ${localToken}` } : {},
        signal: AbortSignal.timeout(5000),
      });

      if (response.ok) {
        setTestResult('success');
        setTestMessage('连接成功');
      } else {
        setTestResult('error');
        setTestMessage(`连接失败: HTTP ${response.status}`);
      }
    } catch (error) {
      setTestResult('error');
      if (error instanceof TypeError) {
        setTestMessage('无法连接到服务，请检查地址和端口');
      } else if (error instanceof DOMException && error.name === 'AbortError') {
        setTestMessage('连接超时，请检查服务是否运行');
      } else {
        setTestMessage(`连接失败: ${error instanceof Error ? error.message : '未知错误'}`);
      }
    } finally {
      setTesting(false);
      // Auto-hide result after 5 seconds
      setTimeout(() => {
        setTestResult(null);
        setTestMessage('');
      }, 5000);
    }
  };

  const handleSave = () => {
    onChange({
      baseUrl: localUrl,
      localToken: localToken,
    });
  };

  const protocol = getProtocol(localUrl);
  const hostAndPort = getHostAndPort(localUrl);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Link2 className="w-5 h-5 text-primary" />
          <CardTitle>本地服务连接</CardTitle>
        </div>
        <CardDescription>配置 OpenClaw 本地后端服务连接</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Base URL */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <Server className="w-4 h-4 text-muted-foreground" />
            服务地址 (Base URL)
          </label>
          <div className="flex">
            <div className="flex-shrink-0 px-3 py-2 bg-secondary rounded-l-lg border border-r-0 border-input text-sm text-muted-foreground">
              {protocol}//
            </div>
            <input
              type="text"
              value={hostAndPort}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="127.0.0.1:18789"
              className="flex-1 bg-secondary rounded-r-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 border border-input border-l-0"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            OpenClaw 本地后端服务地址。协议固定为 {protocol}，可修改端口。
          </p>
        </div>

        {/* Local Access Token */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <Key className="w-4 h-4 text-muted-foreground" />
            本地访问令牌 (Local Access Token)
          </label>
          <div className="relative">
            <input
              type={showToken ? 'text' : 'password'}
              value={localToken}
              onChange={(e) => setLocalToken(e.target.value)}
              placeholder="输入本地服务访问令牌"
              className="w-full bg-secondary rounded-lg px-3 py-2 pr-10 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <button
              type="button"
              onClick={() => setShowToken(!showToken)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            用于验证客户端对本地服务的访问权限（非模型 API Key）。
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
                  {testMessage || '连接成功'}
                </>
              ) : (
                <>
                  <X className="w-4 h-4" />
                  {testMessage || '连接失败'}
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
