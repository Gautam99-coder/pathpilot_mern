import { apiFetch } from '@/api';
import { useSearchParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import PathPilotLoader from "../../components/shared/PathPilotLoader";
import UserNavbar from '../../components/user/UserNavbar';
import UserFooter from '../../components/user/UserFooter';
import { getYouTubeEmbedUrl, getYouTubePosterUrl, getYouTubeId } from '../../utils/youtube';

export default function ModulePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const title = searchParams.get("title") || "Course";
  const pathId = searchParams.get("pathId");
  const phaseIndex = parseInt(searchParams.get("phaseIndex") || "0", 10);

  const [course, setCourse] = useState(null);
  const [completedPhases, setCompletedPhases] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(pathId));
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!pathId) return;
    const token = localStorage.getItem('token');
    const fetchCourseAndProgress = async () => {
      try {
        const [pathRes, progRes] = await Promise.all([
          apiFetch(`/api/paths/${pathId}`),
          token
            ? apiFetch(`/api/user/progress/${pathId}`, {
                headers: { Authorization: `Bearer ${token}` }
              })
            : Promise.resolve(null)
        ]);
        if (pathRes.ok) {
          setCourse(await pathRes.json());
        }
        if (progRes && progRes.ok) {
          const progData = await progRes.json();
          setCompletedPhases(progData.completedPhases || []);
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchCourseAndProgress();
  }, [pathId]);

  const phases = course?.phases || [];
  const phaseData = phases[phaseIndex] || null;
  const completed = completedPhases.some(p => p.toString() === phaseIndex.toString());
  const progressPercent = phases.length ? Math.round((completedPhases.length / phases.length) * 100) : 0;

  const handleToggleComplete = async () => {
    if (completed || updating) return;
    setUpdating(true);
    const token = localStorage.getItem('token');
    try {
      const res = await apiFetch(`/api/user/progress/${pathId}/complete-phase`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ phaseId: phaseIndex.toString(), contentHours: 1 })
      });
      if (res.ok) {
        setCompletedPhases(prev => [...prev, phaseIndex.toString()]);
      }
    } catch (err) {
      console.error(err);
    }
    setUpdating(false);
  };

  if (loading) {
    return <PathPilotLoader label="Preparing your SWAYAM-style week playlist..." />;
  }

  const sectionTitle = phaseData?.title || "Module Section";
  const sectionDesc = phaseData?.description || phaseData?.content || "Review the study materials below.";
  const rawVideo = phaseData?.links?.[0]?.url || phaseData?.videoUrl || '';
  const embedUrl = getYouTubeEmbedUrl(rawVideo);
  const isYoutubeEmbed = Boolean(getYouTubeId(rawVideo));

  return (
    <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)]">
      <UserNavbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[var(--page-border)] pb-6 md:flex-row md:items-end">
          <div>
            <button
              type="button"
              onClick={() => navigate(`/workspace/progress/${pathId}`)}
              className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--page-subtle)] transition hover:text-primary"
            >
              ← Back to {course?.title || title} Progress
            </button>
            <p className="editorial-kicker">
              Week {String(phaseIndex + 1).padStart(2, '0')} of {String(phases.length || 1).padStart(2, '0')} · Video Classroom
            </p>
            <h1 className="mt-1.5 font-heading text-3xl font-semibold sm:text-4xl">
              {sectionTitle}
            </h1>
          </div>

          <div className="w-full max-w-xs">
            <div className="flex items-center justify-between text-xs text-[var(--page-subtle)]">
              <span>Course completion</span>
              <span className="font-bold text-primary">{progressPercent}% ({completedPhases.length}/{phases.length})</span>
            </div>
            <div className="progress-bar mt-2">
              <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_23rem]">
          {/* Left: Video Player + Notes + PDFs + Actions */}
          <div className="space-y-6">
            {isYoutubeEmbed ? (
              <div className="overflow-hidden rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] shadow-[var(--shadow-paper)]">
                <div className="aspect-video w-full bg-[#0d1221]">
                  <iframe
                    key={embedUrl}
                    className="h-full w-full"
                    src={embedUrl}
                    title={sectionTitle}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--page-border)] px-5 py-3.5 text-xs">
                  <span className="text-[var(--page-subtle)]">
                    {phaseData?.links?.[0]?.title || 'Curated YouTube Lesson'}
                  </span>
                  <div className="flex items-center gap-3">
                    <a href={rawVideo} target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">
                      Watch on YouTube ↗
                    </a>
                    <span className="rounded-md bg-sage px-2.5 py-1 font-semibold text-primary">
                      Video Lesson
                    </span>
                  </div>
                </div>
              </div>
            ) : rawVideo ? (
              <a
                href={rawVideo}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-5 font-semibold text-primary transition hover:border-primary"
              >
                <span>Open curated video / reference link</span>
                <span aria-hidden="true">↗</span>
              </a>
            ) : null}

            {/* Stage Completion & Quiz Bar */}
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-5 sm:flex-row sm:items-center">
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  disabled={completed || updating}
                  checked={completed}
                  onChange={handleToggleComplete}
                  className="h-5 w-5 cursor-pointer accent-primary disabled:opacity-50"
                />
                <div>
                  <p className="text-sm font-semibold">
                    {completed ? 'Week Completed ✓' : 'Mark this week as completed'}
                  </p>
                  <p className="text-xs text-[var(--page-subtle)]">
                    Updates your course progress tracker
                  </p>
                </div>
              </label>

              <button
                type="button"
                onClick={() => navigate(`/workspace/quiz?title=${encodeURIComponent(course?.title || title)}&pathId=${pathId}&phaseIndex=${phaseIndex}`)}
                className="btn-primary shrink-0 py-3"
              >
                Take Week {phaseIndex + 1} Quiz →
              </button>
            </div>

            {/* Notes */}
            <section className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
              <p className="editorial-kicker">Week Overview &amp; Notes</p>
              <h2 className="mt-1.5 font-heading text-xl font-semibold">Key concepts covered</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[var(--page-subtle)]">
                {phaseData?.content || sectionDesc}
              </p>
            </section>

            {/* PDF & Study Files */}
            {phaseData?.files?.length > 0 && (
              <section className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
                <p className="editorial-kicker">PDF &amp; Study Materials</p>
                <div className="mt-4 space-y-3">
                  {phaseData.files.map((file, index) => (
                    <a
                      key={`${file.url}-${index}`}
                      href={file.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-lg border border-[var(--page-border)] p-4 transition hover:border-primary hover:bg-[var(--page-muted)]"
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                          <span className="material-icons-round text-xl" aria-hidden="true">picture_as_pdf</span>
                        </span>
                        <div>
                          <p className="text-sm font-semibold">{file.title || 'Study Material (PDF/Docs)'}</p>
                          <p className="text-xs text-[var(--page-subtle)]">Open reference guide</p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-primary">Open ↗</span>
                    </a>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right: SWAYAM-Style Week Playlist with 3D YouTube Poster Cards */}
          <aside className="h-fit space-y-4 lg:sticky lg:top-24">
            <div className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-5">
              <div className="border-b border-[var(--page-border)] pb-3.5">
                <p className="editorial-kicker">SWAYAM-Style Playlist</p>
                <h2 className="mt-1 font-heading text-xl font-semibold">Course Weeks ({phases.length})</h2>
              </div>

              <div className="mt-4 space-y-4">
                {phases.map((phase, idx) => {
                  const isActive = idx === phaseIndex;
                  const isDone = completedPhases.some(p => p.toString() === idx.toString());
                  const weekVideo = phase.links?.[0]?.url || phase.videoUrl || '';
                  const poster = getYouTubePosterUrl(weekVideo);

                  return (
                    <div key={phase._id || idx} className="poster-3d-wrap">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/workspace/module?phase=Phase%20${idx + 1}&title=${encodeURIComponent(course?.title || title)}&pathId=${pathId}&phaseIndex=${idx}`
                          )
                        }
                        className={`poster-3d-card w-full overflow-hidden rounded-xl border text-left transition ${
                          isActive
                            ? 'border-primary ring-2 ring-primary/20 bg-sage/30'
                            : 'border-[var(--page-border)] bg-[var(--page-muted)] hover:border-primary/50'
                        }`}
                      >
                        {poster && (
                          <div className="relative aspect-video w-full overflow-hidden bg-[#0d1221]">
                            <img
                              src={poster}
                              alt={phase.title}
                              className="h-full w-full object-cover"
                              loading="lazy"
                            />
                            <span className="absolute left-2.5 top-2.5 rounded bg-[#0d1221]/85 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                              WEEK {String(idx + 1).padStart(2, '0')}
                            </span>
                            {isDone && (
                              <span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                ✓ Done
                              </span>
                            )}
                            {isActive && (
                              <span className="absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow">
                                <span className="material-icons-round text-base">play_arrow</span>
                              </span>
                            )}
                          </div>
                        )}
                        <div className="p-3.5">
                          <h3 className={`text-sm font-semibold leading-snug ${isActive ? 'text-primary' : ''}`}>
                            {phase.title}
                          </h3>
                          <p className="mt-1 text-[11px] text-[var(--page-subtle)]">
                            {phase.quizzes?.length || 0} quiz questions
                          </p>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </main>

      <UserFooter />
    </div>
  );
}
