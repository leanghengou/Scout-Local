type NoteFieldProps = {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
};

// Free-text note about the call.
export default function NoteField({ value, onChange, disabled }: NoteFieldProps) {
  return (
    <label className="mt-4 block">
      <span className="mb-2 block text-xs font-medium">Note</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        rows={2}
        placeholder="Who you spoke to, what they care about"
        className="w-full resize-none rounded-lg border border-neutral-200 bg-white p-3 text-xs placeholder:text-neutral-400"
      />
    </label>
  );
}
