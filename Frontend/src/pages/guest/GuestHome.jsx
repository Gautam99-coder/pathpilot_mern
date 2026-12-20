import { apiFetch } from '@/api'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  NotebookPen,
  PlayCircle,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react'
import GuestNavbar from '../../components/guest/GuestNavbar'
import GuestFooter from '../../components/guest/GuestFooter'
import { Skeleton } from '../../components/ui'
import { YouTubeLogo } from '../../components/shared/PlatformIcons'

const STREAM_ACCENTS = [
  'from-[#FF6A2B]/30 to-[#5B3DF0]/30',
  'from-[#1F9D6B]/30 to-[#2838C8]/30',
  'from-[#E0A100]/30 to-[#FF6A2B]/30',
  'from-[#5B3DF0]/30 to-[#D7F36B]/20',
  'from-[#2838C8]/30 to-[#F3A8A0]/30',
  'from-[#F3A8A0]/30 to-[#5B3DF0]/30'
]

const BADGE_TONES = [
  'bg-[#FF6A2B]/15 text-[#FF6A2B]',
  'bg-[#1F9D6B]/15 text-[#1F9D6B]',
  'bg-[#5B3DF0]/15 text-[#5B3DF0]',
  'bg-[#2838C8]/15 text-[#2838C8]',
  'bg-[#D6323A]/15 text-[#D6323A]',
  'bg-[#E0A100]/15 text-[#B47D00]'
]

const RESEARCH_PILLARS = [
  {
    step: '01',
    title: 'Researched from real learner experiences',
    body: 'Our team studies what top students, self-taught devs, and exam rankers actually watch and practice—filtering out clickbait and outdated playlists.',
    tint: 'bg-[#FF6A2B]/10 border-[#FF6A2B]/30',
    iconBg: 'bg-[#FF6A2B] text-white',
    icon: SearchCheck
  },
  {
    step: '02',
    title: 'Every source & creator is credited',
    body: 'Whether a lesson comes from a YouTube educator, MIT OCW, or official docs, we display the creator’s name, face, and direct link—never claiming their work.',
    tint: 'bg-[#5B3DF0]/10 border-[#5B3DF0]/30',
    iconBg: 'bg-[#5B3DF0] text-white',
    icon: Users
  },
  {
    step: '03',
    title: 'Structured into notes, quizzes & careers',
    body: 'Turn scattered free videos into a real career plan with phase-by-phase roadmaps, personal study notes, quizzes, and completion certificates.',
    tint: 'bg-[#D7F36B]/30 border-[#1F9D6B]/30',
    iconBg: 'bg-[#0E1220] text-[#D7F36B]',
    icon: NotebookPen
  }
]

const FREE_FEATURES = [
  'Explore live career roadmaps across all streams',
  'Access verified free YouTube & web resources with creator credits',
  'Personal study notes, progress tracking & phase quizzes',
  'Daily AI Career Discovery & 3D Pilot chat'
]

const PRO_FEATURES = [
  'Everything in Free',
  '8× higher daily AI Discovery (40/day) & Assistant (120/day) powers',
  '25 personalized AI roadmaps/day + Pro Deep Study & Exam Readiness prompts',
  'Test Mode only — ₹199 / 30 days (no real charge)'
]

