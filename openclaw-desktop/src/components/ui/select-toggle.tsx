import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SelectToggleOption<T> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface SelectToggleProps<T extends string> {
  value: T;
  options: SelectToggleOption<T>[];
  onChange: (value: T) => void;
  className?: string;
  size?: 'sm' | 'md';
}

export function SelectToggle<T extends string>({
  value,
  options,
  onChange,
  className,
  size = 'md',
}: SelectToggleProps<T>) {
  return (
    <div className={cn('relative', className)}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className={cn(
          'appearance-none bg-secondary hover:bg-secondary/80 rounded-lg font-medium transition-colors cursor-pointer',
          'focus:outline-none focus:ring-2 focus:ring-primary/50',
          size === 'sm' ? 'px-2 py-1 text-xs pr-6' : 'px-3 py-1.5 text-sm pr-8'
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className={cn(
          'absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none',
          size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'
        )}
      />
    </div>
  );
}
