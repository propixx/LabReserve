import { FlaskConical } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", department: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault(); setSubmitting(true); setError("");
    try { await register(form); navigate("/dashboard"); }
    catch (requestError) { setError(requestError.message); }
    finally { setSubmitting(false); }
  };

  return (
    <main className="auth-layout">
      <section className="auth-story">
        <div className="brand auth-brand"><span className="brand-mark"><FlaskConical size={24} /></span><span>LabReserve</span></div>
        <div className="auth-story-copy"><h1>One workspace for every shared instrument.</h1><p>Request time, see approvals, and report maintenance without chasing spreadsheets or messages.</p></div>
      </section>
      <section className="auth-panel">
        <form className="auth-form" onSubmit={submit}>
          <div><h2>Create your account</h2><p>Use your institutional details.</p></div>
          <label>Full name<input name="name" value={form.name} onChange={update} required autoComplete="name" /></label>
          <label>Email address<input type="email" name="email" value={form.email} onChange={update} required autoComplete="email" /></label>
          <label>Department<input name="department" value={form.department} onChange={update} placeholder="Chemical Engineering" /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={update} minLength="8" required autoComplete="new-password" /><small>Use at least 8 characters.</small></label>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <button className="button primary full" disabled={submitting}>{submitting ? "Creating account…" : "Create account"}</button>
          <p className="auth-alternative">Already registered? <Link to="/login">Sign in</Link></p>
        </form>
      </section>
    </main>
  );
}
