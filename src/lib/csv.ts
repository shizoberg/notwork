/** One CSV cell. People type these values, so text that a spreadsheet would run is kept as text. */
export const csvCell = (value: string) =>
  `"${(/^[=+@\-\t\r]/.test(value) ? "'" : "") + value.replace(/"/g, '""')}"`;
