import { useIsomorphicEffect } from '@mantine/hooks';
import { useCallback, useMemo, useRef, useState } from 'react';
import type { ListViewTableSelectionMode } from '../types';
import { useRowIndex } from './use-row-index';

export interface UseRowSelectionOptions<T> {
  data: T[];
  getRowKey: (record: T, index: number) => React.Key;
  selectionMode?: ListViewTableSelectionMode;
  selectedRows?: React.Key[];
  defaultSelectedRows?: React.Key[];
  onSelectionChange?: (selectedKeys: React.Key[], records: T[]) => void;
}

export interface UseRowSelectionReturn {
  selectedKeys: Set<React.Key>;
  lastSelectedIndex: number | null;
  handleRowClick: (index: number, event: React.MouseEvent) => void;
  isSelected: (key: React.Key) => boolean;
  selectAll: () => void;
  clearSelection: () => void;
}

export function useRowSelection<T>({
  data,
  getRowKey,
  selectionMode,
  selectedRows,
  defaultSelectedRows,
  onSelectionChange,
}: UseRowSelectionOptions<T>): UseRowSelectionReturn {
  const [internalSelectedKeys, setInternalSelectedKeys] = useState<Set<React.Key>>(
    new Set(defaultSelectedRows ?? [])
  );
  const [lastSelectedIndex, setLastSelectedIndex] = useRowIndex(data, getRowKey);
  const anchorRef = useRef<number | null>(null);

  // Keep consecutive calls in one batch synchronous, then follow the key on reorder.
  useIsomorphicEffect(() => {
    anchorRef.current = lastSelectedIndex;
  }, [lastSelectedIndex]);

  const isControlled = selectedRows !== undefined;
  const currentKeys = useMemo(
    () => (isControlled ? new Set(selectedRows) : internalSelectedKeys),
    [isControlled, selectedRows, internalSelectedKeys]
  );

  const updateSelection = useCallback(
    (newKeys: Set<React.Key>) => {
      if (!isControlled) {
        setInternalSelectedKeys(newKeys);
      }
      const keysArray = Array.from(newKeys);
      const records = data.filter((record, index) => newKeys.has(getRowKey(record, index)));
      onSelectionChange?.(keysArray, records);
    },
    [isControlled, data, getRowKey, onSelectionChange]
  );

  const handleRowClick = useCallback(
    (index: number, event: React.MouseEvent) => {
      if (!selectionMode) {
        return;
      }

      const key = getRowKey(data[index], index);

      if (selectionMode === 'multiple' && event.shiftKey && anchorRef.current !== null) {
        const start = Math.min(anchorRef.current, index);
        const end = Math.max(anchorRef.current, index);
        const newKeys = new Set(currentKeys);
        for (let i = start; i <= end; i++) {
          newKeys.add(getRowKey(data[i], i));
        }
        updateSelection(newKeys);
        return;
      }

      anchorRef.current = index;
      setLastSelectedIndex(index);

      if (selectionMode === 'multiple' && (event.metaKey || event.ctrlKey)) {
        const newKeys = new Set(currentKeys);
        if (newKeys.has(key)) {
          newKeys.delete(key);
        } else {
          newKeys.add(key);
        }
        updateSelection(newKeys);
      } else {
        updateSelection(new Set([key]));
      }
    },
    [selectionMode, data, getRowKey, currentKeys, updateSelection, setLastSelectedIndex]
  );

  const isSelected = useCallback((key: React.Key) => currentKeys.has(key), [currentKeys]);

  const selectAll = useCallback(() => {
    if (selectionMode !== 'multiple') {
      return;
    }
    const allKeys = new Set<React.Key>(data.map((record, index) => getRowKey(record, index)));
    updateSelection(allKeys);
  }, [selectionMode, data, getRowKey, updateSelection]);

  const clearSelection = useCallback(() => {
    updateSelection(new Set<React.Key>());
  }, [updateSelection]);

  return {
    selectedKeys: currentKeys,
    lastSelectedIndex,
    handleRowClick,
    isSelected,
    selectAll,
    clearSelection,
  };
}
