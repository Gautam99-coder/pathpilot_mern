import AdminSidebar from '../../components/admin/AdminSidebar'

export default function AdminManageHome() {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center px-6">
          <h1 className="font-bold text-lg text-gray-800">Manage Home Page</h1>
        </header>
        <main className="flex-1 overflow-y-auto p-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border max-w-3xl">
            <h2 className="text-xl font-bold mb-6">Hero Section Content</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Main Heading</label>
                <input type="text" className="w-full border rounded-lg px-4 py-2" defaultValue="Start Your IT Career Journey with Guidance" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Sub Title</label>
                <textarea className="w-full border rounded-lg px-4 py-2" rows="3" defaultValue="Explore career roadmaps, discover skill gaps, and get industry guidance..."></textarea>
              </div>
              <button className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700">Save Changes</button>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
