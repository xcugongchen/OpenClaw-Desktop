import { create } from 'zustand';
import type { Skill } from '@/types';

interface SkillState {
  skills: Skill[];
  isLoading: boolean;
  error: string | null;

  // Actions
  setSkills: (skills: Skill[]) => void;
  addSkill: (skill: Skill) => void;
  updateSkill: (skill: Skill) => void;
  removeSkill: (id: string) => void;
  toggleSkill: (id: string, enabled: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useSkillStore = create<SkillState>((set) => ({
  skills: [],
  isLoading: false,
  error: null,

  setSkills: (skills) => set({ skills }),

  addSkill: (skill) => set((state) => ({
    skills: [...state.skills, skill],
  })),

  updateSkill: (skill) => set((state) => ({
    skills: state.skills.map((s) => (s.id === skill.id ? skill : s)),
  })),

  removeSkill: (id) => set((state) => ({
    skills: state.skills.filter((s) => s.id !== id),
  })),

  toggleSkill: (id, enabled) => set((state) => ({
    skills: state.skills.map((s) =>
      s.id === id ? { ...s, enabled } : s
    ),
  })),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),
}));
