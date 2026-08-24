import { Check, Clock3, MapPin, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EmptyState } from "../components/EmptyState.jsx";
import { EquipmentThumb } from "../components/EquipmentThumb.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { api } from "../services/api.js";
import { formatDate, formatTime } from "../utils/date.js";

export function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState("pending");
  const [notice, setNotice] = useState("");
  const load = useCallback(() => api.get("/bookings").then((payload) => setBookings(payload.data.bookings)), []);
  useEffect(() => { load(); }, [load]);
  const filtered = useMemo(() => bookings.filter((item) => tab === "all" || item.status === tab), [bookings, tab]);
  const review = async (booking, status) => { try { await api.patch(`/bookings/${booking._id}/review`, { status }); setNotice(`Booking ${status}.`); load(); } catch (error) { setNotice(error.message); } };

  return <div className="standard-page"><PageHeader title="Booking approvals" description="Review requests and protect shared instrument schedules." />
    {notice ? <div className="success-banner">{notice}<button onClick={() => setNotice("")}>Dismiss</button></div> : null}
    <div className="tabs"><button className={tab === "pending" ? "active" : ""} onClick={() => setTab("pending")}>Pending</button><button className={tab === "approved" ? "active" : ""} onClick={() => setTab("approved")}>Approved</button><button className={tab === "all" ? "active" : ""} onClick={() => setTab("all")}>All requests</button></div>
    <div className="booking-list approvals-list">{filtered.map((booking) => <article className="booking-row" key={booking._id}><EquipmentThumb src={booking.equipment.imageUrl} alt={booking.equipment.name} /><div className="booking-primary"><strong>{booking.equipment.name}</strong><span><MapPin size={15} />{booking.equipment.laboratory} · {booking.equipment.room}</span><p>{booking.purpose}</p><small>Requested by {booking.user.name} · {booking.user.department}</small></div><div className="booking-time"><strong>{formatDate(booking.startTime)}</strong><span><Clock3 size={15} />{formatTime(booking.startTime)}–{formatTime(booking.endTime)}</span></div><StatusBadge status={booking.status} />{booking.status === "pending" ? <div className="approval-actions"><button className="icon-button approve" onClick={() => review(booking, "approved")} aria-label="Approve"><Check size={18} /></button><button className="icon-button reject" onClick={() => review(booking, "rejected")} aria-label="Reject"><X size={18} /></button></div> : <span />}</article>)}</div>
    {filtered.length === 0 ? <EmptyState title="No matching requests" description="New booking requests will appear here." /> : null}
  </div>;
}
