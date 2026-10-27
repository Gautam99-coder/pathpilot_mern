import AdminSidebar from '../../components/admin/AdminSidebar'

export default function AdminManageFooter() {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center px-6">
          <h1 className="font-bold text-lg text-gray-800">Manage Footer</h1>
        </header>
        <main className="flex-1 overflow-y-auto p-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border max-w-3xl space-y-4">
            <h2 className="text-xl font-bold mb-6">Footer Links</h2>
            <p className="text-sm text-gray-500 mb-4">Edit the links displayed in the footer sections.</p>
            <button className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700">Add New Link</button>
          </div>
        </main>
      </div>
    </div>
  )
}
