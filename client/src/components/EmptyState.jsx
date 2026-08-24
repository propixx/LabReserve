import { Inbox } from "lucide-react";

export function EmptyState({ title, description }) {
  return <div className="empty-state"><Inbox size={30} /><strong>{title}</strong><p>{description}</p></div>;
}
