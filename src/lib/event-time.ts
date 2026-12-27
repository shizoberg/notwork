// Event times are typed and shown in the event's own time zone, wherever the admin sits.

export const eventTimezones: Record<string, string> = {
  "Europe/Istanbul": "Türkiye saati",
  "Europe/Berlin": "Almanya saati",
};

/** ISO instant to the `YYYY-MM-DDTHH:mm` a datetime-local field shows, in the given time zone. */
export function toZonedInput(iso: string, timeZone: string) {
  const date = new Date(iso);
  if (!iso || Number.isNaN(date.getTime())) return "";
  const text = date.toLocaleString("sv-SE", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  return text.replace(" ", "T");
}

/** The opposite: what was typed in a datetime-local field, read as a clock in that time zone. */
export function fromZonedInput(value: string, timeZone: string) {
  const wall = Date.parse(`${value}Z`);
  if (!value || Number.isNaN(wall)) return "";
  const offsetAt = (time: number) =>
    Date.parse(`${toZonedInput(new Date(time).toISOString(), timeZone)}Z`) - time;
  // The second look matters on the days the clocks change.
  const guess = wall - offsetAt(wall);
  return new Date(wall - offsetAt(guess)).toISOString();
}
