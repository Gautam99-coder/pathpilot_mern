import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import logoMark from '../../assets/log_pathpilot.jpeg'

export default function UserSidebar() {
  const location = useLocation();
  const currentUri = location.pathname;
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClass = (condition) =>
    `flex items-center gap-3 rounded-md border-l-2 px-3 py-3 transition-colors duration-200 font-medium text-sm ${condition
      ? "border-primary bg-sage/50 text-primary"
      : "border-transparent text-neutral-text-subtle hover:bg-background-light hover:text-primary"
    }`;

  const navItems = (
    <>
      <Link
        to="/user/home"
        title="Dashboard"
        className={linkClass(currentUri === "/user/home")}
        onClick={() => setMobileOpen(false)}
      >
        <span className="material-icons-round text-xl flex-shrink-0">dashboard</span>
        <span className="whitespace-nowrap">Dashboard</span>
      </Link>

      <Link
        to="/user/career-mgmt"
        title="Career roadmap"
        className={linkClass(currentUri.includes("career-mgmt"))}
        onClick={() => setMobileOpen(false)}
      >
        <span className="material-icons-round text-xl flex-shrink-0">alt_route</span>
        <span className="whitespace-nowrap">Career roadmap</span>
      </Link>

      <Link
        to="/user/certificates"
        title="Certificates"
        className={linkClass(currentUri.includes("certificates"))}
        onClick={() => setMobileOpen(false)}
      >
        <span className="material-icons-round text-xl flex-shrink-0">verified</span>
        <span className="whitespace-nowrap">Certificates</span>
      </Link>

      <Link
        to="/user/settings"
        title="Settings"
        className={linkClass(currentUri.includes("settings"))}
        onClick={() => setMobileOpen(false)}
      >
        <span className="material-icons-round text-xl flex-shrink-0">settings</span>
        <span className="whitespace-nowrap">Settings</span>
      </Link>
    </>
  );

  return (
    <>
      {/* ─── Mobile toggle button (shown on small screens) ─── */}
      <button
        type="button"
        aria-label={mobileOpen ? "Close sidebar" : "Open sidebar"}
        onClick={() => setMobileOpen(o => !o)}
        className="fixed bottom-5 left-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-neutral-border bg-white shadow-lg text-primary lg:hidden"
      >
        <span className="material-icons-round">{mobileOpen ? "close" : "menu_open"}</span>
      </button>

      {/* ─── Mobile overlay backdrop ─── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ─── Mobile drawer ─── */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col justify-between border-r border-neutral-border bg-white p-4 transition-transform duration-300 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8 px-2">
            <img src={logoMark} alt="" className="h-8 w-8 flex-shrink-0 rounded-lg object-cover" />
            <span className="text-lg font-bold tracking-tight text-gray-800">PathPilot</span>
          </div>
          <nav className="space-y-1">{navItems}</nav>
        </div>

        <div className="space-y-1 border-t border-neutral-border pt-3">
          <Link
            to="/user/home"
            title="Back Home"
            className="flex items-center gap-3 px-3 py-3 text-sm font-bold text-gray-400 hover:text-primary transition"
            onClick={() => setMobileOpen(false)}
          >
            <span className="material-icons-round text-xl flex-shrink-0">arrow_back</span>
            <span className="whitespace-nowrap">Back Home</span>
          </Link>
          <Link
            to="/login"
            title="Logout"
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('userRole');
              localStorage.removeItem('userName');
              sessionStorage.clear();
            }}
            className="flex items-center gap-3 px-3 py-3 text-sm font-bold text-gray-400 hover:text-red-500 transition"
          >
            <span className="material-icons-round text-xl flex-shrink-0">logout</span>
            <span className="whitespace-nowrap">Logout</span>
          </Link>
        </div>
      </aside>

      {/* ─── Desktop sidebar (icon-only below lg, full above) ─── */}
      <aside className="sticky top-0 hidden lg:flex h-screen w-64 flex-shrink-0 flex-col justify-between border-r border-neutral-border bg-white p-4">
        <div>
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8 px-2">
            <img src={logoMark} alt="" className="h-8 w-8 flex-shrink-0 rounded-lg object-cover" />
            <span className="text-lg font-bold tracking-tight text-gray-800">PathPilot</span>
          </div>
          <nav className="space-y-1">{navItems}</nav>
        </div>

        <div className="space-y-1 border-t border-neutral-border pt-3">
          <Link
            to="/user/home"
            title="Back Home"
            className="flex items-center gap-3 px-3 py-3 text-sm font-bold text-gray-400 hover:text-primary transition"
          >
            <span className="material-icons-round text-xl flex-shrink-0">arrow_back</span>
            <span className="whitespace-nowrap">Back Home</span>
          </Link>
          <Link
            to="/login"
            title="Logout"
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('userRole');
              localStorage.removeItem('userName');
              sessionStorage.clear();
            }}
            className="flex items-center gap-3 px-3 py-3 text-sm font-bold text-gray-400 hover:text-red-500 transition"
          >
            <span className="material-icons-round text-xl flex-shrink-0">logout</span>
            <span className="whitespace-nowrap">Logout</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
