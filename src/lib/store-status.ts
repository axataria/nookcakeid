export const STORE_CLOSURE = {
  isClosed: false,
  startDate: "2026-12-03",
  endDate: "2026-12-06",
  rangeLabel: "3–6 Des 2026",
  reopenDateLabel: "7 Desember 2026",
  reopenShortLabel: "7 Des 2026",
} as const;

export function getWibDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function isStoreClosed(date: Date = new Date()): boolean {
  if (!STORE_CLOSURE.isClosed) return false;
  const todayWib = getWibDateString(date);
  return (
    todayWib >= STORE_CLOSURE.startDate && todayWib <= STORE_CLOSURE.endDate
  );
}
