import { act, renderHook } from '@testing-library/react';
import React from 'react';
import { useRowSelection } from './use-row-selection';

describe('useRowSelection', () => {
  const rows = [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }];
  const getRowKey = (row: (typeof rows)[number]) => row.id;
  const click = { shiftKey: false } as React.MouseEvent;
  const shiftClick = { shiftKey: true } as React.MouseEvent;

  it('uses the first click as the anchor before React commits the next render', () => {
    const { result } = renderHook(() =>
      useRowSelection({ data: rows, getRowKey, selectionMode: 'multiple' })
    );

    act(() => {
      result.current.handleRowClick(0, click);
      result.current.handleRowClick(2, shiftClick);
    });

    expect(result.current.lastSelectedIndex).toBe(0);
    expect(Array.from(result.current.selectedKeys)).toEqual([0, 1, 2]);
  });

  it('forgets an anchor removed in the same batch as the click', () => {
    const { result } = renderHook(() => {
      const [data, setData] = React.useState(rows);
      return useRowSelection({
        data,
        getRowKey,
        selectionMode: 'multiple',
        onSelectionChange: () => setData(rows.slice(0, 2)),
      });
    });

    act(() => result.current.handleRowClick(3, click));
    expect(result.current.lastSelectedIndex).toBeNull();
    act(() => result.current.handleRowClick(0, shiftClick));
    expect(Array.from(result.current.selectedKeys)).toEqual([0]);
    expect(result.current.lastSelectedIndex).toBe(0);
  });

  it('updates the anchor when a new key moves to the previous anchor index', () => {
    const { result, rerender } = renderHook(
      (data: typeof rows) => useRowSelection({ data, getRowKey, selectionMode: 'multiple' }),
      { initialProps: rows }
    );

    act(() => result.current.handleRowClick(0, click));
    act(() => {
      result.current.handleRowClick(2, click);
      rerender([rows[2], rows[1], rows[0], rows[3]]);
    });

    expect(result.current.lastSelectedIndex).toBe(0);
    act(() => result.current.handleRowClick(1, shiftClick));
    expect(Array.from(result.current.selectedKeys)).toEqual([2, 1]);
  });

  it('keeps a replacement anchor selected while the old one is being removed', () => {
    const { result, rerender } = renderHook(
      function useSelection(data: typeof rows) {
        const selection = useRowSelection({ data, getRowKey, selectionMode: 'multiple' });
        const previous = React.useRef(data);
        React.useLayoutEffect(() => {
          if (previous.current !== data) {
            previous.current = data;
            selection.handleRowClick(0, click);
          }
        }, [data, selection]);
        return selection;
      },
      { initialProps: rows }
    );

    act(() => result.current.handleRowClick(0, click));
    rerender(rows.slice(1));
    expect(result.current.lastSelectedIndex).toBe(0);
    act(() => result.current.handleRowClick(2, shiftClick));
    expect(Array.from(result.current.selectedKeys)).toEqual([1, 2, 3]);
  });
});
