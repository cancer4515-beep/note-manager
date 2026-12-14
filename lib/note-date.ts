const noteDateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});

export function formatNoteDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : noteDateFormatter.format(date);
}
