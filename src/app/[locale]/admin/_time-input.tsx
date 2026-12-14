/**
 * A native time control for the weekly schedule editor.
 *
 * `InputType` is deliberately text-family only (ISS-201), so this uses the
 * browser's own `<input type="time">` and borrows the shared control utilities,
 * exactly like the date field in the exceptions form. It MUST stay
 * `type="time"`: a free-text input accepted anything, and a value the action
 * could not parse used to drop that day's window while the action went on to
 * replace the whole schedule.
 */
export function TimeInput({
  name,
  defaultValue,
  ariaLabel,
}: {
  name: string;
  defaultValue: string;
  ariaLabel: string;
}) {
  return (
    <input
      type="time"
      name={name}
      defaultValue={defaultValue}
      aria-label={ariaLabel}
      className="h-control-sm w-28 rounded-control border-control border-border-default bg-surface-card px-control-padding text-sm text-fg-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-focus-offset"
    />
  );
}
