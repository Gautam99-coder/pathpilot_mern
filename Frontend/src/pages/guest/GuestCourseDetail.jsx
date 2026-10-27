import { apiFetch } from '@/api';
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import GuestNavbar from '../../components/guest/GuestNavbar'
import GuestFooter from '../../components/guest/GuestFooter'
import PathPilotLoader from '../../components/shared/PathPilotLoader'

export default function GuestCourseDetail() {
  const { title } = useParams()
  const decoded = decodeURIComponent(title || '')
  const [path, setPath] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/api/paths', { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Courses are unavailable right now.')
        return response.json()
      })
      .then(paths => {
        const match = paths.find(item => item.title?.toLowerCase() === decoded.toLowerCase())
        if (!match) throw new Error('This course could not be found.')
        return apiFetch(`/api/paths/${match._id}`, { signal: controller.signal })
      })
      .then(async response => {
        if (!response.ok) throw new Error('This course could not be loaded.')
        setPath(await response.json())
      })
      .catch(fetchError => { if (fetchError.name !== 'AbortError') setError(fetchError.message) })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [decoded])

  return (
    <div className="min-h-screen bg-background-light antialiased">
      <GuestNavbar />
      {loading ? <PathPilotLoader /> : error || !path ? <main className="mx-auto max-w-5xl px-6 py-16" role="alert"><h1 className="text-3xl font-bold">{error || 'Course unavailable'}</h1><Link to="/guest/career-paths" className="mt-5 inline-block text-primary underline">Browse courses</Link></main> : <>
        <header className="border-b border-gray-100 bg-white py-12">
          <div className="mx-auto max-w-7xl px-6">
            <nav className="mb-6 flex items-center gap-2 text-sm text-gray-400"><Link to="/guest/home" className="hover:text-primary">Home</Link><span>/</span><Link to="/guest/career-paths" className="hover:text-primary">Courses</Link><span>/</span><span className="font-bold text-gray-900">{path.title}</span></nav>
            <div className="flex items-center gap-6">{path.image && <img src={path.image} alt="" className="h-20 w-28 rounded-2xl object-cover"/>}<div><p className="text-xs font-bold uppercase tracking-widest text-primary">{path.category || 'Course'}</p><h1 className="mt-2 text-4xl font-bold text-gray-900">{path.title}</h1><p className="mt-3 max-w-3xl text-gray-500">{path.description}</p></div></div>
          </div>
        </header>
        <main className="mx-auto grid max-w-7xl gap-12 px-6 py-14 lg:grid-cols-[1fr_20rem]">
          <section><h2 className="mb-6 text-2xl font-bold">Learning roadmap</h2>{path.phases?.length ? <ol className="space-y-5">{path.phases.map((phase, index) => <li key={phase._id || index} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"><div className="flex items-start gap-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 font-bold text-primary">{index + 1}</span><div className="min-w-0 flex-1"><h3 className="text-lg font-bold text-gray-900">{phase.title}</h3>{phase.description && <p className="mt-2 text-sm text-gray-500">{phase.description}</p>}{phase.content && <p className="mt-4 whitespace-pre-line text-sm leading-6 text-gray-700">{phase.content}</p>}{(phase.links?.length || phase.files?.length) > 0 && <ul className="mt-4 flex flex-wrap gap-3">{phase.links?.map((link, i) => <li key={`link-${i}`}><a className="text-sm font-semibold text-primary underline" href={link.url} target="_blank" rel="noreferrer">{link.title || 'Learning resource'} ↗</a></li>)}{phase.files?.map((file, i) => <li key={`file-${i}`}><a className="text-sm font-semibold text-primary underline" href={file.url} target="_blank" rel="noreferrer">{file.title || 'Course file'} ↗</a></li>)}</ul>}</div></div></li>)}</ol> : <p className="rounded-xl bg-white p-6 text-gray-500">Course stages are not available yet.</p>}</section>
          <aside className="h-fit space-y-6"><div className="rounded-3xl border border-gray-100 bg-white p-7 shadow-sm"><h2 className="text-lg font-bold">Ready to start?</h2><p className="mt-2 text-sm text-gray-500">Sign in to enroll and keep track of your learning progress.</p><Link to="/register" className="mt-5 block rounded-xl bg-primary px-4 py-3 text-center font-bold text-white">Create an account</Link><Link to="/login" className="mt-3 block rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-center font-bold text-primary">Member login</Link></div><div className="rounded-3xl border border-gray-100 bg-white p-7"><h2 className="font-bold">Course details</h2><ul className="mt-4 space-y-3 text-sm text-gray-500"><li>{path.phases?.length || 0} learning stages</li><li>Course progress tracking</li><li>Certificate on completion</li></ul></div></aside>
        </main>
      </>}
      <GuestFooter />
    </div>
  )
}
