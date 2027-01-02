import {
  Box,
  BoxProps,
  Center,
  createVarsResolver,
  factory,
  Factory,
  getRadius,
  getThemeColor,
  Group,
  Loader,
  MantineColor,
  MantineRadius,
  MantineSpacing,
  Menu,
  Stack,
  StylesApiProps,
  Table,
  TableProps,
  Text,
  UnstyledButton,
  useProps,
  useRandomClassName,
  useStyles,
  type StyleProp,
} from '@mantine/core';
import {
  IconChevronDown,
  IconChevronUp,
  IconGripVertical,
  IconSelector,
} from '@tabler/icons-react';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { useColumnReorder } from './hooks/use-column-reorder';
import { useColumnResize } from './hooks/use-column-resize';
import { useColumnVisibility } from './hooks/use-column-visibility';
import { useKeyboardNavigationWithFocus } from './hooks/use-keyboard-navigation';
import { useLongPress } from './hooks/use-long-press';
import { useRowIndex } from './hooks/use-row-index';
import { useRowSelection } from './hooks/use-row-selection';
import { useSorting } from './hooks/use-sorting';
import { useStickyHeaderShadow } from './hooks/use-sticky-header-shadow';
import { useStickyShadow } from './hooks/use-sticky-shadow';
import { ListViewTableMediaVariables } from './ListViewTableMediaVariables';
import { ResizeHandle } from './ResizeHandle';
import type {
  ListViewTableColumn,
  ListViewTableContextMenuInfo,
  ListViewTableCssVariables,
  ListViewTableResizeMode,
  ListViewTableSelectionMode,
  ListViewTableSortStatus,
  ListViewTableStylesNames,
} from './types';
import { getNestedValue, humanize } from './utils';
import classes from './ListViewTable.module.css';

export interface ListViewTableBaseProps<T = any> {
  /**
   * Array of column definitions.
   */
  columns: ListViewTableColumn<T>[];

  /**
   * Array of data records.
   */
  data: T[];

  /**
   * Key or function to generate unique row keys.
   */
  rowKey?: keyof T | ((record: T, index: number) => React.Key);

  /**
   * Height of the ListViewTable. Supports responsive values.
   */
  height?: StyleProp<React.CSSProperties['height']>;

  /**
   * Width of the ListViewTable. Supports responsive values.
   */
  width?: StyleProp<React.CSSProperties['width']>;

  /**
   * Value of `table-layout` style. When `enableColumnResizing` is active and no explicit value is provided, defaults to `fixed`.
   */
  layout?: React.CSSProperties['tableLayout'];

  /**
   * Whether to draw the table border. When set, the border is always
   * rendered on the outer (non-scrolling) `.root` container — never on
   * the inner `<table>` — so it stays fixed during horizontal/vertical
   * scroll even with sticky columns. Use `borderRadius` and
   * `borderWidth` to customize its shape, and `borderColor` to recolor
   * it.
   */
  withTableBorder?: boolean;

  /**
   * Border radius of the outer container when `withTableBorder` is set.
   * Mirrors Mantine's radius scale.
   *
   * @default 'sm'
   */
  borderRadius?: MantineRadius;

  /**
   * Width of the outer border when `withTableBorder` is set. Accepts any
   * CSS length (numbers are treated as `px`). When omitted, the default
   * thickness from the stylesheet is used.
   */
  borderWidth?: number | string;

  /**
   * When provided, ListViewTable renders its own scroll wrapper around the
   * `<Table>` instead of relying on `Mantine.Table.ScrollContainer`. The
   * outer container is non-scrolling, which lets the table border and
   * border-radius stay fixed while only the inner viewport scrolls — the
   * recommended setup for sticky columns combined with `withTableBorder`.
   *
   * Pass `minWidth` to force horizontal scroll when the table content is
   * wider than its container, and `maxHeight` to enable vertical scroll.
   *
   * @example
   * ```tsx
   * <ListViewTable
   *   columns={columns}
   *   data={data}
   *   withTableBorder
   *   borderRadius="md"
   *   scrollProps={{ minWidth: 1300 }}
   * />
   * ```
   */
  scrollProps?: {
    minWidth?: number | string;
    maxHeight?: number | string;
  };

  /**
   * Whether to show column borders.
   */
  withColumnBorders?: boolean;

  /**
   * Whether to show row borders.
   */
  withRowBorders?: boolean;

  /**
   * Whether to stripe rows.
   */
  striped?: boolean | 'odd' | 'even';

  /**
   * Background color of striped rows, key of `theme.colors` or any valid CSS color.
   */
  stripedColor?: MantineColor;

  /**
   * Whether to highlight rows on hover.
   */
  highlightOnHover?: boolean;

  /**
   * Background color of table rows when hovered, key of `theme.colors` or any valid CSS color.
   */
  highlightOnHoverColor?: MantineColor;

  /**
   * Determines whether `Table.Thead` should be sticky. Default: `false`.
   */
  stickyHeader?: boolean;

  /**
   * Offset from top at which `Table.Thead` should become sticky. Default: `0`.
   */
  stickyHeaderOffset?: number | string;

  /**
   * Determines whether `font-variant-numeric: tabular-nums` style should be set. Default: `false`.
   */
  tabularNums?: boolean;

  /**
   * Determines on which side `Table.Caption` is displayed. Default: `bottom`.
   */
  captionSide?: 'top' | 'bottom';

  /**
   * Color of table borders, key of `theme.colors` or any valid CSS color.
   */
  borderColor?: MantineColor;

