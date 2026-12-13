type CallLogFooterProps = {
  saving: boolean;
  saveDisabled: boolean;
  // True once the lead is in the Saved list: the Save button shows "Saved" and is grayed out.
  savedLead: boolean;
  onCancel: () => void;
  // Saves the lead to the Saved list, without logging a call.
  onSaveLead: () => void;
  // Logs the call (needs an outcome).
  onSave: () => void;
};

// Cancel, Save (saves the lead) and Save & call next (logs the call).
export default function CallLogFooter({
  saving,
  saveDisabled,
  savedLead,
  onCancel,
  onSaveLead,
  onSave,
}: CallLogFooterProps) {
  const saveLabel = savedLead ? 'Saved' : saving ? 'Saving…' : 'Save';

  return (
    <div className="flex items-center justify-between gap-2 border-t border-neutral-200 p-3">
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="h-9 rounded-lg px-3 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-100 disabled:opacity-50"
      >
        Cancel
      </button>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onSaveLead}
          disabled={saving || savedLead}
          className="h-9 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-900 transition-colors hover:bg-neutral-50 disabled:cursor-default disabled:bg-neutral-100 disabled:text-neutral-400 disabled:hover:bg-neutral-100"
        >
          {saveLabel}
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saveDisabled}
          className="h-9 rounded-lg bg-[#111] px-3 text-xs font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-50"
        >
          Save &amp; call next
        </button>
      </div>
    </div>
  );
}
