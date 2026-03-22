import { useState, useEffect } from 'react';
import { X, Database, DollarSign, Tag, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ModelMetadata } from '@/types';
import { PROVIDER_OPTIONS } from '@/types';
import { SelectToggle } from '@/components/ui/select-toggle';

interface ModelMetadataModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (metadata: Omit<ModelMetadata, 'id'>) => void;
  initialData?: ModelMetadata;
  isEditing?: boolean;
}

// Preset model suggestions
const PRESET_MODELS = [
  { modelId: 'gpt-4o', provider: 'OpenAI', inputPrice: 5, outputPrice: 15, description: 'OpenAI GPT-4o' },
  { modelId: 'gpt-4-turbo', provider: 'OpenAI', inputPrice: 10, outputPrice: 30, description: 'OpenAI GPT-4 Turbo' },
  { modelId: 'gpt-3.5-turbo', provider: 'OpenAI', inputPrice: 0.5, outputPrice: 1.5, description: 'OpenAI GPT-3.5 Turbo' },
  { modelId: 'claude-3-5-sonnet', provider: 'Anthropic', inputPrice: 3, outputPrice: 15, description: 'Anthropic Claude 3.5 Sonnet' },
  { modelId: 'claude-3-opus', provider: 'Anthropic', inputPrice: 15, outputPrice: 75, description: 'Anthropic Claude 3 Opus' },
  { modelId: 'deepseek-chat', provider: 'DeepSeek', inputPrice: 0.14, outputPrice: 0.28, description: 'DeepSeek Chat' },
  { modelId: 'deepseek-coder', provider: 'DeepSeek', inputPrice: 0.14, outputPrice: 0.28, description: 'DeepSeek Coder' },
  { modelId: 'gemini-pro', provider: 'Google', inputPrice: 0.5, outputPrice: 1.5, description: 'Google Gemini Pro' },
  { modelId: 'gemini-ultra', provider: 'Google', inputPrice: 1, outputPrice: 3, description: 'Google Gemini Ultra' },
  { modelId: 'moonshot-v1-8k', provider: 'Moonshot', inputPrice: 1, outputPrice: 1, description: 'Moonshot v1 8K' },
  { modelId: 'glm-4', provider: 'Zhipu', inputPrice: 1, outputPrice: 1, description: 'Zhipu GLM-4' },
];

