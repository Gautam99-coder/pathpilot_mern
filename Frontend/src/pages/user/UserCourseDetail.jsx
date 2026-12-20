import { apiFetch } from '@/api';
import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import UserNavbar from "../../components/user/UserNavbar";
import UserFooter from '../../components/user/UserFooter'
import PathPilotLoader from "../../components/shared/PathPilotLoader";

export default function UserCourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [path, setPath] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPath = async () => {
      try {
        const res = await apiFetch(`/api/paths/${id}`);
        if (res.ok) {
          const data = await res.json();
          setPath(data);
        }
      } catch (err) {
        console.error(err);
      }

      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await apiFetch(`/api/user/progress/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) setIsEnrolled(true);
        } catch { /* A failed progress lookup leaves the course available to view. */ }
      }

      setLoading(false);
    };
    fetchPath();
  }, [id]);

  if (loading) return <PathPilotLoader label="Preparing your learning journey..." />;
  if (!path) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)]">
        <UserNavbar />
        <main className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center px-6 text-center">
          <h1 className="font-heading text-3xl font-semibold">Course not found</h1>
          <Link to="/workspace/career-paths" className="btn-secondary mt-5">Browse courses →</Link>
        </main>
        <UserFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)]">
      <UserNavbar />

      <header className="border-b border-[var(--page-border)] bg-[var(--page-card)]">
        <div className="mx-auto max-w-7xl px-6 py-10 md:px-10 lg:px-12">
          <nav className="mb-5 flex items-center gap-2 text-xs text-[var(--page-subtle)]">
            <Link to="/workspace/home" className="hover:text-primary">Dashboard</Link>
            <span>/</span>
            <Link to="/workspace/career-paths" className="hover:text-primary">Courses</Link>
            <span>/</span>
            <span className="font-semibold text-primary">{path.title}</span>
          </nav>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              {path.image && (
                <img src={path.image} alt={path.title} className="h-24 w-36 shrink-0 rounded-xl border border-[var(--page-border)] object-cover" />
              )}
              <div>
                <p className="editorial-kicker">{path.category || 'Course'} · {path.phases?.length || 0} Stages</p>
                <h1 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">{path.title}</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--page-subtle)]">{path.description}</p>
              </div>
            </div>

            <div className="shrink-0">
              {!isEnrolled ? (
                <button
                  onClick={() => navigate(`/workspace/enroll/${id}?title=${encodeURIComponent(path.title)}`)}
                  className="btn-primary px-7 py-3.5"
                >
                  Enroll Now →
                </button>
              ) : (
                <button
                  onClick={() => navigate(`/workspace/progress/${id}`)}
                  className="btn-primary px-7 py-3.5"
                >
                  Continue Learning →
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 gap-10 px-6 py-10 md:px-10 lg:grid-cols-[1fr_20rem] lg:px-12">
        <section>
          <h2 className="mb-5 font-heading text-2xl font-semibold">Course Curriculum</h2>
          <div className="space-y-4">
            {(path.phases || []).map((phase, index) => (
              <div
                key={index}
                onClick={() => isEnrolled && navigate(`/workspace/progress/${id}`)}
                className={`rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 transition ${
                  isEnrolled ? 'cursor-pointer hover:border-primary/50' : 'opacity-85'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sage font-mono text-xs font-bold text-primary">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <p className="editorial-kicker">Stage {index + 1}</p>
                      <h3 className="mt-1 font-heading text-xl font-semibold">{phase.title}</h3>
                      <p className="mt-2 line-clamp-2 text-sm text-[var(--page-subtle)]">
                        {phase.description || phase.content}
                      </p>
                      {phase.quizzes?.length > 0 && (
                        <p className="mt-3 text-xs font-medium text-[var(--page-subtle)]">
                          {phase.quizzes.length} Quiz Questions
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="material-icons-round text-2xl text-[var(--page-subtle)]">
                    {isEnrolled ? 'lock_open' : 'lock'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="h-fit rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 lg:sticky lg:top-24">
          <p className="editorial-kicker">{isEnrolled ? 'Enrolled' : 'Free Enrollment'}</p>
          <h2 className="mt-2 font-heading text-xl font-semibold">
            {isEnrolled ? 'You are enrolled in this path' : 'Unlock all stages'}
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--page-subtle)]">
            {isEnrolled
              ? 'Open your progress tracker to watch curated lessons, download PDFs, and take stage quizzes.'
              : 'Enroll to track stage completion, access study materials, and earn your certificate.'}
          </p>
          {!isEnrolled ? (
            <button
              onClick={() => navigate(`/workspace/enroll/${id}?title=${encodeURIComponent(path.title)}`)}
              className="btn-primary mt-6 w-full"
            >
              Enroll Now — Free →
            </button>
          ) : (
            <button
              onClick={() => navigate(`/workspace/progress/${id}`)}
              className="btn-primary mt-6 w-full"
            >
              Go to Progress Tracker →
            </button>
          )}
        </aside>
      </main>

      <UserFooter />
    </div>
  );
}
