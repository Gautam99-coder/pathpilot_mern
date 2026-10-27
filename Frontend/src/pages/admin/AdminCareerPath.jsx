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
        setPathList(data);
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
    p.title.toLowerCase().includes(query.toLowerCase()) ||
    p.description.toLowerCase().includes(query.toLowerCase())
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
    <div className="flex h-screen bg-background-light overflow-hidden">

      <AdminSidebar />

      <div className="flex-1 flex flex-col overflow-hidden">

        {/* HEADER */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-neutral-border flex items-center justify-between px-6">
          <nav className="text-sm text-neutral-text-subtle flex items-center">
            Admin
            <span className="material-icons-round mx-1 text-gray-400">chevron_right</span>
            <span className="text-primary font-semibold">Career Paths</span>
          </nav>

          <Link
            to="/admin/create-path"
            className="px-5 py-2 bg-primary text-white rounded-xl flex items-center gap-2 hover:bg-primary-dark transition font-bold text-sm"
          >
            <span className="material-icons-round">add</span>
            Create Path
          </Link>
        </header>

        {/* SEARCH */}
        <div className="p-6">
          <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Import Courses from JSON</h2>
            <p className="mb-4 mt-1 text-sm text-gray-500">Upload a PathBuilder seed file, review its courses and select which ones to import.</p>
            <input type="file" accept=".json,application/json" onChange={handleImportFile} disabled={importing} className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-green-50 file:px-4 file:py-2 file:font-semibold file:text-green-700" />
            {importError && <p role="alert" className="mt-3 text-sm text-red-600">{importError}</p>}
            {importCourses.length > 0 && <>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-medium text-gray-700">Preview: {importCourses.length} courses · {selectedCourses.length} selected</p>
                <div className="flex gap-3">
                  <button type="button" disabled={importing} onClick={() => setSelectedCourses(selectedCourses.length === importCourses.length ? [] : importCourses.map((_, index) => index))} className="text-sm font-semibold text-green-700">{selectedCourses.length === importCourses.length ? 'Clear selection' : 'Select all'}</button>
                  <button type="button" disabled={importing || !selectedCourses.length} onClick={submitImport} className="rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{importing ? 'Importing…' : `Import ${selectedCourses.length} selected`}</button>
                </div>
              </div>
              <div className="mt-3 max-h-72 space-y-2 overflow-y-auto rounded-xl border border-gray-100 p-3">
                {importCourses.map((course, index) => <label key={`${course?.title || 'course'}-${index}`} className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-gray-50">
                  <input type="checkbox" checked={selectedCourses.includes(index)} disabled={importing} onChange={event => setSelectedCourses(current => event.target.checked ? [...current, index] : current.filter(item => item !== index))} className="mt-1 accent-green-600" />
                  <span className="min-w-0 flex-1"><span className="block font-semibold text-gray-800">{course?.title || '(Untitled course)'}</span><span className="block text-xs text-gray-500">{course?.phases?.length || 0} phases · {course?.phases?.reduce((sum, phase) => sum + (phase?.quizzes?.length || 0), 0) || 0} questions · {course?.category || 'No category'}</span>{course?.image && <img src={course.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="mt-2 h-16 w-28 rounded-lg bg-gray-100 object-cover" onError={event => { event.currentTarget.style.display = 'none' }} />}</span>
                </label>)}
              </div>
            </>}
            {importing && <p role="status" className="mt-3 text-sm text-green-700">Importing selected courses. This can take a moment…</p>}
            {importResults && <div className="mt-4 rounded-xl bg-gray-50 p-4" aria-live="polite">
              <p className="font-bold text-gray-800">Import finished: {importResults.summary.imported} imported, {importResults.summary.skipped} skipped, {importResults.summary.failed} failed.</p>
              <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-sm">{importResults.results.map((result, index) => <li key={`${result.title}-${index}`} className={result.status === 'imported' ? 'text-green-700' : result.status === 'skipped' ? 'text-amber-700' : 'text-red-700'}><strong>{result.status}:</strong> {result.title}{result.reason ? ` — ${result.reason}` : result.errors?.length ? ` — ${result.errors.join('; ')}` : ''}</li>)}</ul>
            </div>}
          </section>
          <div className="relative max-w-md">
            <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              search
            </span>
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search career paths..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 shadow-sm"
            />
          </div>
        </div>

        {/* CARDS */}
        <main className="flex-1 overflow-y-auto px-6 pb-10">

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">

            {filtered.map((p, i) => (
              <div key={p._id || i} className="bg-white rounded-[2rem] overflow-hidden border border-gray-100 shadow-sm flex flex-col group">

                {/* TOP ICON / IMAGE */}
                <div className={`h-40 bg-green-50 flex items-center justify-center relative overflow-hidden`}>
                  {p.image ? (
                    <img 
                      src={p.image} 
                      alt={p.title} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                      <i className={`fas fa-layer-group text-green-600 text-2xl`}></i>
                    </div>
                  )}
                </div>

                {/* CONTENT */}
                <div className="p-8 flex-grow">

                  <h3 className="font-bold text-xl text-gray-900 mb-2">
                    {p.title}
                  </h3>

                  <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                    {p.description}
                  </p>

                  <div className="flex gap-2 mb-6">
                    <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-[10px] font-black uppercase">
                      {p.category || 'Course'}
                    </span>
                  </div>

                  {/* META */}
                  <div className="flex items-center justify-between pt-6 border-t border-gray-50">

                    <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">
                      {p.phases ? `${p.phases.length} Phases` : '0 Phases'}
                    </span>

                    {/* ACTIONS */}
                    <div className="flex gap-2">

                      <Link
                        to={`/admin/edit-path/${p._id}`}
                        className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition"
                      >
                        <span className="material-icons-round text-sm">edit</span>
                      </Link>

                      <button 
                        onClick={() => handleDelete(p._id)}
                        className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                      >
                        <span className="material-icons-round text-sm">delete</span>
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
