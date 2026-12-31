// Text that starts like a formula gets a ' in front, so a name such as =HYPERLINK(…) stays a name in Excel
const cell = (value) => {
  const text = String(value ?? "");
  const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

export const tableText = (rows) => rows.map((row) => row.map(cell).join(",")).join("\r\n");

// Saves rows as a file for Excel or Google Sheets
export const saveTable = (name, rows) => {
  const file = URL.createObjectURL(new Blob(["\ufeff", tableText(rows)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = file;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(file), 1000);
};