  /**
   * Horizontal spacing between columns. Supports responsive values.
   */
  horizontalSpacing?: StyleProp<MantineSpacing>;

  /**
   * Vertical spacing between rows. Supports responsive values.
   */
  verticalSpacing?: StyleProp<MantineSpacing>;

  /**
   * Additional props passed directly to the Mantine Table component.
   */
  tableProps?: Partial<TableProps>;

  /**
   * Whether to enable column reordering via drag and drop. Default: `false`.
   */
  enableColumnReordering?: boolean;

  /**
   * Whether to enable column resizing. Default: `false`.
   */
  enableColumnResizing?: boolean;

  /**
   * Column resize behavior mode. Default: `'standard'`.
   * - `'standard'`: width is traded between the dragged column and its right neighbor (total width stays fixed).
   * - `'finder'`: only the dragged column changes width; the table grows freely (use with `Table.ScrollContainer` for horizontal scroll).
   */
  resizeMode?: ListViewTableResizeMode;

  /**
   * Callback fired when columns are reordered.
   */
  onColumnReorder?: (fromIndex: number, toIndex: number) => void;

  /**
   * Callback fired when a column is resized.
   */
  onColumnResize?: (columnKey: string, width: number) => void;

  /**
   * Current sort status for external sorting. It takes effect only together
   * with `onSort`: the rows are then rendered in the order of `data` (you sort
   * them), and the header arrow and `aria-sort` follow this value. Passed
   * without `onSort` it is ignored and the component sorts internally; to
   * start an internally sorted table already sorted, use `defaultSortStatus`.
   */
  sortStatus?: ListViewTableSortStatus;

  /**
   * Initial sort status of the internal sorting (uncontrolled mode): the rows
   * are sorted and the header shows its arrow from the first render, server
   * render included, and clicking a sortable header sorts as usual from there.
   * Read once, on mount. Ignored while `sortStatus` and `onSort` are both set.
   */
  defaultSortStatus?: ListViewTableSortStatus;

  /**
   * Callback fired when a sortable header is clicked, with the new sort
   * status. Together with `sortStatus` it enables external sorting; alone, the
   * component keeps sorting the rows itself and reports each change.
   */
  onSort?: (sortStatus: ListViewTableSortStatus) => void;

  /**
   * Callback fired when a row is clicked.
   */
  onRowClick?: (record: T, index: number, event: React.MouseEvent) => void;

  /**
   * Callback fired when a row is double-clicked.
   */
  onRowDoubleClick?: (record: T, index: number, event: React.MouseEvent) => void;

  /**
   * Optional custom row class name.
   */
  rowClassName?: string | ((record: T, index: number) => string | undefined);

  /**
   * Optional custom row style.
   */
  rowStyle?: React.CSSProperties | ((record: T, index: number) => React.CSSProperties | undefined);

  /**
   * Whether rows should not wrap content.
   */
  noWrap?: boolean;

  /**
   * Vertical alignment for cells.
   */
  verticalAlign?: 'top' | 'middle' | 'bottom';

  /**
   * Loading state.
   */
  loading?: boolean;

  /**
   * Custom props for the default loading state.
   */
  loadingProps?: Record<string, any>;

  /**
   * Custom loading component to render instead of the default loader. Accepts a React element or a component type.
   */
  loadingComponent?: React.ElementType | React.ReactNode;

  /**
   * Content to show when no data is available. Can be a string or a React component.
   */
  emptyText?: React.ReactNode;

  /**
   * Selection mode: 'single' or 'multiple'. When not set, row selection is disabled.
   */
  selectionMode?: ListViewTableSelectionMode;

  /**
   * Controlled selected row keys.
   */
  selectedRows?: React.Key[];

  /**
   * Default selected row keys (uncontrolled).
   */
  defaultSelectedRows?: React.Key[];

  /**
   * Callback fired when selection changes.
   */
  onSelectionChange?: (selectedKeys: React.Key[], records: T[]) => void;

  /**
   * Color for selected rows. Key of `theme.colors` or any valid CSS color.
   */
  selectedRowColor?: MantineColor;

  /**
   * Enable keyboard navigation. Default: `true` when `selectionMode` is defined.
   */
  enableKeyboardNavigation?: boolean;

  /**
   * Callback fired when a row is activated (Enter key).
   */
  onRowActivate?: (record: T, index: number) => void;

  /**
   * Render function for the context menu. Return null to prevent the context menu.
   */
  renderContextMenu?: (info: ListViewTableContextMenuInfo<T>) => React.ReactNode;

  /**
   * Callback fired on right-click (desktop) or long-press (touch) on a row.
   */
  onRowContextMenu?: (record: T, index: number, event?: React.MouseEvent) => void;

  /**
   * Controlled hidden column keys.
   */
  hiddenColumns?: string[];

  /**
   * Default hidden column keys (uncontrolled).
   */
  defaultHiddenColumns?: string[];

  /**
   * Callback fired when hidden columns change.
   */
  onHiddenColumnsChange?: (hiddenKeys: string[]) => void;

  /**
   * Enable column visibility toggle via right-click on header. Default: `false`.
   */
  enableColumnVisibilityToggle?: boolean;

  /**
   * Font size for header titles. Supports responsive values. Default: `'sm'`.
   */
  headerTitleFontSize?: StyleProp<string | number>;

  /**
   * Font weight for header titles. Supports responsive values. Default: `500`.
   */
  headerTitleFontWeight?: StyleProp<React.CSSProperties['fontWeight']>;

