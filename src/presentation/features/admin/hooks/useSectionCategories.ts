'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Category, CategorySection } from '@domain/entities/Category';
import { adminApiService } from '../services/adminApiService';

const DEFAULT_FALLBACKS: Record<CategorySection, string[]> = {
  projects: ['VR & Games', 'IT & Software', 'Simulators & IoT', 'Multimedia & Video'],
  skills: [
    'Software Dev (Web & Mobile)',
    'Game Dev & XR',
    'IT & Systems',
    'Multimedia & Design',
    'Professional & Team',
  ],
  gallery: ['Exhibition', 'Photography', 'Design', 'VR/AR'],
  experience: ['Full-time', 'Contract', 'Internship', 'Freelance'],
};

export function useSectionCategories(section: CategorySection) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryNames, setCategoryNames] = useState<string[]>(DEFAULT_FALLBACKS[section]);
  const [loading, setLoading] = useState(true);

  const refreshCategories = useCallback(async () => {
    setLoading(true);
    const res = await adminApiService.list<Category>(
      `/api/categories?section=${encodeURIComponent(section)}`
    );
    if (res.success && Array.isArray(res.data) && res.data.length > 0) {
      setCategories(res.data);
      setCategoryNames(res.data.map((c) => c.name));
    }
    setLoading(false);
  }, [section]);

  useEffect(() => {
    refreshCategories();
  }, [refreshCategories]);

  return {
    categories,
    categoryNames,
    loading,
    refreshCategories,
  };
}
