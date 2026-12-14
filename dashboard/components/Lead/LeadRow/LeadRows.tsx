import type { Lead } from '@/components/LeadMap/types';
import LeadRow from './LeadRow';

type LeadRowsProps = {
  leads: Lead[];
  selectedId: string | null;
  onSelect: (googlePlaceId: string) => void;
};

// The list of lead rows. The surrounding panel (header, toggle, scroll area) lives in LeadTable.
export default function LeadRows({ leads, selectedId, onSelect }: LeadRowsProps) {
  if (leads.length === 0) {
    return <p className="py-4 text-center text-xs text-neutral-500">No leads yet.</p>;
  }

  return (
    <>
      {leads.map((lead) => (
        <LeadRow
          key={lead.google_place_id}
          lead={lead}
          selected={lead.google_place_id === selectedId}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}
