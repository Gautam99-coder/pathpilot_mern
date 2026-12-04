import { Outlet } from 'react-router-dom'
import UserSidebar from './UserSidebar'

/**
 * UserLayoutRoute – wraps all authenticated user pages at the router level.
 * Pages continue to render their own <UserNavbar> and <UserFooter> unchanged.
 * This layout just adds the persistent sidebar beside the page content.
 */
export default function UserLayoutRoute() {
  return (
    <div className="flex min-h-screen bg-background-light">
      {/* Persistent sidebar */}
      <UserSidebar />

      {/* Page content fills remaining space; page's own Navbar is sticky inside */}
      <div className="flex flex-1 flex-col min-w-0 overflow-x-hidden">
        <Outlet />
      </div>
    </div>
  )
}
