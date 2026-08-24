export function StatusBadge({ status }) {
  const label = status.replaceAll("_", " ");
  return <span className={`status status-${status}`}><i />{label}</span>;
}
