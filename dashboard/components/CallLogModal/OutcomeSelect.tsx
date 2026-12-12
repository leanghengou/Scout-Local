import { OUTCOMES } from './constants';
import type { CallOutcome } from '../../app/action/callLog';

type OutcomeSelectProps = {
  value: CallOutcome | null;
  onChange: (value: CallOutcome) => void;
  disabled: boolean;
};

// "How did it go?" radio cards.
export default function OutcomeSelect({ value, onChange, disabled }: OutcomeSelectProps) {
  return (
    <fieldset className="mt-4" disabled={disabled}>
      <legend className="mb-2 text-xs font-medium">How did it go?</legend>
      <div className="grid grid-cols-3 gap-2">
        {OUTCOMES.map((option) => {
          const checked = value === option.value;
          return (
            <label
              key={option.value}
              className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs transition-colors ${
                checked ? 'border-[#111] bg-neutral-50' : 'border-neutral-200 hover:bg-neutral-50'
              }`}
            >
              <input
                type="radio"
                name="call-outcome"
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="accent-[#111]"
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
