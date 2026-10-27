import { Link, useLocation } from "react-router-dom";
import logoMark from '../../assets/log_pathpilot.jpeg'

export default function UserSidebar() {
  const location = useLocation();
  const currentUri = location.pathname;
  

  const linkClass = (condition) =>
    `flex items-center gap-4 rounded-md border-l-2 px-3 py-3 transition-colors duration-200 font-medium ${condition
      ? "border-primary bg-sage/50 text-primary"
      : "border-transparent text-neutral-text-subtle hover:bg-background-light hover:text-primary"
    }`;

  return (
    <aside className="sticky top-0 flex h-screen w-20 flex-col justify-between border-r border-neutral-border bg-white p-3 transition-[width] duration-200 lg:w-64">

      {/* TOP */}
      <div>
        {/* LOGO */}
        <div className="flex items-center gap-3 mb-10 px-2">
          <img src={logoMark} alt="" className="h-9 w-9 flex-shrink-0 rounded-lg object-cover" />
          <span className="text-xl font-bold tracking-tight text-gray-800 hidden lg:block">
            PathPilot
          </span>
        </div>

        {/* NAV */}
        <nav className="space-y-2">

          <Link
            to="/user/home"
            title="Dashboard"
            className={linkClass(currentUri === "/user/home")}
          >
            <span className="material-icons-round text-2xl flex-shrink-0">
              dashboard
            </span>
            <span className="hidden lg:block whitespace-nowrap">
              Dashboard
            </span>
          </Link>

          <Link
            to="/user/career-mgmt"
            title="Career roadmap"
            className={linkClass(currentUri.includes("career-mgmt"))}
          >
            <span className="material-icons-round text-2xl flex-shrink-0">alt_route</span>
            <span className="hidden whitespace-nowrap lg:block">Career roadmap</span>
          </Link>

          <Link
            to="/user/certificates"
            title="Certificates"
            className={linkClass(currentUri.includes("certificates"))}
          >
            <span className="material-icons-round text-2xl flex-shrink-0">
              verified
            </span>
            <span className="hidden lg:block whitespace-nowrap">
              Certificates
            </span>
          </Link>

          <Link
            to="/user/settings"
            title="Settings"
            className={linkClass(currentUri.includes("settings"))}
          >
            <span className="material-icons-round text-2xl flex-shrink-0">
              settings
            </span>
            <span className="hidden lg:block whitespace-nowrap">
              Settings
            </span>
          </Link>

        </nav>
      </div>

      {/* BOTTOM */}
      <div className="space-y-2 border-t border-neutral-border pt-4">

        <Link
          to="/user/home"
          title="Back Home"
          className="flex items-center gap-4 px-3 py-3 transition font-bold text-gray-400 hover:text-green-600"
        >
          <span className="material-icons-round text-2xl flex-shrink-0">
            arrow_back
          </span>
          <span className="hidden lg:block text-xs uppercase tracking-widest whitespace-nowrap">
            Back Home
          </span>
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
  className="flex items-center gap-4 px-3 py-3 transition font-bold text-gray-400 hover:text-red-500"
>
  <span className="material-icons-round text-2xl flex-shrink-0">
    logout
  </span>
  <span className="hidden lg:block text-xs uppercase tracking-widest whitespace-nowrap">
    Logout
  </span>
</Link>

      </div>
    </aside>
  );
}
