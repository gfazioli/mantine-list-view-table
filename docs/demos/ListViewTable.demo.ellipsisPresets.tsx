import { ListViewTable } from '@gfazioli/mantine-list-view-table';
import { Badge, Group, Table, Text, ThemeIcon } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { IconFile, IconFolder } from '@tabler/icons-react';
import { dataProjects, dataProjectsCode } from './data-projects';

// Import our text truncation utilities
const TEXT_TRUNCATION_PRESETS = {
  SINGLE_LINE_ELLIPSIS: { ellipsis: true, noWrap: true },
  MULTI_LINE_ELLIPSIS: { ellipsis: true, noWrap: false },
  SINGLE_LINE_CUTOFF: { ellipsis: false, noWrap: true },
  NO_TRUNCATION: {},
};

const data = dataProjects;

const columnsCode = `import { Badge, Text, Group, ThemeIcon } from '@mantine/core';
import { IconFile, IconFolder } from '@tabler/icons-react';
import type { ListViewTableColumn } from '@gfazioli/mantine-list-view-table';

// Text truncation presets for consistent behavior
const TEXT_TRUNCATION_PRESETS = {
  SINGLE_LINE_ELLIPSIS: { ellipsis: true, noWrap: true },
  MULTI_LINE_ELLIPSIS: { ellipsis: true, noWrap: false },
  SINGLE_LINE_CUTOFF: { ellipsis: false, noWrap: true },
  NO_TRUNCATION: {},
};

export const columns: ListViewTableColumn<any>[] = [
  {
    key: 'name',
    title: 'Project Name',
    sortable: true,
    width: 150,
    ...TEXT_TRUNCATION_PRESETS.SINGLE_LINE_ELLIPSIS, // Single line with ellipsis
    renderCell: (record: any) => (
      <Group gap="xs" wrap="nowrap">
        <ThemeIcon
          size="sm"
          variant="light"
          color={record.type === 'project' ? 'blue' : record.type === 'design' ? 'pink' : 'green'}
        >
          {record.type === 'documentation' ? <IconFile size={12} /> : <IconFolder size={12} />}
        </ThemeIcon>
        <Text fw={500} fz="inherit" title={record.name}>
          {record.name}
        </Text>
      </Group>
    ),
  },
  {
    key: 'description',
    title: 'Description',
    sortable: true,
    width: 180,
    ...TEXT_TRUNCATION_PRESETS.MULTI_LINE_ELLIPSIS, // Multi-line with ellipsis
    renderCell: (record: any) => (
      <Text size="sm" fz="inherit" c="dimmed" title={record.description}>
        {record.description}
      </Text>
    ),
  },
  {
    key: 'status',
    title: 'Status',
    sortable: true,
    width: 120,
    ...TEXT_TRUNCATION_PRESETS.SINGLE_LINE_CUTOFF, // Cut off without ellipsis
    renderCell: (record: any) => (
      <Badge
        variant="light"
        color={
          record.status === 'Completed' ? 'green' : record.status === 'Review' ? 'yellow' : 'blue'
        }
        size="sm"
        title={record.status}
      >
        {record.status}
      </Badge>
    ),
  },
  {
    key: 'priority',
    title: 'Priority',
    sortable: true,
    width: 100,
    ...TEXT_TRUNCATION_PRESETS.SINGLE_LINE_CUTOFF, // Cut off without ellipsis
    renderCell: (record: any) => (
      <Text
        fz="inherit"
        fw={500}
        c={
          record.priority === 'High Priority Item'
            ? 'red'
            : record.priority === 'Medium'
              ? 'orange'
              : 'gray'
        }
        title={record.priority}
      >
        {record.priority}
      </Text>
    ),
  },
];
`;

const columns = [
  {
    key: 'name',
    title: 'Project Name',
    sortable: true,
    width: 150,
    ...TEXT_TRUNCATION_PRESETS.SINGLE_LINE_ELLIPSIS, // Single line with ellipsis
    renderCell: (record: any) => (
      <Group gap="xs" wrap="nowrap">
        <ThemeIcon
          size="sm"
          variant="light"
          color={record.type === 'project' ? 'blue' : record.type === 'design' ? 'pink' : 'green'}
        >
          {record.type === 'documentation' ? <IconFile size={12} /> : <IconFolder size={12} />}
        </ThemeIcon>
        <Text fw={500} fz="inherit" title={record.name}>
          {record.name}
        </Text>
      </Group>
    ),
  },
  {
    key: 'description',
    title: 'Description',
    sortable: true,
    width: 180,
    ...TEXT_TRUNCATION_PRESETS.MULTI_LINE_ELLIPSIS, // Multi-line with ellipsis
    renderCell: (record: any) => (
      <Text size="sm" fz="inherit" c="dimmed" title={record.description}>
        {record.description}
      </Text>
    ),
  },
  {
    key: 'status',
    title: 'Status',
    sortable: true,
    width: 120,
    ...TEXT_TRUNCATION_PRESETS.SINGLE_LINE_CUTOFF, // Cut off without ellipsis
    renderCell: (record: any) => (
      <Badge
        variant="light"
        color={
          record.status === 'Completed' ? 'green' : record.status === 'Review' ? 'yellow' : 'blue'
        }
        size="sm"
        title={record.status}
      >
        {record.status}
      </Badge>
    ),
  },
  {
    key: 'priority',
    title: 'Priority',
    sortable: true,
    width: 100,
    ...TEXT_TRUNCATION_PRESETS.SINGLE_LINE_CUTOFF, // Cut off without ellipsis
    renderCell: (record: any) => (
      <Text
        fz="inherit"
        fw={500}
        c={
          record.priority === 'High Priority Item'
            ? 'red'
            : record.priority === 'Medium'
              ? 'orange'
              : 'gray'
        }
        title={record.priority}
      >
        {record.priority}
      </Text>
    ),
  },
];

function Demo() {
  return (
    <Table.ScrollContainer minWidth={500}>
      <ListViewTable
        columns={columns}
        data={data}
        rowKey="id"
        withTableBorder
        withColumnBorders
        highlightOnHover
        enableColumnResizing
      />
    </Table.ScrollContainer>
  );
}

const code = `
import { ListViewTable } from '@gfazioli/mantine-list-view-table';
import { Table } from '@mantine/core';
import { data } from './data';
import { columns } from './columns';

function Demo() {
  return (
    <Table.ScrollContainer minWidth={500}>
      <ListViewTable
        columns={columns}
        data={data}
        rowKey="id"
        withTableBorder
        withColumnBorders
        highlightOnHover
        enableColumnResizing
      />
    </Table.ScrollContainer>
  );
}
`;

export const ellipsisPresets: MantineDemo = {
  type: 'code',
  component: Demo,
  defaultExpanded: false,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'data.ts', code: dataProjectsCode, language: 'tsx' },
    { fileName: 'columns.tsx', code: columnsCode, language: 'tsx' },
  ],
};
