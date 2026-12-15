import { VOLUNTEER_STATUSES } from '../lib/types';
import type { SectionProps } from './Admin';
import People from './People';

export default function Volunteers({ data, run }: SectionProps) {
  return (
    <People
      title="Volunteers" table="volunteers" noun="volunteer" rows={data.volunteers} statuses={VOLUNTEER_STATUSES} run={run}
      summary={(v) => `${v.appliedRole || 'General Volunteer'}, ${v.city}`}
      details={(v) => [['Role', v.appliedRole], ['City', v.city], ['Available', v.availability], ['Skills', v.skills]]}
      note="Approving someone adds one to the volunteer count on the public site."
      emptyText="No applications yet. They will appear here as people fill in the volunteer form."
    />
  );
}
