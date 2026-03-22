import { useState } from 'react';
import { SlidersHorizontal, Thermometer, Hash, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ModelParamsFormProps {
  temperature: number;
  maxTokens: number;
  onChange: (values: { temperature: number; maxTokens: number }) => void;
}

export function ModelParamsForm({ temperature, maxTokens, onChange }: ModelParamsFormProps) {
  const [localTemp, setLocalTemp] = useState(temperature);
  const [localTokens, setLocalTokens] = useState(maxTokens);

  const handleSave = () => {
    onChange({ temperature: localTemp, maxTokens: localTokens });
  };

  const temperatureLabels: Record<number, string> = {
    0: '精确',
    0.5: '平衡',
    1: '创意',
    1.5: '随机',
    2: '极随机',
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-accent" />
          <CardTitle>模型参数</CardTitle>
        </div>
        <CardDescription>配置默认的 AI 模型参数</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Temperature */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-muted-foreground" />
              Temperature (创造性)
            </label>
            <span className="text-sm font-mono bg-secondary px-2 py-0.5 rounded">
              {localTemp.toFixed(1)}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={localTemp}
            onChange={(e) => setLocalTemp(parseFloat(e.target.value))}
            className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>精确 (0)</span>
            <span className="text-primary font-medium">
              {temperatureLabels[localTemp] || '自定义'}
            </span>
            <span>极随机 (2)</span>
          </div>
          <p className="text-xs text-muted-foreground">
            控制输出的创造性。较低值使输出更确定和精确，较高值使输出更随机和创造性。
          </p>
        </div>

        {/* Max Tokens */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium flex items-center gap-2">
              <Hash className="w-4 h-4 text-muted-foreground" />
              Max Tokens (最大长度)
            </label>
            <span className="text-sm font-mono bg-secondary px-2 py-0.5 rounded">
              {localTokens.toLocaleString()}
            </span>
          </div>
          <input
            type="range"
            min="256"
            max="8192"
            step="256"
            value={localTokens}
            onChange={(e) => setLocalTokens(parseInt(e.target.value))}
            className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>256</span>
            <span>4096</span>
            <span>8192</span>
          </div>
          <p className="text-xs text-muted-foreground">
            控制生成的最大 token 数量。较长的回复需要更多时间和资源。
          </p>
        </div>

        {/* Quick Presets */}
        <div className="pt-2">
          <p className="text-sm font-medium mb-2">快速预设</p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setLocalTemp(0.3);
                setLocalTokens(1024);
              }}
            >
              精确模式
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setLocalTemp(0.7);
                setLocalTokens(2048);
              }}
            >
              平衡模式
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setLocalTemp(1.0);
                setLocalTokens(4096);
              }}
            >
              创意模式
            </Button>
          </div>
        </div>

        {/* Save Button */}
        <Button onClick={handleSave} className="w-full gap-2">
          <Check className="w-4 h-4" />
          保存模型参数
        </Button>
      </CardContent>
    </Card>
  );
}
