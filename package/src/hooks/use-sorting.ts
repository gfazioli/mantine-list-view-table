import { useCallback, useMemo, useState } from 'react';
import type { ListViewTableSortDirection, ListViewTableSortStatus } from '../types';
import { getNestedValue } from '../utils';

export interface UseSortingOptions<T> {
  data: T[];
  sortStatus?: ListViewTableSortStatus;
  /**
   * Initial value of the internal sort status, read once on mount. Ignored
   * while `sortStatus` and `onSort` are both provided (external sorting).
   */
  defaultSortStatus?: ListViewTableSortStatus;
  onSort?: (sortStatus: ListViewTableSortStatus) => void;
}

export interface UseSortingReturn<T> {
  sortedData: T[];
  effectiveSortStatus: ListViewTableSortStatus | undefined;
  handleSort: (columnKey: string) => void;
}

export function useSorting<T>({
  data,
  sortStatus,
  defaultSortStatus,
  onSort,
}: UseSortingOptions<T>): UseSortingReturn<T> {
  // Seeded synchronously, so the first render (server render included) is
  // already sorted: no effect-based initialisation.
  const [internalSortStatus, setInternalSortStatus] = useState<ListViewTableSortStatus | undefined>(
    defaultSortStatus
  );

  // Fix Bug #5: When sortStatus is provided (controlled), data is returned as-is.
  // The parent is responsible for sorting.
  const isControlled = sortStatus !== undefined && onSort !== undefined;
  const effectiveSortStatus = isControlled ? sortStatus : internalSortStatus;

  const handleSort = useCallback(
    (columnKey: string) => {
      const newDirection: ListViewTableSortDirection =
        effectiveSortStatus?.columnKey === columnKey && effectiveSortStatus.direction === 'asc'
          ? 'desc'
          : 'asc';
      const newSortStatus = { columnKey, direction: newDirection };

      if (onSort) {
        onSort(newSortStatus);
      }

      if (!isControlled) {
        setInternalSortStatus(newSortStatus);
      }
    },
    [onSort, effectiveSortStatus, isControlled]
  );

  const sortedData = useMemo(() => {
    // When controlled, return data as-is — parent handles sorting
    if (isControlled) {
      return data;
    }

    if (!effectiveSortStatus) {
      return data;
    }

    const { columnKey, direction } = effectiveSortStatus;
    return [...data].sort((a, b) => {
      const aValue = getNestedValue(a, columnKey);
      const bValue = getNestedValue(b, columnKey);
      const aEmpty = aValue === null || aValue === undefined;
      const bEmpty = bValue === null || bValue === undefined;

      // Empty values go last in both directions. Two empty values compare
      // equal, so the comparator stays consistent and the (stable) sort keeps
      // their order on every engine: the server and the browser agree.
      if (aEmpty && bEmpty) {
        return 0;
      }
      if (aEmpty) {
        return 1;
      }
      if (bEmpty) {
        return -1;
      }

      if (aValue < bValue) {
        return direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [data, effectiveSortStatus, isControlled]);

  return { sortedData, effectiveSortStatus, handleSort };
}
