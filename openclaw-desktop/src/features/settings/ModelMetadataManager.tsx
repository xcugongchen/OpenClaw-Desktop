import { useState } from 'react';
import { Plus, Trash2, Edit2, Database, Power } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SelectToggle } from '@/components/ui/select-toggle';
import { ModelMetadataModal } from './ModelMetadataModal';
import type { ModelMetadata } from '@/types';
import { PROVIDER_OPTIONS } from '@/types';

interface ModelMetadataManagerProps {
  models: ModelMetadata[];
  onAdd: (metadata: Omit<ModelMetadata, 'id'>) => void;
  onUpdate: (id: string, updates: Partial<ModelMetadata>) => void;
  onRemove: (id: string) => void;
  onToggleActive: (id: string) => void;
}

// Provider icon mapping
const PROVIDER_ICONS: Record<string, string> = {
  'OpenAI': '☁️',
  'Anthropic': '🧠',
  'DeepSeek': '🚀',
  'Google': '🔍',
  'Moonshot': '🌙',
  'Zhipu': '📐',
  'Custom': '🔧',
};

function getProviderIcon(provider: string): string {
  return PROVIDER_ICONS[provider] || '🔧';
}

export function ModelMetadataManager({
  models,
  onAdd,
  onUpdate,
  onRemove,
  onToggleActive,
}: ModelMetadataManagerProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingModel, setEditingModel] = useState<ModelMetadata | undefined>();
  const [filterProvider, setFilterProvider] = useState<string>('all');
  const [showInactive, setShowInactive] = useState(true);

  // Get unique providers from models
  const availableProviders = Array.from(new Set(models.map((m) => m.provider)));
  const allProviders = Array.from(new Set([...PROVIDER_OPTIONS, ...availableProviders]));

  // Filter models
  const filteredModels = models.filter((model) => {
    if (!showInactive && !model.isActive) return false;
    if (filterProvider !== 'all' && model.provider !== filterProvider) return false;
    return true;
  });

  const handleEdit = (model: ModelMetadata) => {
    setEditingModel(model);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingModel(undefined);
    setIsModalOpen(true);
  };

  const handleSave = (metadata: Omit<ModelMetadata, 'id'>) => {
    if (editingModel) {
      onUpdate(editingModel.id, metadata);
    } else {
      onAdd(metadata);
    }
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setEditingModel(undefined);
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-primary" />
              <CardTitle>模型库与计费配置</CardTitle>
            </div>
            <CardDescription>
              管理本地服务中的模型元数据和计费信息
            </CardDescription>
          </div>
          <Button onClick={handleAdd} className="gap-2">
            <Plus className="w-4 h-4" />
            注册新模型
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <SelectToggle
            value={filterProvider}
            options={[
              { value: 'all', label: '全部供应商' },
              ...allProviders.map((p) => ({ value: p, label: `${getProviderIcon(p)} ${p}` })),
            ]}
            onChange={setFilterProvider}
            size="sm"
          />
          <button
            onClick={() => setShowInactive(!showInactive)}
            className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
              showInactive ? 'bg-secondary' : 'bg-primary/10 text-primary'
            }`}
          >
            {showInactive ? '隐藏未启用' : '显示全部'}
          </button>
          <span className="text-sm text-muted-foreground ml-auto">
            共 {filteredModels.length} 个模型
          </span>
        </div>

        {/* Model Table */}
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-secondary/50">
              <tr>
                <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground">状态</th>
                <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground">模型名称</th>
                <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground">供应商</th>
                <th className="text-right py-2 px-3 text-xs font-medium text-muted-foreground">Input / 1M</th>
                <th className="text-right py-2 px-3 text-xs font-medium text-muted-foreground">Output / 1M</th>
                <th className="text-center py-2 px-3 text-xs font-medium text-muted-foreground">货币</th>
                <th className="text-right py-2 px-3 text-xs font-medium text-muted-foreground">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredModels.map((model) => (
                <tr
                  key={model.id}
                  className={`hover:bg-secondary/30 ${!model.isActive ? 'opacity-60' : ''}`}
                >
                  <td className="py-2 px-3">
                    <button
                      onClick={() => onToggleActive(model.id)}
                      className={`p-1 rounded transition-colors ${
                        model.isActive
                          ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20'
                          : 'bg-gray-500/10 text-gray-500 hover:bg-gray-500/20'
                      }`}
                      title={model.isActive ? '点击禁用' : '点击启用'}
                    >
                      <Power className="w-4 h-4" />
                    </button>
                  </td>
                  <td className="py-2 px-3">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{model.modelId}</span>
                      {model.description && (
                        <span className="text-xs text-muted-foreground">{model.description}</span>
                      )}
                    </div>
                  </td>
                  <td className="py-2 px-3">
                    <span className="text-sm">
                      {getProviderIcon(model.provider)} {model.provider}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right">
                    <span className="text-sm text-muted-foreground">{model.inputPrice.toFixed(2)}</span>
                  </td>
                  <td className="py-2 px-3 text-right">
                    <span className="text-sm text-muted-foreground">{model.outputPrice.toFixed(2)}</span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span className="text-sm text-muted-foreground">{model.currency}</span>
                  </td>
                  <td className="py-2 px-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleEdit(model)}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => onRemove(model.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredModels.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Database className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">暂无模型配置</p>
            <p className="text-xs">点击上方按钮注册新模型</p>
          </div>
        )}
      </CardContent>

      {/* Modal */}
      <ModelMetadataModal
        isOpen={isModalOpen}
        onClose={handleClose}
        onSave={handleSave}
        initialData={editingModel}
        isEditing={!!editingModel}
      />
    </Card>
  );
}
