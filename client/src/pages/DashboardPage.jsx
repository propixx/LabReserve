import { AlertTriangle, ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Clock3, Search, Trash2, Wrench } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookingModal } from "../components/BookingModal.jsx";
import { EmptyState } from "../components/EmptyState.jsx";
import { EquipmentThumb } from "../components/EquipmentThumb.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { api } from "../services/api.js";
import { formatDate, formatTime } from "../utils/date.js";

export function DashboardPage() {
  const [equipment, setEquipment] = useState([]);
  const [summary, setSummary] = useState({ upcomingBookings: [], openTickets: [] });
  const [filterOptions, setFilterOptions] = useState({ categories: [], laboratories: [] });
  const [filters, setFilters] = useState({ search: "", category: "", laboratory: "", status: "" });
  const [appliedFilters, setAppliedFilters] = useState(filters);
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams(Object.entries(appliedFilters).filter(([, value]) => value));
    try {
      const [equipmentPayload, summaryPayload, filterPayload] = await Promise.all([
        api.get(`/equipment?${params}`), api.get("/dashboard/summary"), api.get("/equipment/filters")
      ]);
      setEquipment(equipmentPayload.data.items);
      setSummary(summaryPayload.data);
      setFilterOptions(filterPayload.data);
    } finally { setLoading(false); }
  }, [appliedFilters]);

  useEffect(() => { load(); }, [load]);

  const upcoming = useMemo(() => summary.upcomingBookings?.[0], [summary.upcomingBookings]);
  const updateFilter = (event) => setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  const reset = () => { const cleared = { search: "", category: "", laboratory: "", status: "" }; setFilters(cleared); setAppliedFilters(cleared); };
  const booked = () => { setSelected(null); setNotice("Booking request submitted for administrator review."); load(); };
  const cancelUpcoming = async () => { await api.patch(`/bookings/${upcoming._id}/cancel`, {}); setNotice("Booking cancelled."); load(); };

  return (
    <div className="dashboard-page">
      <section className="dashboard-main">
        <header className="dashboard-heading"><h1>Find equipment and book with confidence</h1><p>Reserve a verified time slot across shared laboratories.</p></header>
        {notice ? <div className="success-banner" role="status">{notice}<button onClick={() => setNotice("")}>Dismiss</button></div> : null}

        <form className="filter-bar" onSubmit={(event) => { event.preventDefault(); setAppliedFilters(filters); }}>
          <label className="filter-search"><span>Search</span><div><Search size={17} /><input name="search" value={filters.search} onChange={updateFilter} placeholder="Equipment or keyword" /></div></label>
          <label><span>Laboratory</span><select name="laboratory" value={filters.laboratory} onChange={updateFilter}><option value="">All laboratories</option>{filterOptions.laboratories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label><span>Category</span><select name="category" value={filters.category} onChange={updateFilter}><option value="">All categories</option>{filterOptions.categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label><span>Availability</span><select name="status" value={filters.status} onChange={updateFilter}><option value="">All</option><option value="operational">Operational</option><option value="maintenance">Maintenance</option></select></label>
          <div className="filter-actions"><button type="button" className="button secondary" onClick={reset}>Reset</button><button className="button primary">Apply</button></div>
        </form>

        <section className="equipment-table-panel" aria-busy={loading}>
          <div className="equipment-table desktop-table">
            <div className="equipment-row table-head"><span>Equipment</span><span>Laboratory</span><span>Next available</span><span>Status</span><span>Action</span></div>
            {equipment.map((item) => (
              <div className="equipment-row" key={item._id}>
                <div className="equipment-identity"><EquipmentThumb src={item.imageUrl} alt={item.name} /><span><strong>{item.name}</strong><small>{item.category}</small></span></div>
                <span className="secondary-cell"><strong>{item.laboratory}</strong><small>{item.room}</small></span>
                <span className="date-cell">{formatDate(item.nextAvailable, { year: undefined })}<small>{formatTime(item.nextAvailable)}</small></span>
                <StatusBadge status={item.status} />
                <button className="button primary compact" disabled={item.status !== "operational"} onClick={() => setSelected(item)}>Book</button>
              </div>
            ))}
          </div>
          <div className="mobile-equipment-list">
            {equipment.map((item) => <article className="mobile-equipment" key={item._id}><EquipmentThumb src={item.imageUrl} alt={item.name} /><div><strong>{item.name}</strong><span>{item.laboratory} · {item.room}</span><small>{formatDate(item.nextAvailable, { year: undefined })}, {formatTime(item.nextAvailable)}</small></div><button className="button primary compact" disabled={item.status !== "operational"} onClick={() => setSelected(item)}>Book</button></article>)}
          </div>
          {!loading && equipment.length === 0 ? <EmptyState title="No equipment found" description="Try clearing one of the filters." /> : null}
          {loading ? <div className="table-loading"><span className="spinner" />Loading equipment…</div> : null}
          <footer className="table-footer"><span>Showing {equipment.length} result{equipment.length === 1 ? "" : "s"}</span><div><button className="icon-button" disabled><ChevronLeft size={17} /></button><button className="page-number active">1</button><button className="icon-button" disabled><ChevronRight size={17} /></button></div></footer>
        </section>
      </section>

      <aside className="dashboard-rail">
        <section className="rail-panel upcoming-panel"><h2>Upcoming booking</h2>{upcoming ? <div className="rail-content">
          <div className="booking-date"><span><CalendarDays size={17} />{formatDate(upcoming.startTime)}</span><span><Clock3 size={17} />{formatTime(upcoming.startTime)}–{formatTime(upcoming.endTime)}</span></div>
          <dl><div><dt>Equipment</dt><dd>{upcoming.equipment.name}</dd></div><div><dt>Laboratory</dt><dd>{upcoming.equipment.laboratory} ({upcoming.equipment.room})</dd></div><div><dt>Purpose</dt><dd>{upcoming.purpose}</dd></div></dl>
          <StatusBadge status={upcoming.status} />
          <button className="button danger outline full" onClick={cancelUpcoming}><Trash2 size={16} />Cancel booking</button>
        </div> : <EmptyState title="No upcoming booking" description="Your next reservation will appear here." />}</section>

        <section className="rail-panel maintenance-panel"><header><h2><Wrench size={18} />Maintenance status</h2><Link to="/maintenance">View all</Link></header><div className="maintenance-list">{summary.openTickets?.slice(0, 3).map((ticket) => <article key={ticket._id}><span className={`maintenance-icon priority-${ticket.priority}`}><AlertTriangle size={17} /></span><div><strong>{ticket.equipment.name}</strong><small>{ticket.equipment.laboratory} ({ticket.equipment.room})</small></div><span>{ticket.status.replace("_", " ")}</span></article>)}</div><Link className="text-link" to="/maintenance">View all maintenance <ArrowRight size={15} /></Link></section>
      </aside>
      {selected ? <BookingModal equipment={selected} onClose={() => setSelected(null)} onBooked={booked} /> : null}
    </div>
  );
}
