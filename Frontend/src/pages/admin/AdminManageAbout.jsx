import AdminSidebar from '../../components/admin/AdminSidebar'

export default function AdminManageAbout() {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center px-6">
          <h1 className="font-bold text-lg text-gray-800">Manage About Page</h1>
        </header>
        <main className="flex-1 overflow-y-auto p-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border max-w-3xl">
            <h2 className="text-xl font-bold mb-6">About Company Content</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Our Mission</label>
                <textarea className="w-full border rounded-lg px-4 py-2 text-sm" rows="5" defaultValue="PathPilot is the AI-driven compass for BTech & BCA students..."></textarea>
              </div>
              <button className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700">Save Changes</button>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
