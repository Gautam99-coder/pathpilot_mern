import UserNavbar from './UserNavbar'
import UserSidebar from './UserSidebar'
import UserFooter from './UserFooter'

export default function UserLayout({ children, showFooter = true }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)]">
      <UserNavbar />
      <div className="flex flex-1 overflow-hidden">
        <UserSidebar />
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          <main className="w-full flex-1">
            {children}
          </main>
          {showFooter && <UserFooter />}
        </div>
      </div>
    </div>
  )
}
