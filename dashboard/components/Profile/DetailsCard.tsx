import { TIMEZONES, type ChangeField, type ProfileForm } from './constants';
import { Card, Field, inputClass } from './ui';

type DetailsCardProps = {
  form: ProfileForm;
  onChange: ChangeField;
};

// Name, the phone number calls are made from, and time zone.
export default function DetailsCard({ form, onChange }: DetailsCardProps) {
  return (
    <Card title="Details">
      <div className="space-y-3">
        <Field label="Name">
          <input className={inputClass} value={form.name} onChange={(e) => onChange('name', e.target.value)} />
        </Field>
        <Field label="Phone you call from">
          <input className={inputClass} value={form.phone} onChange={(e) => onChange('phone', e.target.value)} />
        </Field>
        <Field label="Time zone">
          <select
            className={inputClass}
            value={form.timezone}
            onChange={(e) => onChange('timezone', e.target.value)}
          >
            {TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </Card>
  );
}
