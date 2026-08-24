import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { api } from "../services/api.js";
import { defaultBookingWindow } from "../utils/date.js";
import { EquipmentThumb } from "./EquipmentThumb.jsx";
import { Modal } from "./Modal.jsx";

export function BookingModal({ equipment, onClose, onBooked }) {
  const defaults = defaultBookingWindow();
  const [form, setForm] = useState({ ...defaults, purpose: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (new Date(form.endTime) <= new Date(form.startTime)) return setError("End time must be after start time.");
    setSubmitting(true);
    try {
      const payload = await api.post("/bookings", { equipmentId: equipment._id, startTime: new Date(form.startTime).toISOString(), endTime: new Date(form.endTime).toISOString(), purpose: form.purpose });
      onBooked(payload.data.booking);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title="Book equipment" onClose={onClose} wide>
      <form className="booking-form" onSubmit={submit}>
        <div className="booking-form-main">
          <div className="booking-equipment-summary"><EquipmentThumb src={equipment.imageUrl} alt={equipment.name} /><div><strong>{equipment.name}</strong><span>{equipment.laboratory} · {equipment.room}</span></div></div>
          <div className="form-grid two-col">
            <label>Start time<input type="datetime-local" name="startTime" value={form.startTime} onChange={update} required /></label>
            <label>End time<input type="datetime-local" name="endTime" value={form.endTime} onChange={update} required /></label>
          </div>
          <label>Purpose<textarea name="purpose" value={form.purpose} onChange={update} maxLength="250" rows="4" placeholder="Briefly describe how you will use the equipment" required /></label>
          <span className="character-count">{form.purpose.length}/250</span>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
        </div>
        <aside className="availability-note"><CheckCircle2 size={34} /><strong>Conflict check included</strong><p>LabReserve checks pending and approved reservations before creating your request.</p></aside>
        <footer className="modal-actions"><button type="button" className="button secondary" onClick={onClose}>Cancel</button><button className="button primary" disabled={submitting}>{submitting ? "Checking…" : "Confirm booking"}</button></footer>
      </form>
    </Modal>
  );
}
