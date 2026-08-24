import { FlaskConical, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function LoginPage() {
  const { user, login, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "student@labreserve.dev", password: "Student@123" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true); setError("");
    try { await login(form); navigate("/dashboard"); }
    catch (requestError) { setError(requestError.message); }
    finally { setSubmitting(false); }
  };

  const chooseDemo = (role) => setForm(role === "admin" ? { email: "admin@labreserve.dev", password: "Admin@123" } : { email: "student@labreserve.dev", password: "Student@123" });

  return (
    <main className="auth-layout">
      <section className="auth-story">
        <div className="brand auth-brand"><span className="brand-mark"><FlaskConical size={24} /></span><span>LabReserve</span></div>
        <div className="auth-story-copy"><h1>Shared instruments.<br />Clear schedules.</h1><p>Find laboratory equipment, reserve verified time slots, and keep maintenance visible to everyone who depends on the lab.</p></div>
        <div className="auth-assurance"><ShieldCheck size={22} /><span><strong>Conflict-aware reservations</strong><small>Every request is checked against active bookings.</small></span></div>
      </section>
      <section className="auth-panel">
        <form className="auth-form" onSubmit={submit}>
          <div><h2>Welcome back</h2><p>Sign in to manage your laboratory work.</p></div>
          {isDemoMode ? <div className="demo-switch"><button type="button" onClick={() => chooseDemo("student")}>Student demo</button><button type="button" onClick={() => chooseDemo("admin")}>Admin demo</button></div> : null}
          <label>Email address<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required autoComplete="email" /></label>
          <label>Password<input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required autoComplete="current-password" /></label>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <button className="button primary full" disabled={submitting}>{submitting ? "Signing in…" : "Sign in"}</button>
          <p className="auth-alternative">New to LabReserve? <Link to="/register">Create an account</Link></p>
        </form>
      </section>
    </main>
  );
}