  /**
   * Font size for body cells. Supports responsive values. Default: `'sm'`.
   */
  cellFontSize?: StyleProp<string | number>;

  /**
   * Font weight for body cells. Supports responsive values. Default: `400`.
   */
  cellFontWeight?: StyleProp<React.CSSProperties['fontWeight']>;
}

export interface ListViewTableProps<T = any>
  extends BoxProps, ListViewTableBaseProps<T>, StylesApiProps<ListViewTableFactory> {}

export type ListViewTableFactory = Factory<{
  props: ListViewTableProps<any>;
  ref: HTMLDivElement;
  stylesNames: ListViewTableStylesNames;
  vars: ListViewTableCssVariables;
}>;

const defaultProps: Partial<ListViewTableProps> = {
  height: 'auto',
  width: '100%',
  emptyText: 'No data available',
  withTableBorder: false,
  borderRadius: 'sm',
  withRowBorders: true,
  withColumnBorders: true,
  highlightOnHover: false,
  enableColumnReordering: false,
  enableColumnResizing: false,
  verticalAlign: 'middle',
  horizontalSpacing: 'sm',
  verticalSpacing: 'xs',
  headerTitleFontSize: 'sm',
  headerTitleFontWeight: 500,
  cellFontSize: 'sm',
  cellFontWeight: 400,
};

// Most CSS variables are set to undefined here because they are managed by
// ListViewTableMediaVariables via InlineStyles + CSS media queries to support
// responsive breakpoint values. Only non-responsive variables are resolved here.
const varsResolver = createVarsResolver<ListViewTableFactory>(
  (theme, { selectedRowColor, borderColor }) => ({
    root: {
      '--list-view-height': undefined,
      '--list-view-width': undefined,
      '--list-view-horizontal-spacing': undefined,
      '--list-view-vertical-spacing': undefined,
      '--list-view-header-title-font-size': undefined,
      '--list-view-header-title-font-weight': undefined,
      '--list-view-cell-font-size': undefined,
      '--list-view-cell-font-weight': undefined,
      '--list-view-selected-row-color': selectedRowColor || undefined,
      // Resolved value of the `borderColor` prop. Used by the wrapper
      // border (since `withTableBorder` is always rendered on `.root`,
      // not on Mantine's native `<table>`). Falls back in the CSS to
      // the default border color when not provided.
      '--lvt-border-color': borderColor ? getThemeColor(borderColor, theme) : undefined,
      // Sticky-column shadow vars — `*-opacity` are written by
      // `useStickyShadow` on every horizontal scroll. `*-color` and
      // `*-width` use CSS fallbacks (declared via `var(name, fallback)` in
      // the stylesheet) so consumers can override them through `vars` or
      // external CSS without us hard-coding a value here.
      '--lvt-shadow-color': undefined,
      '--lvt-shadow-width': undefined,
      '--lvt-shadow-left-opacity': undefined,
      '--lvt-shadow-right-opacity': undefined,
      // Sticky-header shadow opacity is written by `useStickyHeaderShadow`
      // on vertical scroll. To customize the shadow shape/color, override
      // `.mantine-ListViewTable-header` via the Styles API.
      '--lvt-header-shadow-opacity': undefined,
    },
  })
);

