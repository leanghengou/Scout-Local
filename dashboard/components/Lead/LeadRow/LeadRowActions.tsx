import Icon from '@/components/StoreCard/Icon';
import SaveButton from '../SaveButton';

const PHONE = 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z';

type LeadRowActionsProps = {
  leadId: string;
  noPhone: boolean;
};

// Call button (or a disabled "No phone" state) and the Save toggle.
// Clicks stop here so they don't also select the row.
export default function LeadRowActions({ leadId, noPhone }: LeadRowActionsProps) {
  return (
    <>
      {noPhone ? (
        <button
          type="button"
          disabled
          onClick={(e) => e.stopPropagation()}
          className="shrink-0 rounded-md bg-neutral-100 px-2.5 py-1.5 text-[11px] text-neutral-500"
        >
          No phone
        </button>
      ) : (
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          className="flex shrink-0 items-center gap-1 rounded-md bg-[#111] px-2.5 py-1.5 text-[11px] font-medium text-white transition-transform hover:bg-neutral-800 active:scale-95"
        >
          <Icon d={PHONE} className="h-3 w-3" />
          Call
        </button>
      )}
      <SaveButton leadId={leadId} />
    </>
  );
}
