import { useState } from 'react';
import {
  Puzzle,
  Settings,
  Trash2,
  Power,
  PowerOff,
  Code,
  FileText,
  BarChart3,
  Languages,
  Image,
  MoreHorizontal,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Skill } from '@/types';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Code,
  FileText,
  BarChart3,
  Languages,
  Image,
  Puzzle,
};

interface SkillCardProps {
  skill: Skill;
  onToggle: (id: string, enabled: boolean) => void;
  onEdit: (skill: Skill) => void;
  onDelete: (id: string) => void;
}

export function SkillCard({ skill, onToggle, onEdit, onDelete }: SkillCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const Icon = iconMap[skill.icon] || Puzzle;

  const handleDelete = () => {
    if (isDeleting) {
      onDelete(skill.id);
      setIsDeleting(false);
    } else {
      setIsDeleting(true);
      setTimeout(() => setIsDeleting(false), 3000);
    }
  };

  return (
    <div
      className={cn(
        'relative rounded-xl border bg-card p-5 transition-all duration-300 hover:shadow-lg',
        skill.enabled
          ? 'border-primary/30 shadow-primary/5'
          : 'border-border opacity-75 hover:opacity-100'
      )}
    >
      {/* Status Badge */}
      <div
        className={cn(
          'absolute top-4 right-4 flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium',
          skill.enabled
            ? 'bg-green-500/10 text-green-500'
            : 'bg-muted text-muted-foreground'
        )}
      >
        {skill.enabled ? (
          <>
            <Power className="w-3 h-3" />
            已启用
          </>
        ) : (
          <>
            <PowerOff className="w-3 h-3" />
            已禁用
          </>
        )}
      </div>

      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        <div
          className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center transition-colors',
            skill.enabled
              ? 'bg-primary/10 text-primary'
              : 'bg-muted text-muted-foreground'
          )}
        >
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0 pr-20">
          <h3 className="font-semibold text-foreground truncate">{skill.name}</h3>
          <p className="text-sm text-muted-foreground mt-0.5">ID: {skill.id}</p>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-muted-foreground mb-4 line-clamp-2 min-h-[40px]">
        {skill.description}
      </p>

      {/* Config Preview */}
      {skill.config && Object.keys(skill.config).length > 0 && (
        <div className="mb-4 p-3 rounded-lg bg-secondary/50">
          <p className="text-xs text-muted-foreground font-medium mb-2">配置项:</p>
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(skill.config).slice(0, 3).map((key) => (
              <span
                key={key}
                className="px-2 py-0.5 bg-background rounded text-xs text-foreground"
              >
                {key}
              </span>
            ))}
            {Object.keys(skill.config).length > 3 && (
              <span className="px-2 py-0.5 bg-background rounded text-xs text-muted-foreground">
                +{Object.keys(skill.config).length - 3}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        {/* Toggle Switch */}
        <button
          onClick={() => onToggle(skill.id, !skill.enabled)}
          className={cn(
            'relative w-11 h-6 rounded-full transition-colors duration-200',
            skill.enabled ? 'bg-primary' : 'bg-muted'
          )}
        >
          <span
            className={cn(
              'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform duration-200',
              skill.enabled ? 'left-6' : 'left-1'
            )}
          />
        </button>

        {/* Action Buttons */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(skill)}
            className="h-8 px-2"
          >
            <Settings className="w-4 h-4 mr-1" />
            配置
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={handleDelete}
                className={cn(
                  'text-destructive focus:text-destructive',
                  isDeleting && 'bg-destructive/10'
                )}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                {isDeleting ? '确认删除?' : '删除'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
