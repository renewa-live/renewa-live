import { INITIATIVE_STATUSES } from '../lib/types';
import type { SectionProps } from './Admin';
import People from './People';

export default function Initiatives({ data, run }: SectionProps) {
  return (
    <People
      title="Initiatives" table="initiatives" noun="initiative" rows={data.initiatives} statuses={INITIATIVE_STATUSES} run={run}
      summary={(i) => `${i.category}, ${i.city}`}
      details={(i) => [['Kind of place', i.category], ['City', i.city]]}
      emptyText="No initiatives yet. They will appear here when a school, office or building registers."
    />
  );
}
