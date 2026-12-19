import { CloseIcon } from './Icons';

// Title row of the popup, with the close button.
export default function PopupHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex items-center justify-between px-6 pt-5">
      <h2 id="market-search-title" className="text-lg font-semibold text-neutral-900">
        Add a market
      </h2>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
      >
        <CloseIcon />
      </button>
    </div>
  );
}