export const ListViewTable = factory<ListViewTableFactory>((_props) => {
  const props = useProps('ListViewTable', defaultProps, _props);
  const {
    classNames,
    style,
    styles,
    unstyled,
    vars,
    className,
    columns,
    data,
    rowKey = 'id',
    height,
    width,
    layout,
    captionSide,
    borderColor,
    borderRadius,
    borderWidth,
    withTableBorder,
    scrollProps,
    withColumnBorders,
    withRowBorders,
    striped,
    stripedColor,
    highlightOnHover,
    highlightOnHoverColor,
    stickyHeader,
    stickyHeaderOffset,
    tabularNums,
    loading,
    emptyText,
    sortStatus,
    defaultSortStatus,
    onSort,
    onRowClick,
    onRowDoubleClick,
    onColumnReorder,
    onColumnResize,
    enableColumnReordering,
    enableColumnResizing,
    resizeMode,
    rowClassName,
    rowStyle,
    noWrap,
    verticalAlign,
    horizontalSpacing,
    verticalSpacing,
    loadingProps,
    loadingComponent,
    tableProps,
    // Row selection
    selectionMode,
    selectedRows,
    defaultSelectedRows,
    onSelectionChange,
    selectedRowColor,
    // Keyboard navigation
    enableKeyboardNavigation,
    onRowActivate,
    // Context menu
    renderContextMenu,
    onRowContextMenu,
    // Column visibility
    hiddenColumns,
    defaultHiddenColumns,
    onHiddenColumnsChange,
    enableColumnVisibilityToggle,
    // Font props
    headerTitleFontSize,
    headerTitleFontWeight,
    cellFontSize,
    cellFontWeight,
    ...others
  } = props;

  const responsiveClassName = useRandomClassName();

  const mediaVariables = (
    <ListViewTableMediaVariables
      selector={`.${responsiveClassName}`}
      height={height}
      width={width}
      horizontalSpacing={horizontalSpacing}
      verticalSpacing={verticalSpacing}
      headerTitleFontSize={headerTitleFontSize}
      headerTitleFontWeight={headerTitleFontWeight}
      cellFontSize={cellFontSize}
      cellFontWeight={cellFontWeight}
    />
  );

  const [focusedColumn, setFocusedColumn] = useState<number | null>(null);

  // Context menu state
  const [contextMenu, setContextMenu] = useState<
    | { x: number; y: number; type: 'row'; content: React.ReactNode }
    | { x: number; y: number; type: 'header-visibility' }
    | null
  >(null);

  const getStyles = useStyles<ListViewTableFactory>({
    name: 'ListViewTable',
    props,
    classes,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    varsResolver,
  });

  // Generate row key
  const getRowKey = useCallback(
    (record: any, index: number): React.Key => {
      if (typeof rowKey === 'function') {
        return rowKey(record, index);
      }
      return getNestedValue(record, rowKey as string) ?? index;
    },
    [rowKey]
  );

  // === Hooks ===

  const { sortedData, effectiveSortStatus, handleSort } = useSorting({
    data,
    sortStatus,
    defaultSortStatus,
    onSort,
  });

  const { effectiveColumns, draggedColumn, dragOverColumn, handleColumnDragStart } =
    useColumnReorder({
      columns,
      enableColumnReordering: enableColumnReordering!,
      onColumnReorder,
    });

  const { visibleColumns, hiddenColumnKeys, toggleColumn } = useColumnVisibility({
    columns: effectiveColumns,
    hiddenColumns,
    defaultHiddenColumns,
    onHiddenColumnsChange,
  });

  const {
    columnWidths,
    isResizeActive,
    getColumnStyle,
    getTableStyle,
    handleResizeStart,
    handleResizeDoubleClick,
    tableRef,
  } = useColumnResize({
    visibleColumns,
    resizeMode,
    onColumnResize,
  });

  // Pre-compute pinning side per visible column and find the columns that
  // own the gradient shadow (last sticky-left, first sticky-right).
  // `sticky === true` is normalized to `'left'` for backward compatibility.
  const stickyInfo = useMemo(() => {
    const sides: (null | 'left' | 'right')[] = visibleColumns.map((col) => {
      if (col.sticky === true || col.sticky === 'left') {
        return 'left';
      }
      if (col.sticky === 'right') {
        return 'right';
      }
      return null;
    });
    let lastLeftIdx = -1;
    let firstRightIdx = -1;
    sides.forEach((side, i) => {
      if (side === 'left') {
        lastLeftIdx = i;
      }
      if (side === 'right' && firstRightIdx === -1) {
        firstRightIdx = i;
      }
    });
    return { sides, lastLeftIdx, firstRightIdx };
  }, [visibleColumns]);

  const hasStickyColumns = stickyInfo.lastLeftIdx !== -1 || stickyInfo.firstRightIdx !== -1;

  // Drives `--lvt-shadow-left-opacity` / `--lvt-shadow-right-opacity` on the
  // table element so the CSS pseudo-elements on pinned columns can fade in
  // when there is content scrolled beyond either edge.
  useStickyShadow({ tableRef, enabled: hasStickyColumns });

  // Drives `--lvt-header-shadow-opacity` so the CSS layer can fade a
  // soft drop-shadow under the thead when it becomes stuck.
  useStickyHeaderShadow({
    tableRef,
    enabled: !!stickyHeader,
    offset: stickyHeaderOffset,
  });

  const {
    handleRowClick: handleSelectionClick,
    isSelected,
    selectAll,
  } = useRowSelection({
    data: sortedData,
    getRowKey,
    selectionMode,
    selectedRows,
    defaultSelectedRows,
    onSelectionChange,
  });

  const kbEnabled = enableKeyboardNavigation ?? selectionMode !== undefined;

  const focus = useRowIndex(sortedData, getRowKey);
  const { focusedRowIndex, setFocusedRowIndex, handleKeyDown } = useKeyboardNavigationWithFocus({
    focus,
    enabled: kbEnabled,
    rowCount: sortedData.length,
    onActivateRow: onRowActivate ? (index) => onRowActivate(sortedData[index], index) : undefined,
    onSelectRow: selectionMode
      ? (index, _event) => {
          // Space toggles selection like Cmd+click
          const syntheticEvent = {
            metaKey: true,
            ctrlKey: false,
            shiftKey: false,
          } as React.MouseEvent;
          handleSelectionClick(index, syntheticEvent);
        }
      : undefined,
    onSelectAll: selectionMode === 'multiple' ? selectAll : undefined,
  });

  // Dynamic table-layout (resolves Issue #4)
  const tableLayout = useMemo(() => {
    if (layout) {
      return layout;
    }
    if (isResizeActive) {
      return 'fixed' as const;
    }
    return undefined;
  }, [layout, isResizeActive]);

  // Handle row context menu
  const handleRowContextMenu = useCallback(
    (record: any, index: number, event: React.MouseEvent) => {
      onRowContextMenu?.(record, index, event);

      if (renderContextMenu) {
        event.preventDefault();

        // Select row if not already selected
        if (!isSelected(getRowKey(record, index))) {
          handleSelectionClick(index, event);
        }

        const content = renderContextMenu({ record, index, event });
        if (content) {
          setContextMenu({ x: event.clientX, y: event.clientY, type: 'row', content });
        }
      }
    },
    [onRowContextMenu, renderContextMenu, isSelected, getRowKey, handleSelectionClick]
  );

  // Handle header context menu for column visibility
  const handleHeaderContextMenu = useCallback(
    (event: React.MouseEvent) => {
      if (!enableColumnVisibilityToggle) {
        return;
      }
      event.preventDefault();
      setContextMenu({ x: event.clientX, y: event.clientY, type: 'header-visibility' });
    },
    [enableColumnVisibilityToggle]
  );

  // Long-press support for header context menu on touch devices
  const headerLongPress = useLongPress({
    onLongPress: (x, y) => {
      if (enableColumnVisibilityToggle) {
        setContextMenu({ x, y, type: 'header-visibility' });
      }
    },
  });

  // Long-press ref for row context menu on touch devices
  const longPressRowRef = useRef<{ record: any; index: number } | null>(null);

  const rowLongPress = useLongPress({
    onLongPress: (x, y) => {
      const rowData = longPressRowRef.current;
      if (!rowData || !renderContextMenu) {
        return;
      }
      const { record, index } = rowData;

      // Mirror right-click behavior: call onRowContextMenu callback
      onRowContextMenu?.(record, index);

      const content = renderContextMenu({ record, index });
      if (content) {
        setContextMenu({ x, y, type: 'row', content });
      }
    },
  });

  // Render header cell
  const renderHeaderCell = useCallback(
    (column: ListViewTableColumn, index: number) => {
      const isSorted = effectiveSortStatus?.columnKey === column.key;
      const sortDirection = isSorted ? effectiveSortStatus.direction : null;
      // Only the sorted column's header carries `aria-sort`, as in the ARIA
      // Authoring Practices sortable table example.
      const ariaSort = isSorted
        ? sortDirection === 'asc'
          ? 'ascending'
          : 'descending'
        : undefined;
      const title = column.title || humanize(column.key as string);
      const columnStyle = getColumnStyle(column, index);

      const stickySide = stickyInfo.sides[index];
      const shadowSide =
        index === stickyInfo.lastLeftIdx
          ? 'left'
          : index === stickyInfo.firstRightIdx
            ? 'right'
            : undefined;

      // Always pin both `left` and `right` explicitly so the renderer never
      // ends up with a stale value from a class rule. With both `left: 0` and
      // `right: 0` set simultaneously the browser stretches the sticky cell
      // and the underlying scroll content briefly leaks at the edges during
      // scroll, which is exactly the artifact we are guarding against here.
      const stickyPositionStyle =
        stickySide === 'left'
          ? {
              position: 'sticky' as const,
              left: 0,
              right: 'auto' as const,
              zIndex: 11,
              // Allow the shadow `::after` pseudo to extend outside the cell border.
              overflow: 'visible' as const,
            }
          : stickySide === 'right'
            ? {
                position: 'sticky' as const,
                left: 'auto' as const,
                right: 0,
                zIndex: 11,
                overflow: 'visible' as const,
              }
            : { position: 'relative' as const };

      return (
        <Table.Th
          key={column.key as React.Key}
          {...getStyles('headerCell', {
            className: stickySide ? getStyles('stickyHeaderColumn').className : undefined,
            style: {
              ...stickyPositionStyle,
              ...columnStyle,
              textAlign: column.textAlign,
              top: 0,
            },
          })}
          data-dragging={draggedColumn === index ? 'true' : undefined}
          data-drag-over={dragOverColumn === index ? 'true' : undefined}
          data-focused={focusedColumn === index ? 'true' : undefined}
          data-column-key={column.key as string}
          data-sticky-side={stickySide ?? undefined}
          data-sticky-shadow={shadowSide}
          aria-sort={ariaSort}
        >
          <Group
            gap={0}
            wrap="nowrap"
            justify={
              column.textAlign === 'center'
                ? 'center'
                : column.textAlign === 'right'
                  ? 'flex-end'
                  : 'flex-start'
            }
          >
            {enableColumnReordering && column.draggable !== false && (
              <Box
                {...getStyles('dragHandle')}
                onPointerDown={(e) => handleColumnDragStart(index, e)}
              >
                <IconGripVertical size={12} />
              </Box>
            )}

            <UnstyledButton
              {...getStyles('headerButton', {
                style: {
                  flex: 1,
                  overflow: column.ellipsis ? 'hidden' : undefined,
                  textOverflow: column.ellipsis ? 'ellipsis' : undefined,
                  whiteSpace: column.noWrap || noWrap ? 'nowrap' : undefined,
                },
              })}
              onClick={() => {
                // Suppress click after a long-press on touch (header context menu)
                if (headerLongPress.didLongPressRef.current) {
                  headerLongPress.didLongPressRef.current = false;
                  return;
                }
                column.sortable && handleSort(column.key as string);
              }}
              onFocus={() => setFocusedColumn(index)}
              onBlur={() => setFocusedColumn(null)}
              disabled={!column.sortable}
            >
              <Group gap="xs" wrap="nowrap">
                {column.renderHeader ? (
                  column.renderHeader()
                ) : (
                  <Text {...getStyles('headerTitle')}>{title}</Text>
                )}
                {column.sortable &&
                  (isSorted ? (
                    sortDirection === 'asc' ? (
                      <IconChevronUp
                        size={14}
                        {...getStyles('sortIcon', { style: { opacity: 1 } })}
                      />
                    ) : (
                      <IconChevronDown
                        size={14}
                        {...getStyles('sortIcon', { style: { opacity: 1 } })}
                      />
                    )
                  ) : (
                    <IconSelector
                      size={14}
                      {...getStyles('sortIcon', { style: { opacity: 0.5 } })}
                    />
                  ))}
              </Group>
            </UnstyledButton>
          </Group>

          {/* Resize handle as direct child of Th for correct absolute positioning */}
          {enableColumnResizing &&
            column.resizable !== false &&
            index < visibleColumns.length - 1 && (
              <ResizeHandle
                index={index}
                onResizeStart={handleResizeStart}
                onResizeDoubleClick={handleResizeDoubleClick}
                getStyles={() => getStyles('resizeHandle')}
              />
            )}
        </Table.Th>
      );
    },
    [
      effectiveSortStatus,
      enableColumnReordering,
      enableColumnResizing,
      draggedColumn,
      dragOverColumn,
      focusedColumn,
      visibleColumns,
      noWrap,
      handleSort,
      handleColumnDragStart,
      handleResizeStart,
      handleResizeDoubleClick,
      getColumnStyle,
      getStyles,
      headerLongPress.didLongPressRef,
      stickyInfo,
    ]
  );

  // Render cell
  const renderCell = useCallback(
    (record: any, column: ListViewTableColumn, rowIndex: number, colIdx: number) => {
      const value = getNestedValue(record, column.key as string);
      const cellContent = column.renderCell ? column.renderCell(record, rowIndex) : value;
      const columnStyle = getColumnStyle(column, colIdx);

      const cellClassName =
        typeof column.cellClassName === 'function'
          ? column.cellClassName(record, rowIndex)
          : column.cellClassName;

      const stickySide = stickyInfo.sides[colIdx];
      const shadowSide =
        colIdx === stickyInfo.lastLeftIdx
          ? 'left'
          : colIdx === stickyInfo.firstRightIdx
            ? 'right'
            : undefined;

      const stickyColumnClass = stickySide ? getStyles('stickyColumn').className : '';
      const finalCellClassName = [cellClassName, stickyColumnClass].filter(Boolean).join(' ');

      const cellStyle =
        typeof column.cellStyle === 'function'
          ? column.cellStyle(record, rowIndex)
          : column.cellStyle;

      // For sticky cells, the Td must keep `overflow: visible` so the shadow
      // pseudo-element can render outside the cell border. Ellipsis rules
      // therefore move to an inner wrapper. Non-sticky cells keep the
      // existing simpler structure (ellipsis directly on the Td).
      const ellipsisStyle = column.ellipsis
        ? {
            whiteSpace: 'nowrap' as const,
            textOverflow: 'ellipsis' as const,
            overflow: 'hidden' as const,
          }
        : column.noWrap || noWrap
          ? { whiteSpace: 'nowrap' as const }
          : undefined;

      const cellInner = stickySide ? <div style={ellipsisStyle}>{cellContent}</div> : cellContent;

      // See the matching comment in renderHeaderCell: pin both `left` and
      // `right` explicitly so a stale class rule cannot leave both at `0`.
      const stickyPositionStyle =
        stickySide === 'left'
          ? {
              position: 'sticky' as const,
              left: 0,
              right: 'auto' as const,
              zIndex: 10,
              overflow: 'visible' as const,
            }
          : stickySide === 'right'
            ? {
                position: 'sticky' as const,
                left: 'auto' as const,
                right: 0,
                zIndex: 10,
                overflow: 'visible' as const,
              }
            : {
                whiteSpace: column.noWrap || noWrap ? ('nowrap' as const) : undefined,
                textOverflow: column.ellipsis ? ('ellipsis' as const) : undefined,
                overflow: 'hidden' as const,
              };

      return (
        <Table.Td
          key={column.key as React.Key}
          {...getStyles('cell', {
            className: finalCellClassName || undefined,
            style: {
              ...columnStyle,
              textAlign: column.textAlign,
              ...stickyPositionStyle,
              verticalAlign,
              ...cellStyle,
            },
          })}
          data-column-key={column.key as string}
          data-sticky-side={stickySide ?? undefined}
          data-sticky-shadow={shadowSide}
        >
          {cellInner}
        </Table.Td>
      );
    },
    [noWrap, verticalAlign, getStyles, getColumnStyle, stickyInfo]
  );

  const isVertical = tableProps?.variant === 'vertical';

  // === Render: Loading ===
  if (loading) {
    return (
      <Box {...getStyles('root', { className: responsiveClassName })} {...others}>
        {mediaVariables}
        <Center h="100%" {...getStyles('loader')} role="status">
          {loadingComponent ? (
            React.isValidElement(loadingComponent) ? (
              loadingComponent
            ) : loadingComponent && typeof loadingComponent === 'function' ? (
              React.createElement(loadingComponent, loadingProps)
            ) : null
          ) : (
            <Loader {...loadingProps} />
          )}
        </Center>
      </Box>
    );
  }

  // === Render: Empty ===
  if (!data || data.length === 0) {
    return (
      <Box {...getStyles('root', { className: responsiveClassName })} {...others}>
        {mediaVariables}
        <Center h="100%" {...getStyles('emptyState')}>
          <Stack align="center" gap="md">
            {typeof emptyText === 'string' ? (
              <Text size="lg" c="dimmed">
                {emptyText}
              </Text>
            ) : (
              emptyText
            )}
          </Stack>
        </Center>
      </Box>
    );
  }

  // === Render: Vertical variant ===
  if (isVertical) {
    // Bug #6 guard: vertical needs at least 2 columns
    if (visibleColumns.length < 2) {
      return (
        <Box {...getStyles('root', { className: responsiveClassName })} {...others}>
          {mediaVariables}
          <Center h="100%" {...getStyles('emptyState')}>
            <Text size="lg" c="dimmed">
              Vertical variant requires at least 2 columns
            </Text>
          </Center>
        </Box>
      );
    }

    return (
      <Box {...getStyles('root', { className: responsiveClassName })} {...others}>
        {mediaVariables}
        <Table
          {...getStyles('table')}
          withTableBorder={withTableBorder}
          layout={layout || 'fixed'}
          variant="vertical"
          {...tableProps}
          ref={tableRef}
        >
          <Table.Tbody {...getStyles('body')}>
            {sortedData.map((row, rowIndex) => (
              <Table.Tr key={getRowKey(row, rowIndex)} {...getStyles('row')}>
                <Table.Th
                  {...getStyles('headerCell', { style: { width: visibleColumns[0]?.width } })}
                >
                  {visibleColumns[0].renderCell
                    ? visibleColumns[0].renderCell(row, rowIndex)
                    : getNestedValue(row, visibleColumns[0].key as string)}
                </Table.Th>
                <Table.Td {...getStyles('cell', { style: { width: visibleColumns[1]?.width } })}>
                  {visibleColumns[1].renderCell
                    ? visibleColumns[1].renderCell(row, rowIndex)
                    : getNestedValue(row, visibleColumns[1].key as string)}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Box>
    );
  }

  // === Render: Normal table ===
  // The outer `<Box>` always owns `withTableBorder` + `borderRadius`. When
  // `scrollProps` is set, the inner `<div>` becomes the scroll viewport
  // (native horizontal/vertical scrolling) so the border on the wrapper
  // stays fixed regardless of scroll position — the recommended setup for
  // sticky columns. When `scrollProps` is not set, the inner `<div>` uses
  // `display: contents` (invisible to layout), so the table behaves
  // exactly as if it were a direct child of the outer `<Box>`. Consumers
  // can still wrap the component in `Mantine.Table.ScrollContainer` or any
  // other scroller — but with `scrollProps` the border stays fixed.
  const scrollEnabled = !!scrollProps;
  return (
    <Box
      {...getStyles('root', {
        className: responsiveClassName,
        style: withTableBorder
          ? {
              borderRadius: getRadius(borderRadius ?? 'sm'),
              ...(borderWidth !== undefined
                ? {
                    borderWidth: typeof borderWidth === 'number' ? `${borderWidth}px` : borderWidth,
                  }
                : null),
            }
          : undefined,
      })}
      tabIndex={kbEnabled ? 0 : undefined}
      onKeyDown={kbEnabled ? handleKeyDown : undefined}
      data-dragging={draggedColumn !== null ? 'true' : undefined}
      data-resizing={isResizeActive ? 'true' : undefined}
      data-with-table-border={withTableBorder ? 'true' : undefined}
      data-with-scroll={scrollEnabled ? 'true' : undefined}
      {...others}
    >
      {mediaVariables}
      <div
        {...getStyles('scrollViewport')}
        style={
          /* When `scrollProps` is set, this `<div>` becomes the native
             scroll viewport (`overflow: auto` + `maxHeight`). When
             `withTableBorder` is set, it also carries the `clip-path`
             that clips the table content to the wrapper's rounded
             corners (using `clip-path` instead of `overflow: hidden`
             keeps `.root` from becoming a sticky containing block,
             which would break `stickyHeader`).

             When neither is active, fall back to `display: contents`
             so the wrapper is invisible to layout — the `<table>`
             then relates directly to `.root`, identical to the
             pre-`scrollProps` rendering. Without this fallback, the
             extra block-level `<div>` would subtly change column
             distribution for resize / Finder / Standard modes
             (because `<table>` width would resolve against the inner
             div instead of `.root`). */
          scrollEnabled || withTableBorder
            ? {
                ...(scrollEnabled ? { overflow: 'auto', maxHeight: scrollProps?.maxHeight } : null),
                ...(withTableBorder
                  ? { clipPath: `inset(0 round ${getRadius(borderRadius ?? 'sm')})` }
                  : null),
              }
            : { display: 'contents' }
        }
      >
        <Table
          {...getStyles('table', {
            style: {
              ...getTableStyle(),
              // Only override `min-width` when `scrollProps.minWidth` is
              // actually set, otherwise an `undefined` value would clobber
              // the `min-width` that `getTableStyle()` already set for
              // Finder/Standard resize and let the CSS-class
              // `min-width: 100%` take over (which forces the table back
              // to the parent width and redistributes columns evenly).
              ...(scrollProps?.minWidth !== undefined ? { minWidth: scrollProps.minWidth } : null),
            },
          })}
          /* Border lives on the outer `<Box>` wrapper (see CSS rule on
             `.root[data-with-table-border='true']`) so it stays fixed
             regardless of horizontal scroll position and respects
             `borderRadius`. Mantine's native border on the `<table>` is
             always disabled here. */
          withTableBorder={false}
          withColumnBorders={withColumnBorders}
          withRowBorders={withRowBorders}
          striped={striped}
          stripedColor={stripedColor}
          highlightOnHover={highlightOnHover && !selectionMode}
          highlightOnHoverColor={highlightOnHoverColor}
          /* horizontalSpacing and verticalSpacing are intentionally NOT passed here.
           Cell padding is controlled via --list-view-horizontal-spacing / --list-view-vertical-spacing
           CSS variables set by ListViewTableMediaVariables, which supports responsive breakpoints. */
          borderColor={borderColor}
          captionSide={captionSide}
          stickyHeader={stickyHeader}
          stickyHeaderOffset={stickyHeaderOffset}
          tabularNums={tabularNums}
          layout={tableLayout}
          {...tableProps}
          ref={tableRef}
        >
          {/* Resize-active sticky tables get an explicit `<colgroup>`
              because Chromium ignores inline `<th>` widths on
              `position: sticky` cells under `table-layout: fixed` —
              `<col>` widths are honored regardless. The colgroup is
              gated on `hasStickyColumns` so non-sticky resize keeps
              the original `<th>`-only path (preserving the exact
              Finder/Standard column distribution). */}
          {isResizeActive && hasStickyColumns && (
            <colgroup>
              {visibleColumns.map((column) => {
                const w = columnWidths[column.key as string];
                return (
                  <col key={column.key as React.Key} style={w ? { width: `${w}px` } : undefined} />
                );
              })}
            </colgroup>
          )}
          <Table.Thead
            {...getStyles('header')}
            onContextMenu={enableColumnVisibilityToggle ? handleHeaderContextMenu : undefined}
            {...(enableColumnVisibilityToggle
              ? {
                  onPointerDown: headerLongPress.onPointerDown,
                  onPointerMove: headerLongPress.onPointerMove,
                  onPointerUp: headerLongPress.onPointerUp,
                  onPointerCancel: headerLongPress.onPointerCancel,
                }
              : {})}
          >
            <Table.Tr>
              {visibleColumns.map((column, index) => renderHeaderCell(column, index))}
            </Table.Tr>
          </Table.Thead>

          <Table.Tbody {...getStyles('body')}>
            {sortedData.map((record, rowIndex) => {
              const key = getRowKey(record, rowIndex);
              const rowClassNameValue =
                typeof rowClassName === 'function' ? rowClassName(record, rowIndex) : rowClassName;

              let rowStyleValue: React.CSSProperties = {};
              if (typeof rowStyle === 'function') {
                rowStyleValue = rowStyle(record, rowIndex) || {};
              } else if (rowStyle) {
                rowStyleValue = rowStyle;
              }

              const selected = isSelected(key);
              const focused = focusedRowIndex === rowIndex;

              const combinedStyle: React.CSSProperties = {
                cursor: onRowClick || onRowDoubleClick || selectionMode ? 'pointer' : 'default',
                ...rowStyleValue,
              };

              const rowClasses = [
                rowClassNameValue,
                selected ? getStyles('selectedRow').className : undefined,
                focused ? getStyles('focusedRow').className : undefined,
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <Table.Tr
                  key={key}
                  {...getStyles('row', { style: combinedStyle })}
                  className={rowClasses || undefined}
                  onClick={(event) => {
                    // Suppress click after a long-press on touch
                    if (rowLongPress.didLongPressRef.current) {
                      rowLongPress.didLongPressRef.current = false;
                      return;
                    }
                    if (selectionMode) {
                      handleSelectionClick(rowIndex, event);
                      setFocusedRowIndex(rowIndex);
                    }
                    onRowClick?.(record, rowIndex, event);
                  }}
                  onDoubleClick={(event) => onRowDoubleClick?.(record, rowIndex, event)}
                  onContextMenu={
                    renderContextMenu || onRowContextMenu
                      ? (event) => handleRowContextMenu(record, rowIndex, event)
                      : undefined
                  }
                  {...(renderContextMenu
                    ? {
                        onPointerDown: (e: React.PointerEvent) => {
                          longPressRowRef.current = { record, index: rowIndex };
                          rowLongPress.onPointerDown(e);
                        },
                        onPointerMove: rowLongPress.onPointerMove,
                        onPointerUp: rowLongPress.onPointerUp,
                        onPointerCancel: rowLongPress.onPointerCancel,
                      }
                    : {})}
                  data-selected={selected ? 'true' : undefined}
                  data-focused={focused ? 'true' : undefined}
                >
                  {visibleColumns.map((column, colIdx) =>
                    renderCell(record, column, rowIndex, colIdx)
                  )}
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </div>

      {/* Context Menu */}
      <Menu
        opened={contextMenu !== null}
        onChange={(opened) => {
          if (!opened) {
            setContextMenu(null);
          }
        }}
        closeOnItemClick={contextMenu?.type !== 'header-visibility'}
        position="bottom-start"
        withinPortal
      >
        <Menu.Target>
          <span
            style={{
              position: 'fixed',
              left: contextMenu?.x ?? 0,
              top: contextMenu?.y ?? 0,
              pointerEvents: 'none',
            }}
          />
        </Menu.Target>
        <Menu.Dropdown>
          {contextMenu?.type === 'row' && contextMenu.content}
          {contextMenu?.type === 'header-visibility' &&
            effectiveColumns
              .filter((col) => !col.hidden)
              .map((col) => {
                const key = col.key as string;
                const title = col.title || humanize(key);
                const isVisible = !hiddenColumnKeys.has(key);
                const isLastVisible = isVisible && visibleColumns.length === 1;
                return (
                  <Menu.Item
                    key={key}
                    disabled={isLastVisible}
                    leftSection={
                      <Box
                        component="span"
                        style={{
                          width: 14,
                          height: 14,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {!hiddenColumnKeys.has(key) && <Text size="xs">✓</Text>}
                      </Box>
                    }
                    onClick={() => toggleColumn(key)}
                  >
                    <Text size="sm">{typeof title === 'string' ? title : key}</Text>
                  </Menu.Item>
                );
              })}
        </Menu.Dropdown>
      </Menu>
    </Box>
  );
});

ListViewTable.classes = classes;
ListViewTable.displayName = 'ListViewTable';
