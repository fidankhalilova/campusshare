const DAY = 86400000;

const toMs = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

export function addDays(iso, n) {
  return new Date(toMs(iso) + n * DAY).toISOString().slice(0, 10);
}

export function todayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function formatDayLabel(iso) {
  return new Date(toMs(iso)).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function inclusiveDays(startDate, endDate) {
    if (!startDate || !endDate) return 0;
    const days = (toMs(endDate) - toMs(startDate)) / DAY + 1;
    return Number.isFinite(days) && days >= 1 ? days : 0;
}

export function validatePeriod(startDate, endDate, today = todayISO()) {
    if (!startDate || !endDate) return "Choose a start and an end date.";
    if (endDate < startDate) return "The end date must be on or after the start date.";
    if (startDate < today) return "The rental cannot start in the past.";
    return null;
}