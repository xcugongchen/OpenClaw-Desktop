import { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Search, Sparkles, Zap, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ModelOption } from '@/types';
import { PROVIDER_CONFIG, filterModels, recommendModel, MODEL_TEMPLATES } from '@/data/models';

interface ModelSwitcherProps {
  currentModel: ModelOption;
  availableModels: ModelOption[];
  onModelChange: (modelId: string) => void;
  recentContent?: string; // For smart recommendation
  showTemplates?: boolean;
  onTemplateSelect?: (templateId: string) => void;
}

// Provider icon component
function ProviderIcon({ provider }: { provider: string }) {
  const config = PROVIDER_CONFIG[provider as keyof typeof PROVIDER_CONFIG] || PROVIDER_CONFIG.others;
  return (
    <span
      className={cn(
        'w-6 h-6 rounded-full flex items-center justify-center text-xs',
        config.bgColor
      )}
      title={config.name}
    >
      {config.icon}
    </span>
  );
}

// Model performance badge
function ModelBadges({ model }: { model: ModelOption }) {
  return (
    <div className="flex items-center gap-1">
      {model.isPaid && (
        <span title="付费模型">
          <Zap className="w-3 h-3 text-amber-500" />
        </span>
      )}
      {model.isExperimental && (
        <span title="实验性模型">
          <AlertTriangle className="w-3 h-3 text-orange-500" />
        </span>
      )}
    </div>
  );
}

// Model performance panel
function ModelPerformancePanel({ model }: { model: ModelOption }) {
  return (
    <div className="p-3 bg-secondary/50 rounded-lg border border-border/50 space-y-2">
      <h4 className="text-xs font-medium text-muted-foreground flex items-center gap-1">
        <Sparkles className="w-3 h-3" />
        模型性能
      </h4>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-muted-foreground">响应时间:</span>
          <span className="ml-1 font-medium">{model.avgResponseTime}ms</span>
        </div>
        <div>
          <span className="text-muted-foreground">输入价格:</span>
          <span className="ml-1 font-medium">${model.inputPrice}/1k</span>
        </div>
        <div>
          <span className="text-muted-foreground">输出价格:</span>
          <span className="ml-1 font-medium">${model.outputPrice}/1k</span>
        </div>
      </div>
      {model.strengths && model.strengths.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-1">
          {model.strengths.map((strength) => (
            <span
              key={strength}
              className="px-1.5 py-0.5 bg-primary/10 text-primary text-[10px] rounded-full"
            >
              {strength}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// Template selector
function TemplateSelector({
  onSelect,
}: {
  onSelect: (templateId: string) => void;
}) {
  return (
    <div className="p-2 border-b border-border">
      <p className="text-[10px] text-muted-foreground mb-2 px-2">快捷模板</p>
      <div className="flex gap-2 px-2">
        {MODEL_TEMPLATES.map((template) => (
          <button
            key={template.id}
            onClick={() => onSelect(template.id)}
            className="flex items-center gap-1.5 px-2 py-1.5 bg-secondary hover:bg-secondary/80 rounded-md transition-colors text-xs"
            title={template.description}
          >
            <span>{template.icon}</span>
            <span className="font-medium">{template.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ModelSwitcher({
  currentModel,
  availableModels,
  onModelChange,
  recentContent,
  showTemplates = true,
  onTemplateSelect,
}: ModelSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Filter models based on search
  const filteredModels = useMemo(() => {
    if (!searchQuery.trim()) return availableModels;
    return filterModels(searchQuery);
  }, [searchQuery, availableModels]);

  // Smart recommendation
  const recommendedModel = useMemo(() => {
    if (!recentContent) return null;
    return recommendModel(recentContent);
  }, [recentContent]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when opening
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!isOpen) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setHighlightedIndex((prev) =>
            prev < filteredModels.length - 1 ? prev + 1 : prev
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (filteredModels[highlightedIndex]) {
            onModelChange(filteredModels[highlightedIndex].id);
            setIsOpen(false);
            setSearchQuery('');
          }
          break;
        case 'Escape':
          setIsOpen(false);
          setSearchQuery('');
          break;
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredModels, highlightedIndex, onModelChange]);

  // Reset highlighted index when filtered models change
  useEffect(() => {
    setHighlightedIndex(0);
  }, [filteredModels]);

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all',
          'bg-secondary hover:bg-secondary/80 border border-border/50',
          'text-sm font-medium text-foreground',
          isOpen && 'ring-2 ring-primary/50'
        )}
      >
        <ProviderIcon provider={currentModel.provider} />
        <span className="hidden sm:inline">{currentModel.name}</span>
        <span className="sm:hidden">{currentModel.id.split('-')[0].toUpperCase()}</span>
        <ModelBadges model={currentModel} />
        <ChevronDown
          className={cn(
            'w-4 h-4 text-muted-foreground transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          className={cn(
            'absolute bottom-full left-0 mb-2 w-[360px] max-w-[90vw]',
            'bg-card border border-border rounded-xl shadow-lg',
            'animate-in fade-in slide-in-from-bottom-2 duration-200',
            'z-50 overflow-hidden'
          )}
        >
          {/* Search Input */}
          <div className="p-3 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索模型..."
                className="w-full pl-9 pr-3 py-2 bg-secondary rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>

          {/* Templates */}
          {showTemplates && onTemplateSelect && (
            <TemplateSelector onSelect={onTemplateSelect} />
          )}

          {/* Smart Recommendation */}
          {recommendedModel && recommendedModel.id !== currentModel.id && (
            <div className="p-2 border-b border-border bg-primary/5">
              <p className="text-[10px] text-muted-foreground mb-1 px-2">智能推荐</p>
              <button
                onClick={() => {
                  onModelChange(recommendedModel.id);
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-primary/10 transition-colors"
              >
                <Sparkles className="w-3 h-3 text-primary" />
                <span className="text-xs font-medium">{recommendedModel.name}</span>
                <span className="text-[10px] text-muted-foreground">
                  适合当前对话内容
                </span>
              </button>
            </div>
          )}

          {/* Model List */}
          <div className="max-h-[240px] overflow-y-auto">
            {filteredModels.length === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                未找到匹配的模型
              </div>
            ) : (
              filteredModels.map((model, index) => {
                const isSelected = model.id === currentModel.id;
                const isHighlighted = index === highlightedIndex;

                return (
                  <button
                    key={model.id}
                    onClick={() => {
                      onModelChange(model.id);
                      setIsOpen(false);
                      setSearchQuery('');
                    }}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors',
                      isHighlighted && 'bg-secondary',
                      isSelected && 'bg-primary/10 border-l-2 border-l-primary',
                      !isSelected && !isHighlighted && 'hover:bg-secondary/50'
                    )}
                  >
                    <ProviderIcon provider={model.provider} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm truncate">
                          {model.name}
                        </span>
                        <ModelBadges model={model} />
                      </div>
                      {model.description && (
                        <p className="text-[11px] text-muted-foreground truncate">
                          {model.description}
                        </p>
                      )}
                    </div>
                    {isSelected && (
                      <div className="w-2 h-2 rounded-full bg-primary" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Performance Panel */}
          <div className="border-t border-border">
            <ModelPerformancePanel model={currentModel} />
          </div>
        </div>
      )}
    </div>
  );
}
