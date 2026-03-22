import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, DollarSign, Save, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SelectToggle } from '@/components/ui/select-toggle';
import { useAppStore, type TokenUnit } from '@/stores/useAppStore';
import type { PricingConfig } from '@/types';
import type { Currency } from '@/utils/format';

interface ModelPricingSettingsProps {
  pricingConfig: PricingConfig;
  onSave: (config: PricingConfig) => void;
}

const PRESET_MODELS = [
  { name: 'gpt-4o', input: 0.005, output: 0.015 },
  { name: 'gpt-4-turbo', input: 0.01, output: 0.03 },
  { name: 'gpt-4', input: 0.03, output: 0.06 },
  { name: 'gpt-3.5-turbo', input: 0.0005, output: 0.0015 },
  { name: 'claude-3-5-sonnet', input: 0.003, output: 0.015 },
  { name: 'claude-3-opus', input: 0.015, output: 0.075 },
  { name: 'claude-3-sonnet', input: 0.003, output: 0.015 },
  { name: 'deepseek-chat', input: 0.00014, output: 0.00028 },
  { name: 'deepseek-coder', input: 0.00014, output: 0.00028 },
  { name: 'gemini-pro', input: 0.0005, output: 0.0015 },
  { name: 'gemini-ultra', input: 0.001, output: 0.003 },
];

// Format price based on token unit (per 1k tokens)
function formatPrice(price: number, unit: TokenUnit): string {
  switch (unit) {
    case 'raw':
      return price.toFixed(5);
    case 'K':
      return price.toFixed(3);
    case 'M':
      return (price / 1000).toFixed(5);
    default:
      return price.toFixed(5);
  }
}

// Get price label based on unit
function getPriceLabel(unit: TokenUnit): string {
  switch (unit) {
    case 'raw':
      return '/ 1 tokens';
    case 'K':
      return '/ 1K tokens';
    case 'M':
      return '/ 1M tokens';
    default:
      return '/ 1k tokens';
  }
}

