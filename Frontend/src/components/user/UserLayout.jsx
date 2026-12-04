import UserNavbar from './UserNavbar'
import UserSidebar from './UserSidebar'
import UserFooter from './UserFooter'

/**
 * UserLayout – wraps all authenticated user pages.
 *   • Desktop: fixed sidebar on the left + scrollable content on the right
 *   • Mobile:  no sidebar visible by default; FAB opens slide-in drawer
 */
export default function UserLayout({ children, showFooter = true }) {
  return (
    <div className="flex min-h-screen flex-col bg-background-light text-neutral-text-strong">
      {/* Top navbar – full width */}
      <UserNavbar />

      {/* Body row: sidebar + main content */}
      <div className="flex flex-1 overflow-hidden">
        <UserSidebar />

        {/* Scrollable page content */}
        <div className="flex flex-1 flex-col overflow-y-auto min-w-0">
          <main className="flex-1 w-full">
            {children}
          </main>
          {showFooter && <UserFooter />}
        </div>
      </div>
    </div>
  )
}
