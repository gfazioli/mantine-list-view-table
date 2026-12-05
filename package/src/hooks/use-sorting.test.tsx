import { renderHook } from '@testing-library/react';
import { useSorting } from './use-sorting';

describe('useSorting', () => {
  it('returns sorted data and the status from defaultSortStatus', () => {
    const data = [{ n: 2 }, { n: 3 }, { n: 1 }];
    const { result } = renderHook(() =>
      useSorting({ data, defaultSortStatus: { columnKey: 'n', direction: 'desc' } })
    );

    expect(result.current.sortedData.map((row) => row.n)).toEqual([3, 2, 1]);
    expect(result.current.effectiveSortStatus).toEqual({ columnKey: 'n', direction: 'desc' });
  });

  // Array.prototype.sort leaves the order to each engine when the comparator
  // is inconsistent. With defaultSortStatus the sort also runs on the server,
  // so two empty values must compare equal (in both argument orders), or the
  // server and the browser could disagree and the hydration would mismatch.
  it('passes a consistent comparator to sort for empty values', () => {
    const data = [
      { id: 1, name: null },
      { id: 2, name: 'B' },
      { id: 3, name: undefined },
    ];
    const sortSpy = jest.spyOn(Array.prototype, 'sort');
    renderHook(() =>
      useSorting({ data, defaultSortStatus: { columnKey: 'name', direction: 'asc' } })
    );
    const call = sortSpy.mock.contexts.findIndex(
      (context) => Array.isArray(context) && context.includes(data[1])
    );
    const compare = sortSpy.mock.calls[call]?.[0] as (a: unknown, b: unknown) => number;
    sortSpy.mockRestore();

    expect(compare).toBeInstanceOf(Function);
    expect(compare(data[0], data[2])).toBe(0);
    expect(compare(data[2], data[0])).toBe(0);
    expect(compare(data[0], data[1])).toBe(1);
    expect(compare(data[1], data[0])).toBe(-1);
  });
});
