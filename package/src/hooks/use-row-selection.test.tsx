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
