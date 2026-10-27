import AdminSidebar from '../../components/admin/AdminSidebar'

export default function AdminManageContact() {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center px-6">
          <h1 className="font-bold text-lg text-gray-800">Manage Contact Info</h1>
        </header>
        <main className="flex-1 overflow-y-auto p-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border max-w-3xl space-y-4">
            <h2 className="text-xl font-bold mb-2">Contact Details</h2>
            <div><label className="text-sm font-semibold">Email</label><input type="text" className="w-full border p-2 mt-1 rounded" defaultValue="support@pathpilot.io" /></div>
            <div><label className="text-sm font-semibold">Address</label><input type="text" className="w-full border p-2 mt-1 rounded" defaultValue="RK University, Rajkot, Gujarat, India" /></div>
            <button className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg">Save Changes</button>
          </div>
        </main>
      </div>
    </div>
  )
}
