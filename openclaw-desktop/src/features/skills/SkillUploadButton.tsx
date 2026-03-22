import { useState, useRef } from 'react';
import { Upload, FileJson, X, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { Skill } from '@/types';

interface SkillUploadButtonProps {
  onUpload: (skill: Omit<Skill, 'id'>) => void;
}

export function SkillUploadButton({ onUpload }: SkillUploadButtonProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFile = (file: File) => {
    setError(null);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        setFileContent(content);

        // Validate JSON
        const parsed = JSON.parse(content);
        if (!parsed.name || !parsed.description) {
          setError('技能文件必须包含 name 和 description 字段');
          return;
        }

        setShowModal(true);
      } catch {
        setError('无效的技能文件格式');
      }
    };
    reader.readAsText(file);
  };

  const handleUpload = () => {
    if (!fileContent) return;

    try {
      const parsed = JSON.parse(fileContent);
      const skill: Omit<Skill, 'id'> = {
        name: parsed.name,
        description: parsed.description,
        icon: parsed.icon || 'Puzzle',
        enabled: false,
        config: parsed.config || {},
      };

      onUpload(skill);
      setShowModal(false);
      setFileContent(null);
      setFileName('');
      setError(null);
    } catch {
      setError('解析技能文件失败');
    }
  };

  const handleClose = () => {
    setShowModal(false);
    setFileContent(null);
    setFileName('');
    setError(null);
  };

  return (
    <>
      {/* Upload Button / Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative rounded-lg border-2 border-dashed transition-all duration-200',
          isDragging
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50 hover:bg-secondary/50'
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileSelect}
          className="hidden"
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 px-4 py-2 w-full"
        >
          <Upload className="w-4 h-4" />
          <span className="text-sm">导入技能</span>
        </button>

        {isDragging && (
          <div className="absolute inset-0 flex items-center justify-center bg-primary/5 rounded-lg">
            <p className="text-sm text-primary font-medium">释放文件以上传</p>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-card rounded-xl border border-border shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-lg font-semibold text-foreground">导入技能</h2>
              <Button variant="ghost" size="icon" onClick={handleClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {/* File Info */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FileJson className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{fileName}</p>
                  <p className="text-sm text-muted-foreground">JSON 文件</p>
                </div>
                <Check className="w-5 h-5 text-green-500" />
              </div>

              {/* Preview */}
              {fileContent && (
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    预览
                  </label>
                  <pre className="p-3 rounded-lg bg-secondary text-xs font-mono text-foreground overflow-auto max-h-48">
                    {fileContent}
                  </pre>
                </div>
              )}

              {error && (
                <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
                  {error}
                </p>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border bg-secondary/30">
              <Button variant="outline" onClick={handleClose}>
                取消
              </Button>
              <Button onClick={handleUpload} disabled={!!error} className="gap-2">
                <Upload className="w-4 h-4" />
                导入
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
