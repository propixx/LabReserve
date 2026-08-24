import { CalendarX2, Clock3, MapPin, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EmptyState } from "../components/EmptyState.jsx";
import { EquipmentThumb } from "../components/EquipmentThumb.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { api } from "../services/api.js";
import { formatDate, formatTime } from "../utils/date.js";

export function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState("upcoming");
  const [notice, setNotice] = useState("");
  const load = useCallback(() => api.get("/bookings/mine").then((payload) => setBookings(payload.data.bookings)), []);
  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const now = new Date();
    return bookings.filter((item) => tab === "upcoming" ? new Date(item.endTime) >= now && ["pending", "approved"].includes(item.status) : new Date(item.endTime) < now || ["cancelled", "rejected"].includes(item.status));
  }, [bookings, tab]);

  const cancel = async (booking) => { await api.patch(`/bookings/${booking._id}/cancel`, {}); setNotice("Booking cancelled."); load(); };

  return <div className="standard-page"><PageHeader title="My bookings" description="Track reservation requests and upcoming laboratory work." />
    {notice ? <div className="success-banner">{notice}<button onClick={() => setNotice("")}>Dismiss</button></div> : null}
    <div className="tabs"><button className={tab === "upcoming" ? "active" : ""} onClick={() => setTab("upcoming")}>Upcoming</button><button className={tab === "history" ? "active" : ""} onClick={() => setTab("history")}>History</button></div>
    <div className="booking-list">{filtered.map((booking) => <article className="booking-row" key={booking._id}><EquipmentThumb src={booking.equipment.imageUrl} alt={booking.equipment.name} /><div className="booking-primary"><strong>{booking.equipment.name}</strong><span><MapPin size={15} />{booking.equipment.laboratory} · {booking.equipment.room}</span><p>{booking.purpose}</p></div><div className="booking-time"><strong>{formatDate(booking.startTime)}</strong><span><Clock3 size={15} />{formatTime(booking.startTime)}–{formatTime(booking.endTime)}</span></div><StatusBadge status={booking.status} />{["pending", "approved"].includes(booking.status) && new Date(booking.startTime) > new Date() ? <button className="icon-button bordered danger-text" onClick={() => cancel(booking)} aria-label="Cancel booking"><Trash2 size={17} /></button> : <span />}</article>)}</div>
    {filtered.length === 0 ? <EmptyState title={tab === "upcoming" ? "No upcoming bookings" : "No booking history"} description={tab === "upcoming" ? "Book an operational instrument from the equipment catalogue." : "Completed and cancelled bookings will appear here."} icon={CalendarX2} /> : null}
  </div>;
}
