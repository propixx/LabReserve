import { Edit3, ImagePlus, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { BookingModal } from "../components/BookingModal.jsx";
import { EmptyState } from "../components/EmptyState.jsx";
import { EquipmentThumb } from "../components/EquipmentThumb.jsx";
import { Modal } from "../components/Modal.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../services/api.js";

const emptyForm = { name: "", category: "", laboratory: "", room: "", description: "", status: "operational", imageUrl: "" };

export function EquipmentPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams(search ? { search } : {});
    const payload = await api.get(`/equipment?${params}`);
    setItems(payload.data.items);
  }, [search]);
  useEffect(() => { load(); }, [load]);

  const openEdit = (item) => { setEditing(item); setForm({ ...emptyForm, ...item }); setShowCreate(true); };
  const closeForm = () => { setShowCreate(false); setEditing(null); setForm(emptyForm); setFile(null); setError(""); };
  const submit = async (event) => {
    event.preventDefault(); setError("");
    try {
      const data = new FormData();
      ["name", "category", "laboratory", "room", "description", "status", "imageUrl"].forEach((key) => data.append(key, form[key] || ""));
      if (file) data.append("image", file);
      if (editing) await api.patch(`/equipment/${editing._id}`, data);
      else await api.post("/equipment", data);
      setNotice(editing ? "Equipment updated." : "Equipment added.");
      closeForm(); load();
    } catch (requestError) { setError(requestError.message); }
  };
  const remove = async (item) => {
    if (!window.confirm(`Delete ${item.name}?`)) return;
    try { await api.delete(`/equipment/${item._id}`); setNotice("Equipment deleted."); load(); }
    catch (requestError) { setNotice(requestError.message); }
  };

  return (
    <div className="standard-page">
      <PageHeader title="Equipment catalogue" description="Browse instruments, availability, and operating status." action={user.role === "admin" ? <button className="button primary" onClick={() => setShowCreate(true)}><Plus size={17} />Add equipment</button> : null} />
      {notice ? <div className="success-banner">{notice}<button onClick={() => setNotice("")}>Dismiss</button></div> : null}
      <form className="catalogue-search" onSubmit={(event) => { event.preventDefault(); load(); }}><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by instrument, laboratory, or category" /><button className="button secondary">Search</button></form>
      <div className="catalogue-list">
        {items.map((item) => <article className="catalogue-row" key={item._id}>
          <EquipmentThumb src={item.imageUrl} alt={item.name} />
          <div className="catalogue-name"><strong>{item.name}</strong><span>{item.category}</span><p>{item.description}</p></div>
          <div className="catalogue-location"><span>Laboratory</span><strong>{item.laboratory}</strong><small>{item.room}</small></div>
          <StatusBadge status={item.status} />
          <div className="row-actions">{user.role === "admin" ? <><button className="icon-button bordered" onClick={() => openEdit(item)} aria-label={`Edit ${item.name}`}><Edit3 size={17} /></button><button className="icon-button bordered danger-text" onClick={() => remove(item)} aria-label={`Delete ${item.name}`}><Trash2 size={17} /></button></> : <button className="button primary compact" disabled={item.status !== "operational"} onClick={() => setSelected(item)}>Book</button>}</div>
        </article>)}
        {items.length === 0 ? <EmptyState title="Nothing matched" description="Try a broader search." /> : null}
      </div>
      {selected ? <BookingModal equipment={selected} onClose={() => setSelected(null)} onBooked={() => { setSelected(null); setNotice("Booking request submitted."); }} /> : null}
      {showCreate ? <Modal title={editing ? "Edit equipment" : "Add equipment"} onClose={closeForm} wide><form className="entity-form" onSubmit={submit}>
        <div className="form-grid two-col"><label>Equipment name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label><label>Category<input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} required /></label><label>Laboratory<input value={form.laboratory} onChange={(event) => setForm({ ...form, laboratory: event.target.value })} required /></label><label>Room<input value={form.room} onChange={(event) => setForm({ ...form, room: event.target.value })} required /></label></div>
        <label>Description<textarea rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        <div className="form-grid two-col"><label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option value="operational">Operational</option><option value="maintenance">Maintenance</option><option value="unavailable">Unavailable</option></select></label><label>Image URL<input type="url" value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} placeholder="https://…" /></label></div>
        <label className="file-input"><ImagePlus size={19} /><span>{file ? file.name : "Or upload a JPEG, PNG, or WebP (max 5 MB)"}</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setFile(event.target.files[0])} /></label>
        {error ? <p className="form-error">{error}</p> : null}
        <footer className="modal-actions"><button type="button" className="button secondary" onClick={closeForm}>Cancel</button><button className="button primary">{editing ? "Save changes" : "Add equipment"}</button></footer>
      </form></Modal> : null}
    </div>
  );
}
