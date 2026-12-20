import AdminSidebar from '../../components/admin/AdminSidebar'

export default function AdminManageFooter() {
  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)]">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center border-b border-[var(--page-border)] bg-[var(--page-card)]/90 px-6 backdrop-blur-md">
          <h1 className="font-heading text-xl font-semibold">Manage Footer</h1>
        </header>
        <main className="flex-1 p-6 lg:p-10">
          <div className="max-w-3xl rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-8">
            <p className="editorial-kicker">Public Website CMS</p>
            <h2 className="mt-1 mb-2 font-heading text-2xl font-semibold">Footer Links</h2>
            <p className="mb-6 text-sm text-[var(--page-subtle)]">Edit the links displayed in the footer sections.</p>
            <button type="button" className="btn-primary">Add New Link</button>
          </div>
        </main>
      </div>
    </div>
  )
}
