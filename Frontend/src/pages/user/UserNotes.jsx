import { useEffect, useMemo, useRef, useState } from 'react'
import { Archive, FilePlus2, Pin, Search, Tag, Trash2 } from 'lucide-react'
import { apiFetch } from '@/api'

const COLORS = ['paper', 'peach', 'lavender', 'mint', 'cobalt', 'lime']
const TAGS = ['General', 'YouTube', 'Roadmap', 'Idea']

const COLOR_CLASS = {
  paper: 'bg-[var(--surface)] text-[var(--ink)]',
  peach: 'bg-[#FFE5D9] text-[#0E1220]',
  lavender: 'bg-[#EAE4FF] text-[#0E1220]',
  mint: 'bg-[#DCF5E9] text-[#0E1220]',
  cobalt: 'bg-[#E1E7FF] text-[#0E1220]',
  lime: 'bg-[#EFFAC0] text-[#0E1220]'
}

export default function UserNotes() {
  const [notes, setNotes] = useState([])
  const [selected, setSelected] = useState(null)
  const [query, setQuery] = useState('')
  const [activeTag, setActiveTag] = useState('All')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('Loading your notes…')
  const [dirty, setDirty] = useState(false)
  const autoSaveTimer = useRef(null)
  const token = localStorage.getItem('token')

  const sortNotes = (list) =>
    [...list].sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1
      return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)
    })

  useEffect(() => {
    if (!token) {
      setStatus('Please log in to access your notes.')
      return
    }
    apiFetch('/api/notes', { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data.message || 'Could not load notes.')
        const list = Array.isArray(data) ? data : []
        setNotes(list)
        setSelected(list[0] || null)
        setDirty(false)
        setStatus('')
      })
      .catch((error) => setStatus(error.message || 'Could not load notes.'))
  }, [token])

  useEffect(() => {
    return () => {
      if (autoSaveTimer.current) window.clearTimeout(autoSaveTimer.current)
    }
  }, [])

  const filtered = useMemo(() => {
    return notes.filter((note) => {
      const matchesTag = activeTag === 'All' || (note.tag || 'General') === activeTag
      const matchesQuery = `${note.title} ${note.content} ${note.courseTitle || ''}`
        .toLowerCase()
        .includes(query.toLowerCase())
      return matchesTag && matchesQuery
    })
  }, [notes, query, activeTag])

  const persistNote = async (noteToSave) => {
    if (!noteToSave?._id || !token) return
    setSaving(true)
    try {
      const res = await apiFetch(`/api/notes/${noteToSave._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title: (noteToSave.title || '').trim() || 'Untitled note',
          content: noteToSave.content ?? '',
          tag: noteToSave.tag || 'General',
          courseTitle: noteToSave.courseTitle || '',
          color: noteToSave.color || 'paper',
          pinned: Boolean(noteToSave.pinned)
        })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Could not save note.')
      setSelected((curr) => (curr?._id === data._id ? data : curr))
      setNotes((prev) => sortNotes(prev.map((n) => (n._id === data._id ? data : n))))
      setDirty(false)
      setStatus('Saved to MongoDB')
    } catch (error) {
      setStatus(error.message || 'Could not save note.')
    } finally {
      setSaving(false)
    }
  }

  const createNote = async () => {
    if (!token) return setStatus('Please log in to create notes.')
    try {
      const res = await apiFetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title: 'Untitled note',
          content: '',
          tag: activeTag === 'All' ? 'General' : activeTag,
          color: COLORS[notes.length % COLORS.length]
        })
      })
      const note = await res.json().catch(() => ({}))
      if (!res.ok) return setStatus(note.message || 'Could not create a note.')
      setNotes((prev) => sortNotes([note, ...prev]))
      setSelected(note)
      setDirty(false)
      setStatus('New note created')
    } catch {
      setStatus('Could not reach the server to create a note.')
    }
  }

  const editNote = (changes, { immediate = false } = {}) => {
    if (!selected) return
    const next = { ...selected, ...changes }
    setSelected(next)
    setNotes((prev) => sortNotes(prev.map((n) => (n._id === next._id ? next : n))))
    setDirty(true)

    if (autoSaveTimer.current) window.clearTimeout(autoSaveTimer.current)
    if (immediate) {
      persistNote(next)
    } else {
      autoSaveTimer.current = window.setTimeout(() => {
        persistNote(next)
      }, 900)
    }
  }

  const saveNote = async () => {
    if (!selected) return
    if (autoSaveTimer.current) window.clearTimeout(autoSaveTimer.current)
    await persistNote(selected)
  }

  const deleteNote = async () => {
    if (!selected || !token) return
    if (autoSaveTimer.current) window.clearTimeout(autoSaveTimer.current)
    try {
      const res = await apiFetch(`/api/notes/${selected._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) return setStatus(data.message || 'Could not delete this note.')
      const rest = notes.filter((n) => n._id !== selected._id)
      setNotes(rest)
      setSelected(rest[0] || null)
      setDirty(false)
      setStatus('Note deleted')
    } catch {
      setStatus('Could not reach the server to delete this note.')
    }
  }

  return (
    <main className="min-h-screen px-5 py-8 md:px-10 lg:px-14">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="font-mono-label text-[#5B3DF0]">STUDY NOTES STUDIO · MONGODB SYNCED</p>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight md:text-6xl">
              Think it. <span className="font-serif-accent font-normal text-[#FF6A2B]">Keep it.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm text-[var(--ink-soft)] sm:text-base">
              Save YouTube video timestamps, roadmap takeaways, and career ideas in color-coded notes.
            </p>
          </div>
          <button
            type="button"
            onClick={createNote}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#0E1220] px-6 text-sm font-bold text-[#D7F36B] shadow-md transition hover:bg-[#FF6A2B] hover:text-white"
          >
            <FilePlus2 size={16} /> New note
          </button>
        </header>

        <div className="grid min-h-[65vh] gap-6 lg:grid-cols-[minmax(280px,0.85fr)_1.55fr]">
          {/* Left Notes List */}
          <aside className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-paper)]">
            <label className="flex h-10 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--paper)] px-3.5">
              <Search size={15} className="text-[var(--ink-soft)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search notes"
                placeholder="Search notes or courses..."
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
            </label>

            {/* Tag filter pills */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {['All', ...TAGS].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(tag)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    activeTag === tag
                      ? 'bg-[#0E1220] text-[#D7F36B]'
                      : 'bg-[var(--paper)] text-[var(--ink-soft)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-2.5">
              {filtered.map((note) => (
                <button
                  key={note._id}
                  type="button"
                  onClick={() => setSelected(note)}
                  className={`w-full cursor-pointer rounded-2xl border p-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-paper)] ${
                    COLOR_CLASS[note.color] || COLOR_CLASS.paper
                  } ${selected?._id === note._id ? 'border-[#FF6A2B] ring-1 ring-[#FF6A2B]' : 'border-black/10'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-extrabold">{note.title || 'Untitled note'}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px] font-bold">
                        {note.tag || 'General'}
                      </span>
                      {note.pinned && <Pin size={13} className="text-[#FF6A2B]" />}
                    </div>
                  </div>
                  <span className="mt-1.5 block line-clamp-2 text-xs opacity-75">
                    {note.content || 'An empty page, ready for an idea.'}
                  </span>
                </button>
              ))}
            </div>

            {!filtered.length && (
              <p className="px-2 py-10 text-center text-sm text-[var(--ink-soft)]">
                {notes.length === 0 ? (status || 'No notes yet. Create one to capture an idea.') : 'No notes match your search or tag filter.'}
              </p>
            )}
          </aside>

          {/* Right Note Editor */}
          <section
            className={`relative flex min-h-[480px] flex-col rounded-3xl border border-[var(--line)] p-6 shadow-[var(--shadow-paper)] md:p-8 ${
              COLOR_CLASS[selected?.color] || COLOR_CLASS.paper
            }`}
          >
            {selected ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Tag size={14} className="opacity-65" />
                    <div className="flex flex-wrap gap-1">
                      {TAGS.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => editNote({ tag }, { immediate: true })}
                          className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                            (selected.tag || 'General') === tag
                              ? 'bg-[#0E1220] text-[#D7F36B]'
                              : 'bg-black/10 opacity-75 hover:opacity-100'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={selected.pinned ? 'Unpin note' : 'Pin note'}
                      onClick={() => editNote({ pinned: !selected.pinned }, { immediate: true })}
                      className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-black/10 ${
                        selected.pinned ? 'text-[#FF6A2B]' : ''
                      }`}
                    >
                      <Pin size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete note"
                      onClick={deleteNote}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-rose-700 hover:bg-black/10"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <input
                  value={selected.title}
                  onChange={(e) => editNote({ title: e.target.value })}
                  aria-label="Note title"
                  className="mt-6 bg-transparent font-display text-3xl font-extrabold outline-none md:text-4xl"
                  placeholder="Name this thought"
                />
                <input
                  value={selected.courseTitle || ''}
                  onChange={(e) => editNote({ courseTitle: e.target.value })}
                  aria-label="Related course or video"
                  className="mt-2 bg-transparent font-mono-label text-[11px] opacity-75 outline-none placeholder:opacity-60"
                  placeholder="Optional: link course or YouTube channel name..."
                />
                <textarea
                  value={selected.content}
                  onChange={(e) => editNote({ content: e.target.value })}
                  aria-label="Note content"
                  placeholder="Write an idea, YouTube video timestamp, or your next career step…"
                  className="mt-4 min-h-64 flex-1 resize-none bg-transparent text-base leading-7 outline-none placeholder:opacity-55"
                />

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4">
                  <div className="flex gap-2" aria-label="Note color">
                    {COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        aria-label={`Set ${color} note color`}
                        onClick={() => editNote({ color }, { immediate: true })}
                        className={`h-6 w-6 cursor-pointer rounded-full border border-black/20 ${COLOR_CLASS[color]} ${
                          selected.color === color ? 'ring-2 ring-[#FF6A2B] ring-offset-2' : ''
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-xs font-medium">
                    <span className="opacity-75">{saving ? 'Saving…' : dirty ? 'Unsaved changes…' : status || 'Synced with MongoDB'}</span>
                    <button
                      type="button"
                      onClick={saveNote}
                      disabled={saving}
                      className="cursor-pointer rounded-full bg-[#0E1220] px-5 py-2 font-bold text-[#D7F36B] transition hover:bg-[#FF6A2B] hover:text-white disabled:opacity-50"
                    >
                      Save note
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="m-auto text-center">
                <Archive className="mx-auto h-10 w-10 text-[#FF6A2B]" />
                <h2 className="mt-4 font-display text-2xl font-extrabold">Your study desk is clear.</h2>
                <p className="mt-2 text-sm opacity-75">
                  Create a note to capture YouTube takeaways, links, and career plans.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
