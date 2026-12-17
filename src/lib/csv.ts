/*
  Turns rows of data into a CSV file and downloads it in the browser.
  Excel and Google Sheets can open the result.
*/

/** Puts a value in quotes when needed: commas, quotes and line breaks would break the columns. */
function toCsvCell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** downloadCsv("audit-log.csv", ["Date", "Event"], [["2026-12-17", "Signed in"]]) */
export function downloadCsv(
  fileName: string,
  header: string[],
  rows: (string | number)[][],
): void {
  const lines = [header, ...rows].map((row) => row.map(toCsvCell).join(","));
  // "\uFEFF" (a byte order mark) tells Excel the file is UTF-8, so "é" shows correctly.
  const blob = new Blob(["\uFEFF" + lines.join("\n")], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
