import { CITIES, INDUSTRIES, type ChangeField, type ProfileForm } from './constants';
import { Card, Field, inputClass } from './ui';

type WorkspaceCardProps = {
  form: ProfileForm;
  onChange: ChangeField;
};

type ToggleProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="text-xs text-neutral-700">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${checked ? 'bg-[#1F7A72]' : 'bg-neutral-300'}`}
      >
        <span
          className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform"
          style={{ transform: checked ? 'translateX(16px)' : 'translateX(0)' }}
        />
      </button>
    </div>
  );
}

// City and industry for the workspace, plus the two "Next up" list options.
export default function WorkspaceCard({ form, onChange }: WorkspaceCardProps) {
  return (
    <Card title="Workspace opens on">
      <div className="grid grid-cols-2 gap-3">
        <Field label="City">
          <select className={inputClass} value={form.city} onChange={(e) => onChange('city', e.target.value)}>
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Industry">
          <select className={inputClass} value={form.industry} onChange={(e) => onChange('industry', e.target.value)}>
            {INDUSTRIES.map((industry) => (
              <option key={industry} value={industry}>
                {industry}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-3 divide-y divide-neutral-200 border-t border-neutral-200">
        <Toggle
          label="Put overdue follow-ups above Next up"
          checked={form.overdueFirst}
          onChange={(v) => onChange('overdueFirst', v)}
        />
        <Toggle
          label="Hide leads with no phone from Next up"
          checked={form.hideNoPhone}
          onChange={(v) => onChange('hideNoPhone', v)}
        />
      </div>
    </Card>
  );
}
