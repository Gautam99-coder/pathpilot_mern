import AdminSidebar from '../../components/admin/AdminSidebar'

export default function AdminManageFeatures() {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center px-6">
          <h1 className="font-bold text-lg text-gray-800">Manage Features Page</h1>
        </header>
        <main className="flex-1 overflow-y-auto p-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border max-w-3xl">
            <h2 className="text-xl font-bold mb-6">Features Content</h2>
            <p className="text-sm text-gray-500 mb-4">Add, edit, or remove features listed on the site.</p>
            <button className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700">Add New Feature</button>
          </div>
        </main>
      </div>
    </div>
  )
}