export function ModelPricingSettings({ pricingConfig, onSave }: ModelPricingSettingsProps) {
  const { tokenUnit, setTokenUnit } = useAppStore();
  const [localConfig, setLocalConfig] = useState<PricingConfig>(pricingConfig);
  const [editingModel, setEditingModel] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newModel, setNewModel] = useState({
    name: '',
    input: 0,
    output: 0,
    currency: 'USD' as Currency,
  });

  useEffect(() => {
    setLocalConfig(pricingConfig);
  }, [pricingConfig]);

  const handleUpdateModel = (modelName: string, updates: Partial<PricingConfig[string]>) => {
    setLocalConfig((prev) => ({
      ...prev,
      [modelName]: {
        ...prev[modelName],
        ...updates,
      },
    }));
  };

  const handleDeleteModel = (modelName: string) => {
    setLocalConfig((prev) => {
      const newConfig = { ...prev };
      delete newConfig[modelName];
      return newConfig;
    });
  };

  const handleAddModel = () => {
    if (!newModel.name.trim()) return;
    
    setLocalConfig((prev) => ({
      ...prev,
      [newModel.name.trim()]: {
        input: newModel.input,
        output: newModel.output,
        currency: newModel.currency,
      },
    }));
    
    setIsAdding(false);
    setNewModel({ name: '', input: 0, output: 0, currency: 'USD' });
  };

  const handleResetToDefault = () => {
    const defaultConfig: PricingConfig = {};
    PRESET_MODELS.forEach((model) => {
      defaultConfig[model.name] = {
        input: model.input,
        output: model.output,
        currency: 'USD',
      };
    });
    setLocalConfig(defaultConfig);
  };

  const handleSave = () => {
    onSave(localConfig);
  };

  const sortedModels = Object.entries(localConfig).sort((a, b) => a[0].localeCompare(b[0]));

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-500" />
              <CardTitle>模型价格配置</CardTitle>
            </div>
            <CardDescription>
              配置各模型的 Input/Output Token 价格{getPriceLabel(tokenUnit)}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <SelectToggle
              value={tokenUnit}
              options={[
                { value: 'raw', label: '原始 (/1)' },
                { value: 'K', label: 'K (/1K)' },
                { value: 'M', label: 'M (/1M)' },
              ]}
              onChange={setTokenUnit}
              size="sm"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetToDefault}
              className="gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              重置默认
            </Button>
            <Button size="sm" onClick={handleSave} className="gap-1">
              <Save className="w-3.5 h-3.5" />
              保存配置
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Add New Model Button */}
        {!isAdding && (
          <Button
            variant="outline"
            onClick={() => setIsAdding(true)}
            className="w-full mb-4 gap-2"
          >
            <Plus className="w-4 h-4" />
            添加模型
          </Button>
        )}

        {/* Add Model Form */}
        {isAdding && (
          <div className="p-4 rounded-lg bg-secondary/50 mb-4 space-y-3">
            <h4 className="font-medium text-sm">添加新模型</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">模型名称</label>
                <input
                  type="text"
                  value={newModel.name}
                  onChange={(e) => setNewModel({ ...newModel, name: e.target.value })}
                  placeholder="例如: gpt-4o"
                  className="w-full bg-background rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Input 价格</label>
                <input
                  type="number"
                  step="0.00001"
                  value={newModel.input}
                  onChange={(e) => setNewModel({ ...newModel, input: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-background rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Output 价格</label>
                <input
                  type="number"
                  step="0.00001"
                  value={newModel.output}
                  onChange={(e) => setNewModel({ ...newModel, output: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-background rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">货币</label>
                <SelectToggle
                  value={newModel.currency}
                  options={[
                    { value: 'USD', label: 'USD ($)' },
                    { value: 'CNY', label: 'CNY (¥)' },
                  ]}
                  onChange={(value) => setNewModel({ ...newModel, currency: value })}
                  size="sm"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleAddModel}>添加</Button>
              <Button size="sm" variant="outline" onClick={() => setIsAdding(false)}>取消</Button>
            </div>
          </div>
        )}

        {/* Preset Quick Add */}
        <div className="mb-4">
          <p className="text-xs text-muted-foreground mb-2">快速添加预设模型:</p>
          <div className="flex flex-wrap gap-2">
            {PRESET_MODELS.filter(preset => !localConfig[preset.name]).map((preset) => (
              <button
                key={preset.name}
                onClick={() => {
                  setLocalConfig((prev) => ({
                    ...prev,
                    [preset.name]: {
                      input: preset.input,
                      output: preset.output,
                      currency: 'USD',
                    },
                  }));
                }}
                className="px-2 py-1 text-xs bg-secondary hover:bg-secondary/80 rounded-md transition-colors"
              >
                + {preset.name}
              </button>
            ))}
          </div>
        </div>

        {/* Pricing Table */}
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-secondary/50">
              <tr>
                <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground">模型名称</th>
                <th className="text-right py-2 px-3 text-xs font-medium text-muted-foreground">Input {getPriceLabel(tokenUnit)}</th>
                <th className="text-right py-2 px-3 text-xs font-medium text-muted-foreground">Output {getPriceLabel(tokenUnit)}</th>
                <th className="text-center py-2 px-3 text-xs font-medium text-muted-foreground">货币</th>
                <th className="text-right py-2 px-3 text-xs font-medium text-muted-foreground">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sortedModels.map(([modelName, config]) => (
                <tr key={modelName} className="hover:bg-secondary/30">
                  <td className="py-2 px-3">
                    {editingModel === modelName ? (
                      <input
                        type="text"
                        value={modelName}
                        disabled
                        className="w-full bg-transparent text-sm font-medium"
                      />
                    ) : (
                      <span className="text-sm font-medium">{modelName}</span>
                    )}
                  </td>
                  <td className="py-2 px-3">
                    {editingModel === modelName ? (
                      <input
                        type="number"
                        step="0.00001"
                        value={config.input}
                        onChange={(e) =>
                          handleUpdateModel(modelName, { input: parseFloat(e.target.value) || 0 })
                        }
                        className="w-full text-right bg-background rounded px-2 py-1 text-sm"
                      />
                    ) : (
                      <span className="text-sm text-muted-foreground block text-right">
                        {formatPrice(config.input, tokenUnit)}
                      </span>
                    )}
                  </td>
                  <td className="py-2 px-3">
                    {editingModel === modelName ? (
                      <input
                        type="number"
                        step="0.00001"
                        value={config.output}
                        onChange={(e) =>
                          handleUpdateModel(modelName, { output: parseFloat(e.target.value) || 0 })
                        }
                        className="w-full text-right bg-background rounded px-2 py-1 text-sm"
                      />
                    ) : (
                      <span className="text-sm text-muted-foreground block text-right">
                        {formatPrice(config.output, tokenUnit)}
                      </span>
                    )}
                  </td>
                  <td className="py-2 px-3 text-center">
                    {editingModel === modelName ? (
                      <SelectToggle
                        value={config.currency}
                        options={[
                          { value: 'USD', label: 'USD' },
                          { value: 'CNY', label: 'CNY' },
                        ]}
                        onChange={(value) => handleUpdateModel(modelName, { currency: value })}
                        size="sm"
                      />
                    ) : (
                      <span className="text-sm text-muted-foreground">{config.currency}</span>
                    )}
                  </td>
                  <td className="py-2 px-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() =>
                          setEditingModel(editingModel === modelName ? null : modelName)
                        }
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => handleDeleteModel(modelName)}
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

        {sortedModels.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <DollarSign className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">暂无模型价格配置</p>
            <p className="text-xs">点击上方按钮添加模型</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
