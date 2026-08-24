import { AlertTriangle, Plus, Wrench } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { EmptyState } from "../components/EmptyState.jsx";
import { Modal } from "../components/Modal.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../services/api.js";
import { formatDate } from "../utils/date.js";

export function MaintenancePage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ equipmentId: "", title: "", description: "", priority: "medium" });
  const [notice, setNotice] = useState("");
  const load = useCallback(async () => { const [ticketPayload, equipmentPayload] = await Promise.all([api.get("/maintenance"), api.get("/equipment?limit=50")]); setTickets(ticketPayload.data.tickets); setEquipment(equipmentPayload.data.items); }, []);
  useEffect(() => { load(); }, [load]);
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => { event.preventDefault(); await api.post("/maintenance", form); setShowForm(false); setForm({ equipmentId: "", title: "", description: "", priority: "medium" }); setNotice("Maintenance issue reported."); load(); };
  const setStatus = async (ticket, status) => { await api.patch(`/maintenance/${ticket._id}`, { status }); setNotice("Maintenance status updated."); load(); };

  return <div className="standard-page"><PageHeader title="Maintenance" description={user.role === "admin" ? "Triage reported issues and return equipment to service." : "Report equipment issues and follow their resolution."} action={<button className="button primary" onClick={() => setShowForm(true)}><Plus size={17} />Report an issue</button>} />
    {notice ? <div className="success-banner">{notice}<button onClick={() => setNotice("")}>Dismiss</button></div> : null}
    <div className="ticket-list">{tickets.map((ticket) => <article className="ticket-row" key={ticket._id}><span className={`ticket-icon priority-${ticket.priority}`}>{ticket.priority === "high" ? <AlertTriangle size={21} /> : <Wrench size={21} />}</span><div className="ticket-main"><header><strong>{ticket.title}</strong><StatusBadge status={ticket.status} /></header><span>{ticket.equipment.name} · {ticket.equipment.laboratory}</span><p>{ticket.description}</p><small>Reported {formatDate(ticket.createdAt)}</small></div><div className="ticket-priority"><span>Priority</span><strong>{ticket.priority}</strong></div>{user.role === "admin" ? <select className="status-select" value={ticket.status} onChange={(event) => setStatus(ticket, event.target.value)}><option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select> : null}</article>)}</div>
    {tickets.length === 0 ? <EmptyState title="No maintenance tickets" description="Reported equipment issues will appear here." /> : null}
    {showForm ? <Modal title="Report an equipment issue" onClose={() => setShowForm(false)}><form className="entity-form" onSubmit={submit}><label>Equipment<select name="equipmentId" value={form.equipmentId} onChange={update} required><option value="">Select equipment</option>{equipment.map((item) => <option key={item._id} value={item._id}>{item.name} — {item.room}</option>)}</select></label><label>Issue title<input name="title" value={form.title} onChange={update} maxLength="120" required placeholder="Describe the issue briefly" /></label><label>Description<textarea name="description" value={form.description} onChange={update} rows="5" required placeholder="What happened, and when?" /></label><label>Priority<select name="priority" value={form.priority} onChange={update}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><footer className="modal-actions"><button type="button" className="button secondary" onClick={() => setShowForm(false)}>Cancel</button><button className="button primary">Submit report</button></footer></form></Modal> : null}
  </div>;
}
