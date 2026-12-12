type CallLogFooterProps = {
  saving: boolean;
  saveDisabled: boolean;
  onCancel: () => void;
  onSave: () => void;
};

// Cancel, Save and Save & call next.
export default function CallLogFooter({ saving, saveDisabled, onCancel, onSave }: CallLogFooterProps) {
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
          onClick={onSave}
          disabled={saveDisabled}
          className="h-9 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-900 transition-colors hover:bg-neutral-50 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save'}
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
