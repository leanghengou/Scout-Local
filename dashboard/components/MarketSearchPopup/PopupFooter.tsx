import { SearchIcon } from './Icons';

type PopupFooterProps = {
  text: string;
  isError: boolean;
  canSearch: boolean;
  searching: boolean;
  onCancel: () => void;
  onSearch: () => void;
};

// Status line on the left, Cancel and Search on the right.
export default function PopupFooter({ text, isError, canSearch, searching, onCancel, onSearch }: PopupFooterProps) {
  return (
    <div className="flex flex-col gap-3 border-t border-neutral-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
      <span className={`text-sm ${isError ? 'text-red-600' : 'text-neutral-500'}`}>{text}</span>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="h-9 rounded-lg px-4 text-sm font-medium text-neutral-600 hover:bg-neutral-100"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSearch}
          disabled={!canSearch}
          aria-busy={searching}
          className="flex h-9 items-center gap-2 rounded-lg bg-neutral-900 px-4 text-sm font-medium text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <SearchIcon />
          Search
        </button>
      </div>
    </div>
  );
}
