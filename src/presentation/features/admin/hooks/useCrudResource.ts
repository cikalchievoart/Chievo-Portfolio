'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { notifications } from '@mantine/notifications';
import { CheckCircleIcon, AlertTriangleIcon } from '@presentation/shared/ui/AppIcons';
import { adminApiService } from '../services/adminApiService';

export interface CrudStatusMessage {
  type: 'success' | 'error';
  text: string;
}

export function useCrudResource<T>(endpoint: string) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<CrudStatusMessage | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    const res = await adminApiService.list<T>(endpoint);
    if (res.success && Array.isArray(res.data)) {
      setItems(res.data);
    } else if (res.error) {
      setStatusMessage({ type: 'error', text: res.error });
    }
    setLoading(false);
  }, [endpoint]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const saveItem = useCallback(
    async (payload: unknown, isEdit: boolean, successText: string) => {
      setSaving(true);
      setStatusMessage(null);
      const res = await adminApiService.save(endpoint, payload, isEdit);
      setSaving(false);

      if (res.success) {
        setStatusMessage({ type: 'success', text: successText });
        notifications.show({
          title: isEdit ? 'Updated' : 'Created',
          message: successText,
          color: 'teal',
          icon: React.createElement(CheckCircleIcon, { className: 'w-4 h-4' }),
        });
        await fetchItems();
        return true;
      }

      const errorText = res.error || 'Failed to save changes.';
      setStatusMessage({ type: 'error', text: errorText });
      notifications.show({
        title: 'Save Failed',
        message: errorText,
        color: 'red',
        icon: React.createElement(AlertTriangleIcon, { className: 'w-4 h-4' }),
      });
      return false;
    },
    [endpoint, fetchItems]
  );

  const deleteItem = useCallback(
    async (query: string, successText: string) => {
      setDeleting(true);
      const res = await adminApiService.remove(endpoint, query);
      setDeleting(false);

      if (res.success) {
        setStatusMessage({ type: 'success', text: successText });
        notifications.show({
          title: 'Deleted',
          message: successText,
          color: 'teal',
          icon: React.createElement(CheckCircleIcon, { className: 'w-4 h-4' }),
        });
        await fetchItems();
        return true;
      }

      const errorText = res.error || 'Failed to delete item.';
      setStatusMessage({ type: 'error', text: errorText });
      notifications.show({
        title: 'Delete Failed',
        message: errorText,
        color: 'red',
        icon: React.createElement(AlertTriangleIcon, { className: 'w-4 h-4' }),
      });
      return false;
    },
    [endpoint, fetchItems]
  );

  return {
    items,
    loading,
    saving,
    deleting,
    statusMessage,
    setStatusMessage,
    fetchItems,
    saveItem,
    deleteItem,
  };
}
