import { Bell, CalendarDays, ClipboardCheck, FlaskConical, LayoutDashboard, LogOut, Menu, Microscope, Search, Wrench, X } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const mainLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/equipment", label: "Equipment", icon: Microscope },
  { to: "/bookings", label: "My bookings", icon: CalendarDays },
  { to: "/maintenance", label: "Maintenance", icon: Wrench }
];

export function AppShell() {
  const { user, logout, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = user.role === "admin" ? [...mainLinks, { to: "/approvals", label: "Approvals", icon: ClipboardCheck }] : mainLinks;

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand"><span className="brand-mark"><FlaskConical size={24} /></span><span>LabReserve</span></div>
        <button className="mobile-close icon-button" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={20} /></button>
        <nav className="side-nav" aria-label="Primary navigation">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setMobileOpen(false)} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              <Icon size={20} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          {isDemoMode ? <span className="demo-note">Demo data is active</span> : null}
          <button className="nav-link logout-button" onClick={handleLogout}><LogOut size={19} /><span>Sign out</span></button>
        </div>
      </aside>

      <div className="app-column">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
          <label className="global-search"><Search size={18} /><input aria-label="Global search" placeholder="Search equipment, laboratories, or keywords…" /></label>
          <div className="topbar-actions">
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={19} /><span /></button>
            <div className="profile-block"><span className="avatar">{user.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><span><strong>{user.name}</strong><small>{user.role === "admin" ? "Laboratory administrator" : "Researcher"}</small></span></div>
          </div>
        </header>
        <main className="app-main"><Outlet /></main>
      </div>
      {mobileOpen ? <button className="sidebar-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" /> : null}

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {mainLinks.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => isActive ? "active" : ""}><Icon size={20} /><span>{label.replace("My ", "")}</span></NavLink>
        ))}
      </nav>
    </div>
  );
}
