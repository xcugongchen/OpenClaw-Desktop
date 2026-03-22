import { Globe, Info } from 'lucide-react';
import { LocalConnectionForm } from '@/features/settings/LocalConnectionForm';
import { ModelMetadataManager } from '@/features/settings/ModelMetadataManager';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppStore } from '@/stores/useAppStore';

export function SettingsPage() {
  const {
    localConnection,
    updateLocalConnection,
    modelMetadataList,
    addModelMetadata,
    updateModelMetadata,
    removeModelMetadata,
    toggleModelActive,
    config,
    updateConfig,
  } = useAppStore();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">系统配置</h2>
        <p className="text-muted-foreground mt-1">
          配置本地服务连接、模型元数据和管理选项
        </p>
      </div>

      {/* Main Settings Grid - Two Columns */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left Column: Local Connection */}
        <div className="space-y-6">
          <LocalConnectionForm
            config={localConnection}
            onChange={updateLocalConnection}
          />

          {/* Proxy Settings */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-green-500" />
                <CardTitle>代理设置</CardTitle>
              </div>
              <CardDescription>配置网络代理 (可选)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">启用代理</label>
                <button
                  onClick={() => updateConfig({ proxyEnabled: !config.proxyEnabled })}
                  className={`w-11 h-6 rounded-full transition-colors relative ${
                    config.proxyEnabled ? 'bg-primary' : 'bg-muted'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                      config.proxyEnabled ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>
              {config.proxyEnabled && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">代理地址</label>
                  <input
                    type="text"
                    value={config.proxyUrl || ''}
                    onChange={(e) => updateConfig({ proxyUrl: e.target.value })}
                    placeholder="http://127.0.0.1:7890"
                    className="w-full bg-secondary rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* About */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-muted-foreground" />
                <CardTitle>关于</CardTitle>
              </div>
              <CardDescription>OpenClaw Desktop 版本信息</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm py-2 border-b border-border">
                <span className="text-muted-foreground">版本</span>
                <span className="font-mono">v0.1.0</span>
              </div>
              <div className="flex justify-between text-sm py-2 border-b border-border">
                <span className="text-muted-foreground">Tauri 版本</span>
                <span className="font-mono">v2.x</span>
              </div>
              <div className="flex justify-between text-sm py-2 border-b border-border">
                <span className="text-muted-foreground">React 版本</span>
                <span className="font-mono">v19.x</span>
              </div>
              <div className="flex justify-between text-sm py-2">
                <span className="text-muted-foreground">构建时间</span>
                <span className="font-mono">{new Date().toLocaleDateString('zh-CN')}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Model Metadata Management */}
        <div>
          <ModelMetadataManager
            models={modelMetadataList}
            onAdd={addModelMetadata}
            onUpdate={updateModelMetadata}
            onRemove={removeModelMetadata}
            onToggleActive={toggleModelActive}
          />
        </div>
      </div>
    </div>
  );
}
