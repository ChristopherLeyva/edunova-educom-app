import type { HeadingRow, LoadRow } from '../../types/index.ts';
import { Body, Heading, LoadStatus } from '../common/index.ts';
export function ListStatus({ row }: { row: HeadingRow | LoadRow }) {
  return row.kind === 'heading' ? <Heading>{row.title}</Heading> : <>
    <LoadStatus busy={row.busy} error={row.error} offline={row.offline} retry={() => void row.retry()} />
    {row.empty && <Body>{row.empty}</Body>}
  </>;
}
