import AdminSidebar from '../../components/admin/AdminSidebar'

export default function AdminManageHome() {
  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)]">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center border-b border-[var(--page-border)] bg-[var(--page-card)]/90 px-6 backdrop-blur-md">
          <h1 className="font-heading text-xl font-semibold">Manage Home Page</h1>
        </header>
        <main className="flex-1 p-6 lg:p-10">
          <div className="max-w-3xl rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-8">
            <p className="editorial-kicker">Public Website CMS</p>
            <h2 className="mt-1 mb-6 font-heading text-2xl font-semibold">Hero Section Content</h2>
            <div className="space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Main Heading</label>
                <input type="text" className="input-modern" defaultValue="Learn with a map, not a maze of tabs." />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Sub Title</label>
                <textarea className="input-modern resize-none" rows="3" defaultValue="PathPilot organizes career skills into structured courses—combining handpicked YouTube lessons, PDF study guides, and stage quizzes." />
              </div>
              <button type="button" className="btn-primary">Save Changes</button>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
