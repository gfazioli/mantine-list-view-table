import { render, screen } from '@mantine-tests/core';
import { MantineProvider } from '@mantine/core';
import { fireEvent, render as renderReact } from '@testing-library/react';
import React from 'react';
// The Node build, as on a real server (the browser build needs MessageChannel).
import { renderToString } from 'react-dom/server.node';
import { ListViewTable } from './ListViewTable';

interface TestData {
  id: number;
  name: string;
  value: string;
}

const testData: TestData[] = [
  { id: 1, name: 'Item 1', value: 'Value 1' },
  { id: 2, name: 'Item 2', value: 'Value 2' },
  { id: 3, name: 'Item 3', value: 'Value 3' },
];

const testColumns = [
  { key: 'name', title: 'Name', sortable: true },
  { key: 'value', title: 'Value', sortable: false },
];

describe('ListViewTable', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <ListViewTable columns={testColumns as any} data={testData} rowKey="id" height={300} />
    );
    expect(container).toBeTruthy();
  });

  it('displays column headers', () => {
    render(<ListViewTable columns={testColumns as any} data={testData} rowKey="id" height={300} />);

    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Value')).toBeInTheDocument();
  });

  it('displays data rows', () => {
    render(<ListViewTable columns={testColumns as any} data={testData} rowKey="id" height={300} />);

    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Value 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
    expect(screen.getByText('Value 2')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    render(
      <ListViewTable
        columns={testColumns as any}
        data={[]}
        rowKey="id"
        height={300}
        emptyText="No items found"
      />
    );

    expect(screen.getByText('No items found')).toBeInTheDocument();
  });

  it('shows custom empty state component when no data', () => {
    const CustomEmptyState = () => (
      <div data-testid="custom-empty-state">
        <h3>No Data Available</h3>
        <p>Try adding some items or check back later.</p>
      </div>
    );

    render(
      <ListViewTable
        columns={testColumns as any}
        data={[]}
        rowKey="id"
        height={300}
        emptyText={<CustomEmptyState />}
      />
    );

    expect(screen.getByTestId('custom-empty-state')).toBeInTheDocument();
    expect(screen.getByText('No Data Available')).toBeInTheDocument();
    expect(screen.getByText('Try adding some items or check back later.')).toBeInTheDocument();
  });

  it('shows JSX element as empty state when no data', () => {
    const emptyStateElement = (
      <div data-testid="jsx-empty-state">
        <strong>Empty!</strong>
        <span>No records to display</span>
      </div>
    );

    render(
      <ListViewTable
        columns={testColumns as any}
        data={[]}
        rowKey="id"
        height={300}
        emptyText={emptyStateElement}
      />
    );

    expect(screen.getByTestId('jsx-empty-state')).toBeInTheDocument();
    expect(screen.getByText('Empty!')).toBeInTheDocument();
    expect(screen.getByText('No records to display')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    render(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        height={300}
        loading
      />
    );

    // Check if loader is present
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('applies custom loadingProps to Loader', () => {
    render(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        height={300}
        loading
        loadingProps={{ size: 'xl', color: 'red' }}
      />
    );
    // Loader should have custom props
    expect(screen.getByRole('status').querySelector('.mantine-Loader-root')).toBeTruthy();
  });

  it('renders custom loadingComponent (element)', () => {
    render(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        height={300}
        loading
        loadingComponent={<div data-testid="custom-loader">Custom Loading...</div>}
      />
    );
    expect(screen.getByTestId('custom-loader')).toBeInTheDocument();
  });

  it('renders custom loadingComponent (function)', () => {
    const CustomLoader = (props: any) => (
      <div data-testid="custom-fn-loader">Loading {props.text}</div>
    );
    render(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        height={300}
        loading
        loadingComponent={CustomLoader}
        loadingProps={{ text: 'with function' }}
      />
    );
    expect(screen.getByTestId('custom-fn-loader')).toHaveTextContent('Loading with function');
  });

  // === Bug regression tests ===

  it('does not crash with vertical variant and fewer than 2 columns', () => {
    const singleColumn = [{ key: 'name', title: 'Name' }];
    const { container } = render(
      <ListViewTable
        columns={singleColumn as any}
        data={testData}
        rowKey="id"
        height={300}
        tableProps={{ variant: 'vertical' }}
      />
    );
    expect(container).toBeTruthy();
    expect(screen.getByText('Vertical variant requires at least 2 columns')).toBeInTheDocument();
  });

  it('does not sort data internally when sortStatus is controlled externally', () => {
    const sortedByNameDesc = [...testData].sort((a, b) => b.name.localeCompare(a.name));

    const { container } = render(
      <ListViewTable
        columns={testColumns as any}
        data={sortedByNameDesc}
        rowKey="id"
        height={300}
        sortStatus={{ columnKey: 'name', direction: 'desc' }}
        onSort={() => {}}
      />
    );

    // Data should be rendered in the exact order provided (not re-sorted)
    const rows = container.querySelectorAll('tbody tr');
    expect(rows[0]).toHaveTextContent('Item 3');
    expect(rows[1]).toHaveTextContent('Item 2');
    expect(rows[2]).toHaveTextContent('Item 1');
  });

  it('defaults enableColumnReordering and enableColumnResizing to false', () => {
    const { container } = render(
      <ListViewTable columns={testColumns as any} data={testData} rowKey="id" height={300} />
    );

    // No drag handles should be present
    expect(container.querySelector('.mantine-ListViewTable-dragHandle')).toBeNull();
    // No resize handles should be present
    expect(container.querySelector('.mantine-ListViewTable-resizeHandle')).toBeNull();
  });

  // === Row Selection tests ===

  it('renders clickable rows when selectionMode is set', () => {
    const { container } = render(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        height={300}
        selectionMode="single"
      />
    );

    const rows = container.querySelectorAll('tbody tr');
    expect(rows.length).toBe(3);
    expect(rows[0]).toHaveStyle({ cursor: 'pointer' });
  });

  it('calls onSelectionChange on row click', () => {
    const onSelectionChange = jest.fn();

    render(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        height={300}
        selectionMode="single"
        onSelectionChange={onSelectionChange}
      />
    );

    const rows = screen.getAllByRole('row');
    // rows[0] is the header row, rows[1] is first data row
    fireEvent.click(rows[1]);
    expect(onSelectionChange).toHaveBeenCalledWith([1], expect.any(Array));
  });

  it('supports controlled selection', () => {
    const { container } = render(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        height={300}
        selectionMode="multiple"
        selectedRows={[1, 3]}
      />
    );

    const rows = container.querySelectorAll('tbody tr');
    expect(rows[0]).toHaveAttribute('data-selected', 'true');
    expect(rows[1]).not.toHaveAttribute('data-selected');
    expect(rows[2]).toHaveAttribute('data-selected', 'true');
  });

  // === Column Visibility tests ===

  it('hides columns based on hiddenColumns prop', () => {
    render(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        height={300}
        hiddenColumns={['value']}
      />
    );

    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.queryByText('Value')).toBeNull();
  });

  it('toggles column visibility', () => {
    const onHiddenColumnsChange = jest.fn();

    const { rerender } = render(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        height={300}
        hiddenColumns={[]}
        onHiddenColumnsChange={onHiddenColumnsChange}
      />
    );

    // Both columns visible
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Value')).toBeInTheDocument();

    // Re-render with value column hidden
    rerender(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        height={300}
        hiddenColumns={['value']}
        onHiddenColumnsChange={onHiddenColumnsChange}
      />
    );

    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.queryByText('Value')).toBeNull();
  });

  // === Keyboard Navigation tests ===

  it('renders with keyboard navigation support when selectionMode is set', () => {
    const { container } = render(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        height={300}
        selectionMode="multiple"
        enableKeyboardNavigation
      />
    );

    // The component root should be focusable for keyboard navigation
    const root = container.querySelector('[tabindex="0"]');
    expect(root).toBeTruthy();
  });

  it('does not have tabindex when keyboard navigation is disabled', () => {
    const { container } = render(
      <ListViewTable columns={testColumns as any} data={testData} rowKey="id" height={300} />
    );

    const focusable = container.querySelector('[tabindex="0"]');
    expect(focusable).toBeNull();
  });

  // === tableProps pass-through ===

  it('passes additional props via tableProps', () => {
    const { container } = render(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        height={300}
        tableProps={{ 'data-testid': 'inner-table' } as any}
      />
    );

    expect(container.querySelector('[data-testid="inner-table"]')).toBeTruthy();
  });

  // === Responsive Props tests ===

  it('renders with responsive height prop (object)', () => {
    const { container } = render(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        height={{ base: 200, sm: 300, md: 400 }}
      />
    );
    // Should render a <style> tag with CSS variables from ListViewTableMediaVariables
    const styleTags = container.querySelectorAll('style');
    const styleContent = Array.from(styleTags)
      .map((s) => s.textContent)
      .join('');
    expect(styleContent).toContain('--list-view-height');
  });

  it('renders with responsive font and spacing props', () => {
    const { container } = render(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        horizontalSpacing={{ base: 'xs', md: 'sm' }}
        verticalSpacing={{ base: 'xs', md: 'sm' }}
        headerTitleFontSize={{ base: 'xs', md: 'sm' }}
        cellFontSize={{ base: 'xs', md: 'sm' }}
        cellFontWeight={{ base: 400, lg: 500 }}
      />
    );
    const styleTags = container.querySelectorAll('style');
    const styleContent = Array.from(styleTags)
      .map((s) => s.textContent)
      .join('');
    expect(styleContent).toContain('--list-view-horizontal-spacing');
    expect(styleContent).toContain('--list-view-cell-font-size');
  });

  it('renders with scalar (non-responsive) props without errors', () => {
    const { container } = render(
      <ListViewTable
        columns={testColumns as any}
        data={testData}
        rowKey="id"
        height={400}
        width="100%"
        horizontalSpacing="md"
        verticalSpacing="sm"
        headerTitleFontSize="sm"
        cellFontSize="xs"
      />
    );
    expect(container.querySelector('table')).toBeTruthy();
  });

  describe('sorting', () => {
    // Passed in neither name nor size order, so any sort is visible.
    const sortData = [
      { id: 1, name: 'Banana', size: 20, rank: 3 },
      { id: 2, name: 'Cherry', size: 5, rank: 1 },
      { id: 3, name: 'Apple', size: 10, rank: 2 },
    ];

    const sortColumns = [
      { key: 'name', title: 'Name', sortable: true },
      { key: 'size', title: 'Size', sortable: true },
      { key: 'rank', title: 'Rank' },
    ];

    const rowNames = (root: ParentNode) =>
      Array.from(root.querySelectorAll('tbody tr')).map(
        (row) => row.querySelector('td')?.textContent
      );

    const header = (root: ParentNode, key: string) =>
      root.querySelector(`th[data-column-key="${key}"]`) as HTMLElement;

    const sortedHeaders = (root: ParentNode) =>
      Array.from(root.querySelectorAll('th[aria-sort]')).map((th) => [
        th.getAttribute('data-column-key'),
        th.getAttribute('aria-sort'),
      ]);

    const clickHeader = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

    it('keeps focus and the Shift anchor on the clicked record after sorting', () => {
      const { container } = render(
        <ListViewTable columns={sortColumns} data={sortData} rowKey="id" selectionMode="multiple" />
      );

      fireEvent.click(screen.getByText('Banana'));
      clickHeader('Name');
      expect(rowNames(container)).toEqual(['Apple', 'Banana', 'Cherry']);
      expect(container.querySelector('tr[data-focused] td')?.textContent).toBe('Banana');

      fireEvent.click(screen.getByText('Cherry'), { shiftKey: true });
      const selected = container.querySelectorAll('tr[data-selected] td:first-child');
      expect(Array.from(selected, (cell) => cell.textContent)).toEqual(['Banana', 'Cherry']);
    });

    it('forgets the focus and anchor when a removed key returns', () => {
      const rows = sortData.map((row, id) => ({ ...row, id }));
      const table = (data: typeof rows) => (
        <MantineProvider env="test">
          <ListViewTable columns={sortColumns} data={data} rowKey="id" selectionMode="multiple" />
        </MantineProvider>
      );
      const { container, rerender } = renderReact(table(rows));
      const originalTable = container.querySelector('table');

      fireEvent.click(screen.getByText('Banana'));
      rerender(table([rows[1], { ...rows[0] }, rows[2]]));
      expect(container.querySelector('tr[data-focused] td')?.textContent).toBe('Banana');

      rerender(table(rows.slice(1)));
      expect(container.querySelector('tr[data-focused]')).toBeNull();
      rerender(table(rows));
      expect(container.querySelector('table')).toBe(originalTable);
      expect(container.querySelector('tr[data-focused]')).toBeNull();

      fireEvent.click(screen.getByText('Apple'), { shiftKey: true });
      const selected = container.querySelectorAll('tr[data-selected] td:first-child');
      expect(Array.from(selected, (cell) => cell.textContent)).toEqual(['Apple']);
    });

    it('sorts the rows and shows the arrow from the first render with defaultSortStatus', () => {
      const { container } = render(
        <ListViewTable
          columns={sortColumns}
          data={sortData}
          rowKey="id"
          defaultSortStatus={{ columnKey: 'name', direction: 'asc' }}
        />
      );

      expect(rowNames(container)).toEqual(['Apple', 'Banana', 'Cherry']);
      expect(sortedHeaders(container)).toEqual([['name', 'ascending']]);
      expect(header(container, 'name').querySelector('.tabler-icon-chevron-up')).toBeTruthy();
      expect(header(container, 'size').querySelector('.tabler-icon-selector')).toBeTruthy();
    });

    it('starts descending with a descending defaultSortStatus', () => {
      const { container } = render(
        <ListViewTable
          columns={sortColumns}
          data={sortData}
          rowKey="id"
          defaultSortStatus={{ columnKey: 'name', direction: 'desc' }}
        />
      );

      expect(rowNames(container)).toEqual(['Cherry', 'Banana', 'Apple']);
      expect(sortedHeaders(container)).toEqual([['name', 'descending']]);
      expect(header(container, 'name').querySelector('.tabler-icon-chevron-down')).toBeTruthy();
    });

    it('server-renders the rows already sorted, with aria-sort, from defaultSortStatus', () => {
      const html = renderToString(
        <MantineProvider>
          <ListViewTable
            columns={sortColumns}
            data={sortData}
            rowKey="id"
            defaultSortStatus={{ columnKey: 'size', direction: 'asc' }}
          />
        </MantineProvider>
      );
      const host = document.createElement('div');
      host.innerHTML = html;

      expect(rowNames(host)).toEqual(['Cherry', 'Apple', 'Banana']);
      expect(sortedHeaders(host)).toEqual([['size', 'ascending']]);
      expect(header(host, 'size').querySelector('.tabler-icon-chevron-up')).toBeTruthy();
    });

    it('toggles and reorders on click after defaultSortStatus', () => {
      const { container } = render(
        <ListViewTable
          columns={sortColumns}
          data={sortData}
          rowKey="id"
          defaultSortStatus={{ columnKey: 'name', direction: 'asc' }}
        />
      );

      clickHeader('Name');
      expect(rowNames(container)).toEqual(['Cherry', 'Banana', 'Apple']);
      expect(sortedHeaders(container)).toEqual([['name', 'descending']]);

      clickHeader('Name');
      expect(rowNames(container)).toEqual(['Apple', 'Banana', 'Cherry']);
      expect(sortedHeaders(container)).toEqual([['name', 'ascending']]);

      clickHeader('Size');
      expect(rowNames(container)).toEqual(['Cherry', 'Apple', 'Banana']);
      expect(sortedHeaders(container)).toEqual([['size', 'ascending']]);
    });

    it('still calls onSort with defaultSortStatus, and keeps sorting internally', () => {
      const onSort = jest.fn();
      const { container } = render(
        <ListViewTable
          columns={sortColumns}
          data={sortData}
          rowKey="id"
          defaultSortStatus={{ columnKey: 'name', direction: 'asc' }}
          onSort={onSort}
        />
      );

      expect(onSort).not.toHaveBeenCalled();
      clickHeader('Name');
      expect(onSort).toHaveBeenCalledTimes(1);
      expect(onSort).toHaveBeenCalledWith({ columnKey: 'name', direction: 'desc' });
      expect(rowNames(container)).toEqual(['Cherry', 'Banana', 'Apple']);
      expect(sortedHeaders(container)).toEqual([['name', 'descending']]);
    });

    it('with onSort alone, sorts internally and reports each change', () => {
      const onSort = jest.fn();
      const { container } = render(
        <ListViewTable columns={sortColumns} data={sortData} rowKey="id" onSort={onSort} />
      );

      expect(rowNames(container)).toEqual(['Banana', 'Cherry', 'Apple']);
      expect(sortedHeaders(container)).toEqual([]);

      clickHeader('Size');
      expect(onSort).toHaveBeenLastCalledWith({ columnKey: 'size', direction: 'asc' });
      expect(rowNames(container)).toEqual(['Cherry', 'Apple', 'Banana']);
      expect(sortedHeaders(container)).toEqual([['size', 'ascending']]);
    });

    it('with sortStatus and onSort, renders the rows as passed and the arrow from the prop', () => {
      const onSort = jest.fn();
      const { container, rerender } = render(
        <ListViewTable
          columns={sortColumns}
          data={sortData}
          rowKey="id"
          sortStatus={{ columnKey: 'name', direction: 'desc' }}
          onSort={onSort}
        />
      );

      expect(rowNames(container)).toEqual(['Banana', 'Cherry', 'Apple']);
      expect(sortedHeaders(container)).toEqual([['name', 'descending']]);
      expect(header(container, 'name').querySelector('.tabler-icon-chevron-down')).toBeTruthy();

      // The click only reports: nothing changes until the parent updates the props.
      clickHeader('Name');
      expect(onSort).toHaveBeenCalledWith({ columnKey: 'name', direction: 'asc' });
      expect(rowNames(container)).toEqual(['Banana', 'Cherry', 'Apple']);
      expect(sortedHeaders(container)).toEqual([['name', 'descending']]);

      rerender(
        <ListViewTable
          columns={sortColumns}
          data={sortData}
          rowKey="id"
          sortStatus={{ columnKey: 'size', direction: 'asc' }}
          onSort={onSort}
        />
      );
      expect(rowNames(container)).toEqual(['Banana', 'Cherry', 'Apple']);
      expect(sortedHeaders(container)).toEqual([['size', 'ascending']]);
    });

    it('ignores sortStatus without onSort', () => {
      const { container } = render(
        <ListViewTable
          columns={sortColumns}
          data={sortData}
          rowKey="id"
          sortStatus={{ columnKey: 'name', direction: 'asc' }}
        />
      );

      expect(rowNames(container)).toEqual(['Banana', 'Cherry', 'Apple']);
      expect(sortedHeaders(container)).toEqual([]);
      expect(container.querySelector('.tabler-icon-chevron-up')).toBeNull();

      // Internal sorting, as if the prop were not there.
      clickHeader('Size');
      expect(rowNames(container)).toEqual(['Cherry', 'Apple', 'Banana']);
      expect(sortedHeaders(container)).toEqual([['size', 'ascending']]);
    });

    it('lets sortStatus with onSort win over defaultSortStatus', () => {
      const { container } = render(
        <ListViewTable
          columns={sortColumns}
          data={sortData}
          rowKey="id"
          defaultSortStatus={{ columnKey: 'name', direction: 'asc' }}
          sortStatus={{ columnKey: 'size', direction: 'desc' }}
          onSort={() => {}}
        />
      );

      expect(rowNames(container)).toEqual(['Banana', 'Cherry', 'Apple']);
      expect(sortedHeaders(container)).toEqual([['size', 'descending']]);
    });

    it('sets no aria-sort when nothing is sorted', () => {
      const { container } = render(
        <ListViewTable columns={sortColumns} data={sortData} rowKey="id" />
      );

      expect(container.querySelectorAll('th').length).toBe(3);
      expect(sortedHeaders(container)).toEqual([]);
    });

    it('sorts by a non-sortable column named in defaultSortStatus without crashing', () => {
      const { container } = render(
        <ListViewTable
          columns={sortColumns}
          data={sortData}
          rowKey="id"
          defaultSortStatus={{ columnKey: 'rank', direction: 'asc' }}
        />
      );

      expect(rowNames(container)).toEqual(['Cherry', 'Apple', 'Banana']);
      // The rows are sorted by it, so its header says so; it still shows no
      // arrow and its button stays disabled, as for any non-sortable column.
      expect(sortedHeaders(container)).toEqual([['rank', 'ascending']]);
      expect(header(container, 'rank').querySelector('svg')).toBeNull();
      expect(screen.getByRole('button', { name: 'Rank' })).toBeDisabled();
    });

    it('keeps the passed order when defaultSortStatus names a missing key', () => {
      const { container } = render(
        <ListViewTable
          columns={sortColumns}
          data={sortData}
          rowKey="id"
          defaultSortStatus={{ columnKey: 'missing', direction: 'desc' }}
        />
      );

      expect(rowNames(container)).toEqual(['Banana', 'Cherry', 'Apple']);
      expect(sortedHeaders(container)).toEqual([]);
    });

    it('puts empty values last in both directions, keeping their order', () => {
      const data = [
        { id: 1, label: 'first empty', name: null },
        { id: 2, label: 'B', name: 'B' },
        { id: 3, label: 'second empty', name: undefined },
        { id: 4, label: 'A', name: 'A' },
      ];
      const columns = [
        { key: 'label', title: 'Label' },
        { key: 'name', title: 'Name', sortable: true },
      ];
      const { container } = render(
        <ListViewTable
          columns={columns}
          data={data}
          rowKey="id"
          defaultSortStatus={{ columnKey: 'name', direction: 'asc' }}
        />
      );

      expect(rowNames(container)).toEqual(['A', 'B', 'first empty', 'second empty']);
      clickHeader('Name');
      expect(rowNames(container)).toEqual(['B', 'A', 'first empty', 'second empty']);
    });
  });

  describe('pinned columns', () => {
    const pinnedColumns = [
      { key: 'name', title: 'Name', sticky: 'left' as const },
      { key: 'value', title: 'Value' },
      { key: 'tags', title: 'Tags' },
      { key: 'actions', title: 'Actions', sticky: 'right' as const },
    ];

    const pinnedData = [
      { id: 1, name: 'A', value: 'v1', tags: 't1', actions: 'open' },
      { id: 2, name: 'B', value: 'v2', tags: 't2', actions: 'open' },
    ];

    it('attaches data-sticky-side="left" to columns with sticky="left"', () => {
      const { container } = render(
        <ListViewTable columns={pinnedColumns as any} data={pinnedData} rowKey="id" />
      );
      const leftHeader = container.querySelector('th[data-column-key="name"]');
      expect(leftHeader?.getAttribute('data-sticky-side')).toBe('left');
    });

    it('attaches data-sticky-side="right" to columns with sticky="right"', () => {
      const { container } = render(
        <ListViewTable columns={pinnedColumns as any} data={pinnedData} rowKey="id" />
      );
      const rightHeader = container.querySelector('th[data-column-key="actions"]');
      expect(rightHeader?.getAttribute('data-sticky-side')).toBe('right');
    });

    it('treats sticky=true as sticky="left" for backward compatibility', () => {
      const cols = [
        { key: 'name', title: 'Name', sticky: true },
        { key: 'value', title: 'Value' },
      ];
      const { container } = render(
        <ListViewTable columns={cols as any} data={pinnedData} rowKey="id" />
      );
      const header = container.querySelector('th[data-column-key="name"]');
      expect(header?.getAttribute('data-sticky-side')).toBe('left');
    });

    it('marks the last sticky-left and first sticky-right cells with data-sticky-shadow', () => {
      const { container } = render(
        <ListViewTable columns={pinnedColumns as any} data={pinnedData} rowKey="id" />
      );
      // The shadow is rendered as a `::after` pseudo-element on every cell
      // carrying `data-sticky-shadow`. With one header row + two body rows,
      // we expect three cells per side to be marked.
      const leftShadowCells = container.querySelectorAll('[data-sticky-shadow="left"]');
      const rightShadowCells = container.querySelectorAll('[data-sticky-shadow="right"]');
      expect(leftShadowCells.length).toBe(3);
      expect(rightShadowCells.length).toBe(3);
    });

    it('does not mark any cell with data-sticky-shadow when no column is sticky', () => {
      const { container } = render(
        <ListViewTable columns={testColumns as any} data={testData} rowKey="id" />
      );
      expect(container.querySelectorAll('[data-sticky-shadow="left"]').length).toBe(0);
      expect(container.querySelectorAll('[data-sticky-shadow="right"]').length).toBe(0);
    });
  });
});
