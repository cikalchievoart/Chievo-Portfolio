import { fetchApi } from '@presentation/shared/lib/httpApiClient';

export const adminApiService = {
  list<T>(endpoint: string) {
    return fetchApi<T[]>(endpoint);
  },

  get<T>(endpoint: string) {
    return fetchApi<T>(endpoint);
  },

  save<T>(endpoint: string, payload: unknown, isEdit: boolean) {
    return fetchApi<T>(endpoint, {
      method: isEdit ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    });
  },

  remove(endpoint: string, query: string) {
    return fetchApi<void>(`${endpoint}?${query}`, {
      method: 'DELETE',
    });
  },

  seedDatabase() {
    return fetchApi<{ summary: Record<string, number> }>('/api/db/seed', {
      method: 'POST',
    });
  },
};
