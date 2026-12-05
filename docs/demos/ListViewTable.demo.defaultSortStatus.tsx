import { ListViewTable, ListViewTableSortStatus } from '@gfazioli/mantine-list-view-table';
import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import React from 'react';
import { columnsFiles, columnsFilesCode } from './columns-files';
import { dataFilesExtended, dataFilesExtendedCode } from './data-files-extended';

const data = dataFilesExtended;
const columns = columnsFiles;

function Demo() {
  const [lastSort, setLastSort] = React.useState<ListViewTableSortStatus | null>(null);

  return (
    <Stack gap="xs">
      <ListViewTable
        columns={columns}
        data={data}
        rowKey="id"
        withTableBorder
        highlightOnHover
        defaultSortStatus={{ columnKey: 'modified', direction: 'desc' }}
        onSort={setLastSort}
      />
      <Text size="sm" c="dimmed">
        onSort:{' '}
        {lastSort ? `${lastSort.columnKey}, ${lastSort.direction}` : 'click a column header'}
      </Text>
    </Stack>
  );
}

const code = `
import React from 'react';
import { Stack, Text } from '@mantine/core';
import { ListViewTable, ListViewTableSortStatus } from '@gfazioli/mantine-list-view-table';
import { data } from './data';
import { columns } from './columns';

function Demo() {
  const [lastSort, setLastSort] = React.useState<ListViewTableSortStatus | null>(null);

  return (
    <Stack gap="xs">
      <ListViewTable
        columns={columns}
        data={data}
        rowKey="id"
        withTableBorder
        highlightOnHover
        defaultSortStatus={{ columnKey: 'modified', direction: 'desc' }}
        onSort={setLastSort}
      />
      <Text size="sm" c="dimmed">
        onSort:{' '}
        {lastSort ? \`\${lastSort.columnKey}, \${lastSort.direction}\` : 'click a column header'}
      </Text>
    </Stack>
  );
}
`;

export const defaultSortStatus: MantineDemo = {
  type: 'code',
  component: Demo,
  defaultExpanded: false,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'data.ts', code: dataFilesExtendedCode, language: 'tsx' },
    { fileName: 'columns.tsx', code: columnsFilesCode, language: 'tsx' },
  ],
};
