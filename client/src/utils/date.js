export const formatDate = (value, options = {}) => new Intl.DateTimeFormat("en-IN", {
  day: "numeric", month: "short", year: "numeric", ...options
}).format(new Date(value));

export const formatTime = (value) => new Intl.DateTimeFormat("en-IN", {
  hour: "numeric", minute: "2-digit"
}).format(new Date(value));

export const formatDateTime = (value) => `${formatDate(value)} · ${formatTime(value)}`;

export function toLocalInputValue(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export function defaultBookingWindow() {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  start.setHours(10, 0, 0, 0);
  const end = new Date(start);
  end.setHours(12);
  return { startTime: toLocalInputValue(start), endTime: toLocalInputValue(end) };
}
