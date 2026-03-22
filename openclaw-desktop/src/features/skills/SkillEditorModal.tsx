import { useState, useEffect } from 'react';
import { X, Save, Code } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { Skill } from '@/types';

interface SkillEditorModalProps {
  skill: Skill | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (skill: Skill) => void;
}

export function SkillEditorModal({ skill, isOpen, onClose, onSave }: SkillEditorModalProps) {
  const [editedSkill, setEditedSkill] = useState<Skill | null>(null);
  const [configText, setConfigText] = useState('');
  const [format, setFormat] = useState<'json' | 'yaml'>('json');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (skill) {
      setEditedSkill({ ...skill });
      setConfigText(JSON.stringify(skill.config || {}, null, 2));
      setFormat('json');
      setError(null);
    }
  }, [skill, isOpen]);

  if (!isOpen || !editedSkill) return null;

  const handleConfigChange = (text: string) => {
    setConfigText(text);
    setError(null);
    try {
      const parsed = JSON.parse(text);
      setEditedSkill({ ...editedSkill, config: parsed });
    } catch {
      setError('JSON 格式错误');
    }
  };

  const handleSave = () => {
    if (!error && editedSkill) {
      onSave(editedSkill);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-card rounded-xl border border-border shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h2 className="text-lg font-semibold text-foreground">编辑技能配置</h2>
            <p className="text-sm text-muted-foreground">{editedSkill.name}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                技能名称
              </label>
              <input
                type="text"
                value={editedSkill.name}
                onChange={(e) => setEditedSkill({ ...editedSkill, name: e.target.value })}
                className="w-full bg-secondary rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                描述
              </label>
              <textarea
                value={editedSkill.description}
                onChange={(e) => setEditedSkill({ ...editedSkill, description: e.target.value })}
                rows={2}
                className="w-full bg-secondary rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
              />
            </div>
          </div>

          {/* Config Editor */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-foreground">
                配置 (JSON)
              </label>
              <div className="flex gap-1">
                <button
                  onClick={() => setFormat('json')}
                  className={cn(
                    'px-2 py-1 text-xs rounded transition-colors',
                    format === 'json'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Code className="w-3 h-3 inline mr-1" />
                  JSON
                </button>
              </div>
            </div>

            <div className="relative">
              <textarea
                value={configText}
                onChange={(e) => handleConfigChange(e.target.value)}
                rows={10}
                className={cn(
                  'w-full bg-secondary rounded-lg px-3 py-2 text-sm font-mono text-foreground focus:outline-none focus:ring-2 resize-none',
                  error ? 'focus:ring-destructive border-destructive' : 'focus:ring-primary/50'
                )}
                spellCheck={false}
              />
              {error && (
                <p className="absolute bottom-2 right-2 text-xs text-destructive bg-card px-2 py-1 rounded">
                  {error}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border bg-secondary/30">
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button onClick={handleSave} disabled={!!error} className="gap-2">
            <Save className="w-4 h-4" />
            保存
          </Button>
        </div>
      </div>
    </div>
  );
}
