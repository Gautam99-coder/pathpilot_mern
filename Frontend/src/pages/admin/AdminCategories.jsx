import { useEffect, useState } from 'react'
import AdminSidebar from '../../components/admin/AdminSidebar'
import { apiFetch } from '../../api'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState('school')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const headers = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token')}`
  })

  const load = async () => {
    const res = await apiFetch('/api/career/categories')
    if (res.ok) setCategories(await res.json())
  }

  useEffect(() => {
    let cancelled = false
    apiFetch('/api/career/categories')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!cancelled) setCategories(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    const res = await apiFetch('/api/admin/categories', {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ name, description, icon })
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setError(data.message || 'Could not add category.')
      return
    }
    setName('')
    setDescription('')
    setMessage('Category added.')
    load()
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this career category?')) return
    const res = await apiFetch(`/api/admin/categories/${id}`, { method: 'DELETE', headers: headers() })
    if (res.ok) {
      setMessage('Category removed.')
      load()
    }
  }

  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)]">
      <AdminSidebar />
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <p className="editorial-kicker">Multi-Stream Catalog</p>
          <h1 className="mt-2 text-3xl font-semibold">Career Categories</h1>
          <p className="mt-1 text-sm text-[var(--page-subtle)]">
            Manage educational streams shown during student onboarding, discovery, and quiz generation.
          </p>

          {message && <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-700">{message}</div>}
          {error && <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</div>}

          <form onSubmit={handleAdd} className="mt-6 rounded-2xl border border-[var(--page-border)] bg-[var(--page-card)] p-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                className="input-modern sm:col-span-2"
                placeholder="Category name (e.g., Agriculture & Food Science)"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                type="text"
                className="input-modern"
                placeholder="Material icon name"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
              />
            </div>
            <input
              type="text"
              className="input-modern mt-3"
              placeholder="Short description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="mt-4 flex justify-end">
              <button type="submit" className="btn-primary text-xs">Add Category</button>
            </div>
          </form>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {categories.map((cat) => (
              <div
                key={cat._id || cat.slug}
                className="flex items-start justify-between gap-3 rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="material-icons-round rounded-lg bg-sage p-2 text-lg text-primary">
                    {cat.icon || 'school'}
                  </span>
                  <div>
                    <p className="font-semibold">{cat.name}</p>
                    <p className="mt-0.5 text-xs text-[var(--page-subtle)]">{cat.description}</p>
                  </div>
                </div>
                {cat._id && (
                  <button
                    type="button"
                    onClick={() => handleDelete(cat._id)}
                    className="text-xs text-rose-600 hover:underline"
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