export function ModelMetadataModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  isEditing = false,
}: ModelMetadataModalProps) {
  const [modelId, setModelId] = useState('');
  const [provider, setProvider] = useState('OpenAI');
  const [inputPrice, setInputPrice] = useState(0);
  const [outputPrice, setOutputPrice] = useState(0);
  const [currency, setCurrency] = useState<'USD' | 'CNY'>('USD');
  const [description, setDescription] = useState('');
  const [isCustomProvider, setIsCustomProvider] = useState(false);
  const [customProvider, setCustomProvider] = useState('');
  const [showPresetDropdown, setShowPresetDropdown] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setModelId(initialData.modelId);
        setProvider(initialData.provider);
        setInputPrice(initialData.inputPrice);
        setOutputPrice(initialData.outputPrice);
        setCurrency(initialData.currency);
        setDescription(initialData.description || '');
        setIsCustomProvider(!PROVIDER_OPTIONS.includes(initialData.provider as typeof PROVIDER_OPTIONS[number]));
        setCustomProvider(PROVIDER_OPTIONS.includes(initialData.provider as typeof PROVIDER_OPTIONS[number]) ? '' : initialData.provider);
      } else {
        setModelId('');
        setProvider('OpenAI');
        setInputPrice(0);
        setOutputPrice(0);
        setCurrency('USD');
        setDescription('');
        setIsCustomProvider(false);
        setCustomProvider('');
      }
    }
  }, [isOpen, initialData]);

  const handleSelectPreset = (preset: typeof PRESET_MODELS[0]) => {
    setModelId(preset.modelId);
    setProvider(preset.provider);
    setInputPrice(preset.inputPrice);
    setOutputPrice(preset.outputPrice);
    setDescription(preset.description);
    setIsCustomProvider(false);
    setShowPresetDropdown(false);
  };

  const handleSave = () => {
    const finalProvider = isCustomProvider ? customProvider : provider;
    onSave({
      modelId: modelId.trim(),
      provider: finalProvider.trim(),
      inputPrice,
      outputPrice,
      currency,
      isActive: true,
      description: description.trim() || undefined,
    });
    onClose();
  };

  const isValid = modelId.trim() && (isCustomProvider ? customProvider.trim() : provider);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-card w-full max-w-lg rounded-xl shadow-lg border border-border">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h3 className="text-lg font-semibold">
            {isEditing ? '编辑模型' : '注册新模型'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-secondary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Model ID with Preset Selector */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Database className="w-4 h-4 text-muted-foreground" />
              模型标识 (Model ID)
            </label>
            <div className="relative">
              <input
                type="text"
                value={modelId}
                onChange={(e) => setModelId(e.target.value)}
                placeholder="例如: gpt-4o, claude-3-5-sonnet"
                className="w-full bg-secondary rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              {!isEditing && (
                <div className="absolute right-2 top-1/2 -translate-y-1/2">
                  <button
                    type="button"
                    onClick={() => setShowPresetDropdown(!showPresetDropdown)}
                    className="px-2 py-1 text-xs bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors"
                  >
                    从预设选择
                  </button>
                  {showPresetDropdown && (
                    <div className="absolute right-0 top-full mt-1 w-64 bg-card border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto z-10">
                      {PRESET_MODELS.map((preset) => (
                        <button
                          key={preset.modelId}
                          onClick={() => handleSelectPreset(preset)}
                          className="w-full px-3 py-2 text-left text-sm hover:bg-secondary transition-colors"
                        >
                          <div className="font-medium">{preset.modelId}</div>
                          <div className="text-xs text-muted-foreground">{preset.provider}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              本地服务中该模型的真实 ID，用于 API 调用
            </p>
          </div>

          {/* Provider Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Tag className="w-4 h-4 text-muted-foreground" />
              归属供应商 (Provider)
            </label>
            
            {/* Provider Type Toggle */}
            <div className="flex gap-2 mb-2">
              <button
                onClick={() => setIsCustomProvider(false)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                  !isCustomProvider ? 'bg-primary text-primary-foreground' : 'bg-secondary'
                }`}
              >
                预设供应商
              </button>
              <button
                onClick={() => setIsCustomProvider(true)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                  isCustomProvider ? 'bg-primary text-primary-foreground' : 'bg-secondary'
                }`}
              >
                自定义
              </button>
            </div>

            {isCustomProvider ? (
              <input
                type="text"
                value={customProvider}
                onChange={(e) => setCustomProvider(e.target.value)}
                placeholder="输入自定义供应商名称，如 My-Local-LLM"
                className="w-full bg-secondary rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            ) : (
              <SelectToggle
                value={provider}
                options={PROVIDER_OPTIONS.map((p) => ({ value: p, label: p }))}
                onChange={(value) => setProvider(value)}
              />
            )}
            <p className="text-xs text-muted-foreground">
              决定用量统计图中的图标和分类显示
            </p>
          </div>

          {/* Pricing */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-muted-foreground" />
              计费价格 (每 1M tokens)
            </label>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Input Price</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={inputPrice}
                  onChange={(e) => setInputPrice(parseFloat(e.target.value) || 0)}
                  className="w-full bg-secondary rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Output Price</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={outputPrice}
                  onChange={(e) => setOutputPrice(parseFloat(e.target.value) || 0)}
                  className="w-full bg-secondary rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">货币</label>
                <SelectToggle
                  value={currency}
                  options={[
                    { value: 'USD', label: 'USD ($)' },
                    { value: 'CNY', label: 'CNY (¥)' },
                  ]}
                  onChange={(value) => setCurrency(value as 'USD' | 'CNY')}
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              用于用量统计和成本计算
            </p>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              描述 (可选)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="模型描述信息"
              className="w-full bg-secondary rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-border">
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button onClick={handleSave} disabled={!isValid}>
            {isEditing ? '保存修改' : '注册模型'}
          </Button>
        </div>
      </div>
    </div>
  );
}
