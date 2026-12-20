import AdminSidebar from '../../components/admin/AdminSidebar'

export default function AdminManageContact() {
  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)]">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center border-b border-[var(--page-border)] bg-[var(--page-card)]/90 px-6 backdrop-blur-md">
          <h1 className="font-heading text-xl font-semibold">Manage Contact Info</h1>
        </header>
        <main className="flex-1 p-6 lg:p-10">
          <div className="max-w-3xl space-y-5 rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-8">
            <p className="editorial-kicker">Public Website CMS</p>
            <h2 className="font-heading text-2xl font-semibold">Contact Details</h2>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Email</label>
              <input type="text" className="input-modern" defaultValue="support@pathpilot.io" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Address</label>
              <input type="text" className="input-modern" defaultValue="RK University, Rajkot, Gujarat, India" />
            </div>
            <button type="button" className="btn-primary">Save Changes</button>
          </div>
        </main>
      </div>
    </div>
  )
}
