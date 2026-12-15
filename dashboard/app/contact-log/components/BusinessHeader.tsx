import type { ThreadBusiness } from '@/app/action/contactMessageDetail';
import type { Business } from '../constants';
import { CONTACT_LOG_TEXT } from '../constants';
import InitialsAvatar from './InitialsAvatar';
import { PhoneIcon } from './icons';

// Top bar of the right-hand panel: the selected business, its contact details, and its action buttons.
export default function BusinessHeader({ business, details }: { business: Business; details: ThreadBusiness }) {
  const items = [
    { text: details?.address, underline: false },
    { text: details?.phone, underline: true },
    { text: details?.email, underline: true },
  ].filter((item): item is { text: string; underline: boolean } => Boolean(item.text));

  return (
    <header className="flex items-center justify-between gap-4 border-b border-neutral-200 px-6 py-4">
      <div className="flex min-w-0 items-center gap-3">
        <InitialsAvatar initials={business.initials} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm font-semibold text-neutral-900">{business.name}</h2>
            <span className="shrink-0 rounded bg-[#FDE8E8] px-1.5 py-px text-[10px] font-medium text-[#B91C1C]">
              {business.score}
            </span>
          </div>
          <p className="truncate text-[11px] text-neutral-500">
            {items.map((item, i) => (
              <span key={i}>
                {i > 0 && ' · '}
                <span className={item.underline ? 'underline' : undefined}>{item.text}</span>
              </span>
            ))}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          aria-label={CONTACT_LOG_TEXT.callButtonLabel}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-50"
        >
          <PhoneIcon className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className="h-8 rounded-lg bg-[#111] px-3 text-xs font-medium text-white hover:bg-neutral-800"
        >
          {CONTACT_LOG_TEXT.logCall}
        </button>
      </div>
    </header>
  );
}
