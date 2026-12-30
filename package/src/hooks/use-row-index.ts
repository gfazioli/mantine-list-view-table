import { useCallback, useEffect, useMemo, useState } from 'react';

// Keep the key across reorders, but forget it once the record leaves the table.
export function useRowIndex<T>(data: T[], getRowKey: (record: T, index: number) => React.Key) {
  const [key, setKey] = useState<React.Key | null>(null);
  const index = useMemo(
    () => (key === null ? -1 : data.findIndex((record, i) => getRowKey(record, i) === key)),
    [data, getRowKey, key]
  );

  useEffect(() => {
    if (index === -1 && key !== null) {
      // A consumer may already have chosen a different row in a layout effect.
      setKey((current) => (current === key ? null : current));
    }
  }, [index, key]);

  const setIndex = useCallback(
    (next: number | null) => setKey(next === null ? null : getRowKey(data[next], next)),
    [data, getRowKey]
  );

  return [index === -1 ? null : index, setIndex] as const;
}
