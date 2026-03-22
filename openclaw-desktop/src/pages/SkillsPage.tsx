import { useEffect, useState, useCallback } from 'react';
import { Puzzle, Search, Loader2 } from 'lucide-react';
import { SkillCard } from '@/features/skills/SkillCard';
import { SkillEditorModal } from '@/features/skills/SkillEditorModal';
import { SkillUploadButton } from '@/features/skills/SkillUploadButton';
import { useSkillStore } from '@/stores/useSkillStore';
import { openclawApi } from '@/services/openclaw-api';
import type { Skill } from '@/types';

export function SkillsPage() {
  const { skills, isLoading, setSkills, setLoading, addSkill, updateSkill, removeSkill, toggleSkill } = useSkillStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  // Load skills on mount
  useEffect(() => {
    const loadSkills = async () => {
      setLoading(true);
      try {
        const data = await openclawApi.getSkills();
        setSkills(data);
      } catch (error) {
        console.error('Failed to load skills:', error);
      } finally {
        setLoading(false);
      }
    };
    loadSkills();
  }, [setSkills, setLoading]);

  const handleToggle = useCallback(async (id: string, enabled: boolean) => {
    await openclawApi.toggleSkill(id, enabled);
    toggleSkill(id, enabled);
  }, [toggleSkill]);

  const handleEdit = useCallback((skill: Skill) => {
    setEditingSkill(skill);
    setIsEditorOpen(true);
  }, []);

  const handleSave = useCallback(async (skill: Skill) => {
    await openclawApi.updateSkill(skill);
    updateSkill(skill);
  }, [updateSkill]);

  const handleDelete = useCallback(async (id: string) => {
    await openclawApi.deleteSkill(id);
    removeSkill(id);
  }, [removeSkill]);

  const handleUpload = useCallback(async (skill: Omit<Skill, 'id'>) => {
    const newSkill = await openclawApi.uploadSkill(skill);
    addSkill(newSkill);
  }, [addSkill]);

  const filteredSkills = skills.filter(
    (skill) =>
      skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skill.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const enabledCount = skills.filter((s) => s.enabled).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">技能工作室</h2>
          <p className="text-muted-foreground mt-1">
            管理和配置您的 AI 技能
            <span className="ml-2 text-sm">
              ({enabledCount}/{skills.length} 已启用)
            </span>
          </p>
        </div>
        <div className="w-full sm:w-auto">
          <SkillUploadButton onUpload={handleUpload} />
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="搜索技能..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full sm:w-80 bg-secondary rounded-lg pl-10 pr-4 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      </div>

      {/* Skills Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : filteredSkills.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
          <Puzzle className="w-12 h-12 mb-4 opacity-50" />
          <p className="text-lg font-medium">暂无技能</p>
          <p className="text-sm">导入或创建您的第一个技能</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSkills.map((skill) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              onToggle={handleToggle}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Editor Modal */}
      <SkillEditorModal
        skill={editingSkill}
        isOpen={isEditorOpen}
        onClose={() => {
          setIsEditorOpen(false);
          setEditingSkill(null);
        }}
        onSave={handleSave}
      />
    </div>
  );
}