export default function GuestHome() {
  const [paths, setPaths] = useState([])
  const [categories, setCategories] = useState([])
  const [resources, setResources] = useState([])
  const [stories, setStories] = useState([])
  const [activeCategory, setActiveCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [spotlightIndex, setSpotlightIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const token = localStorage.getItem('token')
  const role = localStorage.getItem('userRole')
  const startTarget = token ? (role === 'admin' ? '/admin/dashboard' : '/workspace/discover') : '/register'
  const plansTarget = token ? '/workspace/plans' : '/register'
  const discordUrl = import.meta.env.VITE_DISCORD_URL || 'https://discord.com'

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([
      apiFetch('/api/paths', { signal: controller.signal }).then((r) => (r.ok ? r.json() : [])),
      apiFetch('/api/career/categories', { signal: controller.signal }).then((r) => (r.ok ? r.json() : [])),
      apiFetch('/api/resources?verificationStatus=verified&limit=12', { signal: controller.signal }).then((r) => (r.ok ? r.json() : { items: [] })),
      apiFetch('/api/stories', { signal: controller.signal }).then((r) => (r.ok ? r.json() : []))
    ])
      .then(([pathData, catData, resData, storyData]) => {
        setPaths(Array.isArray(pathData) ? pathData : [])
        setCategories(Array.isArray(catData) ? catData : [])
        setResources(Array.isArray(resData?.items) ? resData.items : [])
        setStories(Array.isArray(storyData) ? storyData : [])
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [])

  const spotlightItems = useMemo(() => {
    const fromPaths = paths.slice(0, 6).map((p) => {
      const firstLink = p.phases?.[0]?.links?.[0]
      return {
        id: `path-${p._id}`,
        kind: 'Verified Roadmap',
        title: p.title,
        subtitle: p.category || p.stream || 'Career Path',
        description: p.description,
        image: p.image || '',
        url: `/roadmap/${p._id}`,
        external: false,
        isYouTube: (firstLink?.url || '').includes('youtube') || (firstLink?.url || '').includes('youtu.be'),
        extraLabel: firstLink?.title || `${p.phases?.length || 0} stages`
      }
    })
    const fromResources = resources.slice(0, 6).map((r) => ({
      id: `res-${r._id}`,
      kind: r.type === 'video' ? 'Verified Video' : 'Verified Resource',
      title: r.title,
      subtitle: r.stream || r.category,
      description: r.description,
      image: '',
      url: r.url,
      external: true,
      isYouTube: r.type === 'video' || (r.url || '').includes('youtube') || (r.url || '').includes('youtu.be'),
      extraLabel: r.source
    }))
    return [...fromPaths, ...fromResources]
  }, [paths, resources])

  useEffect(() => {
    if (paused || spotlightItems.length <= 1) return undefined
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) return undefined
    const timer = window.setInterval(() => {
      setSpotlightIndex((i) => (i + 1) % spotlightItems.length)
    }, 4500)
    return () => window.clearInterval(timer)
  }, [paused, spotlightItems.length])

  const currentSpotlight = spotlightItems[spotlightIndex % Math.max(spotlightItems.length, 1)] || null

  const filteredPaths = useMemo(() => {
    if (activeCategory === 'All') return paths
    return paths.filter(
      (p) => (p.stream || p.category || '').toLowerCase() === activeCategory.toLowerCase()
    )
  }, [paths, activeCategory])

  const streamGallery = useMemo(() => {
    const sourceList = categories.length ? categories.slice(0, 6) : paths.slice(0, 6)
    return sourceList.map((item, idx) => {
      const catName = item.name || item.category || item.title
      const matchingPath = paths.find(
        (p) =>
          (p.stream || '').toLowerCase() === catName.toLowerCase() ||
          (p.category || '').toLowerCase() === catName.toLowerCase()
      ) || paths[idx]
      return {
        role: catName,
        env: item.description ? item.description.slice(0, 44) : `${matchingPath?.phases?.length || 0} stages · Free`,
        query: catName,
        accent: STREAM_ACCENTS[idx % STREAM_ACCENTS.length],
        img: matchingPath?.image || ''
      }
    })
  }, [categories, paths])

  const platformSources = useMemo(() => {
    const seen = new Set()
    const list = []
    for (const r of resources) {
      const label = r.source || r.title
      if (label && !seen.has(label)) {
        seen.add(label)
        list.push({ name: label, yt: r.type === 'video' || (r.url || '').includes('youtube') })
      }
    }
    return list.length ? list : [{ name: 'Verified Open Resources', yt: false }]
  }, [resources])

  const creditedSources = useMemo(() => {
    return resources.slice(0, 6).map((r, idx) => ({
      id: r._id,
      name: r.title,
      channel: r.source || r.category || 'Verified Source',
      topic: r.stream || r.category || 'Free Learning',
      why: r.description,
      badgeBg: BADGE_TONES[idx % BADGE_TONES.length],
      url: r.url,
      isYouTube: r.type === 'video' || (r.url || '').includes('youtube') || (r.url || '').includes('youtu.be')
    }))
  }, [resources])

  return (
    <div className="cerebral-mesh paper-grain min-h-screen text-[var(--ink)]">
      <GuestNavbar />

      <main>
        {/* 1. CEREBRAL BOLD-TYPOGRAPHIC HERO */}
        <section className="cerebral-dark relative overflow-hidden border-b border-white/10 py-14 md:py-24">
          <div className="relative z-10 mx-auto max-w-[1360px] px-5 md:px-8">
            {/* Top Status & YouTube Credibility Pill */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                <YouTubeLogo className="h-3.5 w-5" />
                <span>YouTube &amp; Free Web Courses</span>
                <span className="text-[#D7F36B]">· 100% Creator-Credited</span>
              </span>
              <span className="font-mono-label inline-flex items-center gap-1.5 rounded-full border border-[#D7F36B]/30 bg-[#D7F36B]/10 px-3.5 py-1.5 text-[10px] text-[#D7F36B]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {loading ? 'SYNCING CATALOG…' : `${paths.length} ROADMAPS · ${resources.length} FREE SOURCES`}
              </span>
            </div>

            {/* Oversized Bold Typographic Headline */}
            <div className="mx-auto mt-8 max-w-5xl text-center">
              <h1 className="hero-heading font-display text-[clamp(2.85rem,7.2vw,6.2rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-white">
                Learn{' '}
                <span className="bg-gradient-to-r from-[#FF6A2B] via-[#F3A8A0] to-[#D7F36B] bg-clip-text text-transparent">
                  anything.
                </span>
                <br />
                Build your career{' '}
                <span className="font-serif-accent font-normal text-[#D7F36B]">for free.</span>
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">
                Everything you want to learn—from <strong className="text-white">Coding, AI &amp; Design</strong> to{' '}
                <strong className="text-white">Medical, CA &amp; UPSC</strong>. Our team researches real learner experiences to collect the best YouTube videos and free websites into one structured workspace—always crediting the original creators.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to={startTarget}
                  className="group inline-flex h-13 items-center justify-center rounded-full bg-[#FF6A2B] px-8 text-sm font-bold text-white shadow-[0_12px_30px_rgba(255,106,43,0.35)] transition hover:-translate-y-0.5 hover:bg-[#E24F12]"
                >
                  Start learning free
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/path-finder"
                  className="inline-flex h-13 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <Compass className="h-4 w-4 text-[#D7F36B]" />
                  Take Path Finder
                </Link>
              </div>
            </div>

            {/* Multi-Color Career Stream Visual Strip (Dynamic from DB) */}
            <div className="mt-14 grid gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
              {loading
                ? Array.from({ length: 6 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-48 rounded-2xl bg-white/10" />
                  ))
                : streamGallery.map((item) => (
                    <Link
                      key={item.role}
                      to={`/career-paths?q=${encodeURIComponent(item.query)}`}
                      className="group cerebral-card relative overflow-hidden rounded-2xl border border-white/15 bg-[#141A2E] text-left"
                    >
                      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${item.accent} opacity-40 transition group-hover:opacity-75`} />
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#0E1220]">
                        {item.img ? (
                          <img
                            src={item.img}
                            alt={item.role}
                            loading="lazy"
                            className="h-full w-full object-cover opacity-85 transition duration-300 group-hover:scale-105 group-hover:opacity-100"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-white/60">
                            <Compass className="h-8 w-8" />
                          </div>
                        )}
                      </div>
                      <div className="relative p-3.5">
                        <p className="truncate font-display text-sm font-bold leading-snug text-white">{item.role}</p>
                        <p className="mt-1 truncate font-mono-label text-[9px] text-white/65">{item.env}</p>
                      </div>
                    </Link>
                  ))}
            </div>
          </div>
        </section>

        {/* 2. INFINITE SOURCE & PLATFORM MARQUEE (Dynamic from DB) */}
        <section className="overflow-hidden border-b border-[var(--line)] bg-[#D7F36B] py-3.5 text-[#0E1220]" aria-label="Curated free platforms">
          <div className="animate-marquee items-center gap-10 whitespace-nowrap">
            {[...platformSources, ...platformSources].map((src, idx) => (
              <div key={`${src.name}-${idx}`} className="inline-flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.12em]">
                {src.yt ? <YouTubeLogo className="h-3.5 w-5" /> : <Sparkles className="h-3.5 w-3.5 text-[#5B3DF0]" />}
                <span>{src.name}</span>
                <span className="opacity-35">•</span>
              </div>
            ))}
          </div>
        </section>

        {/* 3. RESEARCH-BACKED CURATION STORY */}
        <section className="cerebral-grid border-b border-[var(--line)] py-16 md:py-22">
          <div className="mx-auto max-w-[1360px] px-5 md:px-8">
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
              <div>
                <p className="font-mono-label text-[#5B3DF0]">HOW WE CURATE · REAL LEARNER RESEARCH</p>
                <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">
                  Built from real user experiences,{' '}
                  <span className="font-serif-accent font-normal text-[#FF6A2B]">not random links.</span>
                </h2>
              </div>
              <p className="text-sm leading-7 text-[var(--ink-soft)] sm:text-base">
                Instead of overwhelming you with 500 unverified tutorials, our research team tracks which YouTube playlists, official docs, and free portals real students actually use to crack jobs and exams—then turns them into guided courses.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {RESEARCH_PILLARS.map((pillar) => {
                const Icon = pillar.icon
                return (
                  <div
                    key={pillar.step}
                    className={`cerebral-card rounded-3xl border p-7 ${pillar.tint}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${pillar.iconBg}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-display text-3xl font-extrabold opacity-25">{pillar.step}</span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-extrabold text-[var(--ink)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-6 text-[var(--ink-soft)]">
                      {pillar.body}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* 4. CREATORS & VIDEO MENTORS WE CREDIT (WITH PORTRAITS + YOUTUBE LOGO) */}
        <section className="border-b border-[var(--line)] bg-[var(--surface)] py-16 md:py-22">
          <div className="mx-auto max-w-[1360px] px-5 md:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--paper)] px-3 py-1">
                  <YouTubeLogo className="h-3.5 w-5" />
                  <span className="font-mono-label text-[10px] text-[var(--ink)]">CREATOR CREDIT WALL</span>
                </div>
                <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">
                  The teachers behind the videos
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[var(--ink-soft)] sm:text-base">
                  Every video course on PathPilot links back to its original creator. Here are some of the educators whose free lessons power our roadmaps.
                </p>
              </div>
              <Link
                to="/resources"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ink)] px-5 py-2.5 text-xs font-bold text-[var(--ink)] transition hover:bg-[var(--ink)] hover:text-[var(--paper)]"
              >
                Explore all credited sources <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {loading
                ? Array.from({ length: 6 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-52 rounded-3xl" />
                  ))
                : creditedSources.map((creator) => (
                    <a
                      key={creator.id}
                      href={creator.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group cerebral-card flex flex-col justify-between rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-6 hover:border-[#FF6A2B]"
                    >
                      <div>
                        <div className="flex items-center gap-4">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
                            {creator.isYouTube ? <YouTubeLogo className="h-4 w-6" /> : <BookOpen className="h-5 w-5 text-[#FF6A2B]" />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate font-display text-lg font-extrabold text-[var(--ink)] group-hover:text-[#FF6A2B]">
                              {creator.name}
                            </h3>
                            <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-soft)]">
                              <span className="truncate">{creator.channel}</span>
                            </div>
                          </div>
                        </div>

                        <span className={`mt-4 inline-block rounded-full px-3 py-1 text-[11px] font-bold ${creator.badgeBg}`}>
                          {creator.topic}
                        </span>
                        <p className="mt-3 line-clamp-3 text-sm leading-6 text-[var(--ink-soft)]">
                          {creator.why}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4 text-xs font-bold text-[var(--ink)]">
                        <span>Full credit to original source</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[var(--ink-soft)] transition group-hover:text-[#FF6A2B]" />
                      </div>
                    </a>
                  ))}
            </div>
          </div>
        </section>

        {/* 5. LIVE COURSE & VIDEO SPOTLIGHT */}
        <section
          className="border-b border-[var(--line)] bg-[var(--paper)] py-16 md:py-20"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="mx-auto max-w-[1360px] px-5 md:px-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono-label text-[#FF6A2B]">CURATED &amp; VERIFIED SPOTLIGHT</p>
                <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
                  Trending roadmaps &amp; video lessons
                </h2>
              </div>

              {spotlightItems.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous spotlight"
                    onClick={() => setSpotlightIndex((i) => (i - 1 + spotlightItems.length) % spotlightItems.length)}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] transition hover:border-[#FF6A2B]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next spotlight"
                    onClick={() => setSpotlightIndex((i) => (i + 1) % spotlightItems.length)}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] transition hover:border-[#FF6A2B]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {loading ? (
              <Skeleton className="h-72 w-full rounded-3xl" />
            ) : currentSpotlight ? (
              <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
                <div
                  key={currentSpotlight.id}
                  className="route-transition flex flex-col justify-between overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-paper)] md:flex-row"
                >
                  <div className="relative flex min-h-[240px] items-center justify-center bg-[#0B0F1D] md:w-5/12">
                    {currentSpotlight.image ? (
                      <img src={currentSpotlight.image} alt={currentSpotlight.title} className="h-full w-full object-cover opacity-90" />
                    ) : (
                      <div className="flex flex-col items-center gap-3 p-6 text-center text-white">
                        {currentSpotlight.isYouTube ? <YouTubeLogo className="h-10 w-14" /> : <PlayCircle className="h-12 w-12 text-[#FF6A2B]" strokeWidth={1.5} />}
                        <span className="font-mono-label text-[10px] text-white/75">{currentSpotlight.extraLabel}</span>
                      </div>
                    )}
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#0E1220]/85 px-3 py-1 text-[10px] font-bold text-[#D7F36B] backdrop-blur-sm">
                      <ShieldCheck className="h-3 w-3" /> Verified Source
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                    <div>
                      <div className="flex items-center gap-2">
                        {currentSpotlight.isYouTube && <YouTubeLogo className="h-3.5 w-5" />}
                        <p className="font-mono-label text-[10px] text-[#5B3DF0]">
                          {currentSpotlight.kind} · {currentSpotlight.subtitle}
                        </p>
                      </div>
                      <h3 className="mt-2.5 font-display text-2xl font-extrabold text-[var(--ink)]">
                        {currentSpotlight.title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">
                        {currentSpotlight.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
                      <span className="text-xs text-[var(--ink-soft)]">
                        Credited source: <strong className="text-[var(--ink)]">{currentSpotlight.extraLabel}</strong>
                      </span>
                      {currentSpotlight.external ? (
                        <a
                          href={currentSpotlight.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6A2B] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#E24F12]"
                        >
                          Watch / Open <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <Link
                          to={currentSpotlight.url}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#0E1220] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#FF6A2B]"
                        >
                          Open roadmap <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                {/* Clickable Queue */}
                <div className="flex flex-col divide-y divide-[var(--line)] overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)]">
                  {spotlightItems.slice(0, 5).map((item, idx) => {
                    const isCurrent = spotlightIndex % spotlightItems.length === idx
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSpotlightIndex(idx)}
                        className={`flex cursor-pointer items-center justify-between gap-3 px-5 py-3.5 text-left transition ${
                          isCurrent ? 'bg-[#FF6A2B]/10' : 'hover:bg-[var(--paper)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-mono-label text-[10px] text-[#5B3DF0]">{item.subtitle}</p>
                          <p className="truncate text-sm font-bold text-[var(--ink)]">{item.title}</p>
                        </div>
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${isCurrent ? 'bg-[#FF6A2B]' : 'bg-[var(--line)]'}`} />
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* 6. LIVE MULTI-STREAM ROADMAPS FROM MONGODB */}
        <section className="border-b border-[var(--line)] bg-[var(--surface)] py-16 md:py-22">
          <div className="mx-auto max-w-[1360px] px-5 md:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono-label text-[#FF6A2B]">ALL CAREER STREAMS</p>
                <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">
                  Pick a field. Start today.
                </h2>
              </div>
              <Link to="/career-paths" className="text-sm font-bold text-[#5B3DF0] hover:underline">
                View all roadmaps ({paths.length}) →
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {['All', ...categories.map((c) => c.name)].map((catName) => (
                <button
                  key={catName}
                  type="button"
                  onClick={() => setActiveCategory(catName)}
                  className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs font-bold transition ${
                    activeCategory === catName
                      ? 'border-[#0E1220] bg-[#0E1220] text-white'
                      : 'border-[var(--line)] bg-[var(--paper)] text-[var(--ink-soft)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                  }`}
                >
                  {catName}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-64 rounded-3xl" />)}
              </div>
            ) : (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredPaths.slice(0, 9).map((p) => (
                  <Link
                    key={p._id}
                    to={`/roadmap/${p._id}`}
                    className="group cerebral-card overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--paper)] hover:border-[#FF6A2B]"
                  >
                    {p.image && (
                      <div className="aspect-[16/9] overflow-hidden bg-[var(--paper-2)]">
                        <img src={p.image} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-label text-[10px] text-[#5B3DF0]">
                          {p.category || p.stream}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--ink-soft)]">
                          <BookOpen className="h-3 w-3 text-[#FF6A2B]" /> {p.phases?.length || 0} phases
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-extrabold text-[var(--ink)] group-hover:text-[#FF6A2B]">
                        {p.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm text-[var(--ink-soft)]">{p.description}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 6B. DYNAMIC LEARNER STORIES FROM DATABASE */}
        <section className="cerebral-grid border-b border-[var(--line)] bg-[var(--paper)] py-16 md:py-20">
          <div className="mx-auto max-w-[1360px] px-5 md:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono-label text-[#FF6A2B]">LEARNER STORIES · REAL EXPERIENCES</p>
                <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">
                  How students use <span className="font-serif-accent font-normal text-[#5B3DF0]">PathPilot.</span>
                </h2>
              </div>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ink)] px-5 py-2.5 text-xs font-bold text-[var(--ink)] transition hover:bg-[var(--ink)] hover:text-[var(--paper)]"
              >
                Share your story <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-56 rounded-3xl" />)}
              </div>
            ) : stories.length === 0 ? (
              <div className="mt-8 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--ink-soft)]">
                No learner stories published yet.
              </div>
            ) : (
              <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                {stories.map((story) => (
                  <article
                    key={story._id}
                    className="cerebral-card flex flex-col justify-between rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-paper)]"
                  >
                    <div>
                      <span className="inline-block rounded-full bg-[#FF6A2B]/12 px-3 py-1 font-mono-label text-[10px] font-bold text-[#FF6A2B]">
                        {story.stream}
                      </span>
                      <p className="mt-4 text-sm leading-6 text-[var(--ink)]">
                        “{story.quote}”
                      </p>
                    </div>
                    <div className="mt-5 border-t border-[var(--line)] pt-4">
                      <p className="font-display text-sm font-extrabold text-[var(--ink)]">{story.name}</p>
                      <p className="mt-0.5 text-xs text-[var(--ink-soft)]">{story.role}</p>
                      {story.outcome && (
                        <span className="mt-2 inline-block rounded-full bg-[#D7F36B]/50 px-2.5 py-0.5 text-[10px] font-bold text-[#0E1220]">
                          {story.outcome}
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 7. SUBSCRIPTION PLANS (TEST MODE) */}
        <section id="pricing" className="cerebral-mesh border-b border-[var(--line)] py-16 md:py-20">
          <div className="mx-auto max-w-[1040px] px-5 md:px-8">
            <div className="text-center">
              <p className="font-mono-label text-[#5B3DF0]">PLANS · TEST MODE</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">
                Free courses for everyone
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-[var(--ink-soft)]">
                Every roadmap, note studio, and video link is free. Pro unlocks extra AI discovery powers in Razorpay Test Mode.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <div className="cerebral-card flex flex-col justify-between rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-8">
                <div>
                  <h3 className="font-display text-2xl font-extrabold">Free</h3>
                  <p className="mt-2 font-display text-4xl font-extrabold">₹0 <span className="text-sm font-normal text-[var(--ink-soft)]">/ forever</span></p>
                  <ul className="mt-6 space-y-3 text-sm">
                    {FREE_FEATURES.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link to={startTarget} className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-full border border-[var(--ink)] text-sm font-bold text-[var(--ink)] transition hover:bg-[var(--ink)] hover:text-[var(--paper)]">
                  Start free
                </Link>
              </div>

              <div className="cerebral-card cerebral-dark relative flex flex-col justify-between rounded-3xl border-2 border-[#FF6A2B] p-8 text-white">
                <span className="font-mono-label absolute -top-3 right-6 rounded-full bg-[#D7F36B] px-3.5 py-0.5 text-[10px] font-bold text-[#0E1220]">
                  TEST MODE
                </span>
                <div>
                  <h3 className="font-display text-2xl font-extrabold">Pro Studio</h3>
                  <p className="mt-2 font-display text-4xl font-extrabold">₹199 <span className="text-sm font-normal text-white/60">/ 30 days (test)</span></p>
                  <ul className="mt-6 space-y-3 text-sm text-white/85">
                    {PRO_FEATURES.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#D7F36B]" /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link to={plansTarget} className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#FF6A2B] text-sm font-bold text-white transition hover:bg-[#E24F12]">
                  Try Pro (Test Mode) →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 8. DISCORD COMMUNITY */}
        <section className="bg-[var(--surface)] py-14">
          <div className="mx-auto max-w-[1040px] px-5 md:px-8">
            <div className="cerebral-dark flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/10 p-8 text-white sm:flex-row sm:items-center md:px-10">
              <div>
                <p className="font-mono-label text-[#D7F36B]">COMMUNITY · LEARN TOGETHER</p>
                <h2 className="mt-1.5 font-display text-2xl font-extrabold sm:text-3xl">
                  Discuss courses &amp; share your favorite creators
                </h2>
                <p className="mt-1.5 max-w-lg text-sm text-white/75">
                  Recommend a YouTube playlist, ask roadmap doubts, and study alongside learners across every stream.
                </p>
              </div>
              <a
                href={discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#5865F2] px-6 text-sm font-bold text-white transition hover:bg-[#4752C4]"
              >
                Join Discord →
              </a>
            </div>
          </div>
        </section>
      </main>

      <GuestFooter />
    </div>
  )
}
