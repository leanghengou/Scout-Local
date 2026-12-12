import { FOLLOW_UP_OPTIONS, type FollowUpChoice } from './constants';

type FollowUpPickerProps = {
  choice: FollowUpChoice;
  onChoiceChange: (choice: FollowUpChoice) => void;
  pickedDate: string;
  onDateChange: (date: string) => void;
  disabled: boolean;
};

// Follow-up chips. "Pick a date" shows a date input.
export default function FollowUpPicker({
  choice,
  onChoiceChange,
  pickedDate,
  onDateChange,
  disabled,
}: FollowUpPickerProps) {
  return (
    <fieldset className="mt-4" disabled={disabled}>
      <legend className="mb-2 text-xs font-medium">Follow-up</legend>
      <div className="flex flex-wrap items-center gap-2">
        {FOLLOW_UP_OPTIONS.map((option) => {
          const active = choice === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChoiceChange(option.value)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'border-[#111] bg-[#111] text-white'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              {option.label}
            </button>
          );
        })}
        {choice === 'pick' && (
          <input
            type="date"
            value={pickedDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="h-8 rounded-lg border border-neutral-200 px-2 text-xs"
          />
        )}
      </div>
    </fieldset>
  );
}
