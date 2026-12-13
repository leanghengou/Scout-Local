import { Card } from './ui';

type DataCardProps = {
  // Not connected yet: pass these in when the export and delete routes exist.
  onExport?: () => void;
  onDelete?: () => void;
};

// Export and delete actions for the user's data.
export default function DataCard({ onExport, onDelete }: DataCardProps) {
  return (
    <Card title="Your data">
      <div className="divide-y divide-neutral-200">
        <div className="flex items-center justify-between gap-3 py-3">
          <span className="text-xs text-neutral-700">Leads, notes and contact history</span>
          <button
            type="button"
            onClick={onExport}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-900 transition-colors hover:bg-neutral-50"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
            </svg>
            Export CSV
          </button>
        </div>
        <div className="flex items-center justify-between gap-3 py-3">
          <span className="text-xs text-neutral-700">Delete account and all leads</span>
          <button
            type="button"
            onClick={onDelete}
            className="h-8 rounded-lg border border-[#B42318]/40 bg-white px-3 text-xs font-medium text-[#B42318] transition-colors hover:bg-[#FDE7E5]"
          >
            Delete account
          </button>
        </div>
      </div>
    </Card>
  );
}
