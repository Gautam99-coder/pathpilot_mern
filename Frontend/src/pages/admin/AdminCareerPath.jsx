import { apiFetch } from '@/api';
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import AdminSidebar from '../../components/admin/AdminSidebar'

export default function AdminCareerPath() {
  const [query, setQuery] = useState('')
  const [pathList, setPathList] = useState([])
  const [importCourses, setImportCourses] = useState([])
  const [selectedCourses, setSelectedCourses] = useState([])
  const [importError, setImportError] = useState('')
  const [importResults, setImportResults] = useState(null)
  const [importing, setImporting] = useState(false)

  useEffect(() => {
    const fetchPaths = async () => {
      try {
        const res = await apiFetch('/api/paths');
        const data = await res.json();
        setPathList(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchPaths();
  }, [])

  const handleImportFile = async (event) => {
    const file = event.target.files?.[0]
    setImportError('')
    setImportResults(null)
    setImportCourses([])
    setSelectedCourses([])
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.json') || file.size > 5 * 1024 * 1024) {
      setImportError('Choose a JSON file smaller than 5 MB.')
      event.target.value = ''
      return
    }
    try {
      const parsed = JSON.parse(await file.text())
      if (!parsed || !Array.isArray(parsed.courses) || !parsed.courses.length) throw new Error('The file must contain a non-empty courses array.')
      setImportCourses(parsed.courses)
      setSelectedCourses(parsed.courses.map((_, index) => index))
    } catch (error) {
      setImportError(error instanceof SyntaxError ? 'This file is not valid JSON.' : error.message)
    }
  }

  const submitImport = async () => {
    const selected = selectedCourses.map(index => importCourses[index])
    if (!selected.length) return setImportError('Select at least one course to import.')
    setImporting(true)
    setImportError('')
    setImportResults(null)
    try {
      const res = await apiFetch('/api/admin/paths/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ courses: selected })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Import request failed.')
      setImportResults(data)
      if (data.summary.imported) {
        const pathsRes = await apiFetch('/api/paths')
        if (pathsRes.ok) setPathList(await pathsRes.json())
      }
    } catch (error) {
      setImportError(error.message || 'Could not import courses.')
    } finally {
      setImporting(false)
    }
  }

  const filtered = pathList.filter(p =>
    (p.title || '').toLowerCase().includes(query.toLowerCase()) ||
    (p.description || '').toLowerCase().includes(query.toLowerCase())
  )

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this career path?")) {
      const token = localStorage.getItem('token');
      try {
        await apiFetch(`/api/admin/paths/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setPathList(pathList.filter(p => p._id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  }

  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)]">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[var(--page-border)] bg-[var(--page-card)]/90 px-6 backdrop-blur-md">
          <nav className="flex items-center text-sm text-[var(--page-subtle)]">
            <span>Admin</span>
            <span className="material-icons-round mx-1 text-base">chevron_right</span>
            <span className="font-semibold text-primary">Career Paths</span>
          </nav>

          <Link to="/admin/create-path" className="btn-primary py-2">
            <span className="material-icons-round text-base">add</span>
            Create Path
          </Link>
        </header>

        <main className="flex-1 space-y-8 p-6 lg:p-8">
          {/* JSON Import Panel */}
          <section className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
            <p className="editorial-kicker">Bulk Import</p>
            <h2 className="mt-1 font-heading text-xl font-semibold">Import Courses from JSON</h2>
            <p className="mb-4 mt-1 text-sm text-[var(--page-subtle)]">
              Upload a PathBuilder seed file, review its courses, and select which ones to import.
            </p>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              disabled={importing}
              className="block w-full text-sm text-[var(--page-subtle)] file:mr-4 file:rounded-lg file:border file:border-[var(--page-border)] file:bg-sage file:px-4 file:py-2 file:text-xs file:font-semibold file:text-primary"
            />
            {importError && <p role="alert" className="mt-3 text-sm font-medium text-rose-600">{importError}</p>}

            {importCourses.length > 0 && (
              <>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-medium">
                    Preview: {importCourses.length} courses · {selectedCourses.length} selected
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      disabled={importing}
                      onClick={() => setSelectedCourses(selectedCourses.length === importCourses.length ? [] : importCourses.map((_, index) => index))}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      {selectedCourses.length === importCourses.length ? 'Clear selection' : 'Select all'}
                    </button>
                    <button
                      type="button"
                      disabled={importing || !selectedCourses.length}
                      onClick={submitImport}
                      className="btn-primary py-2"
                    >
                      {importing ? 'Importing…' : `Import ${selectedCourses.length} selected`}
                    </button>
                  </div>
                </div>
                <div className="mt-3 max-h-72 space-y-2 overflow-y-auto rounded-lg border border-[var(--page-border)] p-3">
                  {importCourses.map((course, index) => (
                    <label key={`${course?.title || 'course'}-${index}`} className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-[var(--page-muted)]">
                      <input
                        type="checkbox"
                        checked={selectedCourses.includes(index)}
                        disabled={importing}
                        onChange={event => setSelectedCourses(current => event.target.checked ? [...current, index] : current.filter(item => item !== index))}
                        className="mt-1 accent-primary"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{course?.title || '(Untitled course)'}</span>
                        <span className="block text-xs text-[var(--page-subtle)]">
                          {course?.phases?.length || 0} stages · {course?.phases?.reduce((sum, phase) => sum + (phase?.quizzes?.length || 0), 0) || 0} questions · {course?.category || 'No category'}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </>
            )}

            {importing && <p role="status" className="mt-3 text-sm text-primary">Importing selected courses. This can take a moment…</p>}
            {importResults && (
              <div className="mt-4 rounded-lg border border-[var(--page-border)] bg-[var(--page-muted)] p-4" aria-live="polite">
                <p className="font-semibold">
                  Import finished: {importResults.summary.imported} imported, {importResults.summary.skipped} skipped, {importResults.summary.failed} failed.
                </p>
                <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-xs">
                  {importResults.results.map((result, index) => (
                    <li key={`${result.title}-${index}`} className={result.status === 'imported' ? 'text-emerald-700' : result.status === 'skipped' ? 'text-amber-700' : 'text-rose-700'}>
                      <strong>{result.status}:</strong> {result.title}{result.reason ? ` — ${result.reason}` : result.errors?.length ? ` — ${result.errors.join('; ')}` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Search & Catalog */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <h2 className="font-heading text-2xl font-semibold">Published Paths ({filtered.length})</h2>
            <label className="flex w-full items-center gap-3 rounded-lg border border-[var(--page-border)] bg-[var(--page-card)] px-4 sm:max-w-sm">
              <span className="material-icons-round text-lg text-[var(--page-subtle)]">search</span>
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search career paths..."
                className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none"
              />
            </label>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p, i) => (
              <div key={p._id || i} className="flex flex-col overflow-hidden rounded-xl border border-[var(--page-border)] bg-[var(--page-card)]">
                <div className="flex h-40 items-center justify-center overflow-hidden bg-[var(--page-muted)]">
                  {p.image ? (
                    <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
                  ) : (
                    <span className="material-icons-round text-4xl text-primary/40">alt_route</span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="editorial-kicker">{p.category || 'Course'}</p>
                    <h3 className="mt-1.5 font-heading text-xl font-semibold">{p.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--page-subtle)]">{p.description}</p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[var(--page-border)] pt-4">
                    <span className="text-xs font-semibold text-[var(--page-subtle)]">
                      {p.phases ? `${p.phases.length} Stages` : '0 Stages'}
                    </span>

                    <div className="flex gap-2">
                      <Link
                        to={`/admin/edit-path/${p._id}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--page-border)] text-primary transition hover:bg-sage"
                        title="Edit path"
                      >
                        <span className="material-icons-round text-base">edit</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(p._id)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 text-rose-600 transition hover:bg-rose-50"
                        title="Delete path"
                      >
                        <span className="material-icons-round text-base">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  )
}
