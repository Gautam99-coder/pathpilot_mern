import { apiFetch } from '@/api';
import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import UserNavbar from "../../components/user/UserNavbar";
import UserFooter from "../../components/user/UserFooter";

export default function UserCareerPath() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [careerPaths, setCareerPaths] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPaths = async () => {
      try {
        const res = await apiFetch('/api/paths');
        const data = await res.json();
        setCareerPaths(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchPaths();
  }, []);

  const categories = useMemo(() => {
    const cats = new Set(careerPaths.map(p => p.category).filter(Boolean));
    return ["All", ...Array.from(cats)];
  }, [careerPaths]);

  const filteredPaths = useMemo(() => {
    return careerPaths.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        (item.category || '').toLowerCase().includes(search.toLowerCase()) ||
        (item.description || '').toLowerCase().includes(search.toLowerCase());
      const matchesCat = selectedCategory === "All" || item.category === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [careerPaths, search, selectedCategory]);

  return (
    <div className="cerebral-grid flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)] antialiased">
      <UserNavbar />

      <header className="cerebral-dark border-b border-white/10 py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-6 md:px-10 lg:px-12">
          <p className="font-mono-label text-[#D7F36B]">CURATED COURSE CATALOG · ALL STREAMS</p>
          <h1 className="hero-heading mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Explore Career <span className="font-serif-accent font-normal text-[#FF6A2B]">Paths.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">
            Choose a team-curated roadmap with structured stages, verified YouTube lessons, study guides, and phase quizzes.
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 md:px-10 lg:px-12">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[var(--page-border)] pb-6 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? "bg-primary text-white"
                    : "border border-[var(--page-border)] bg-[var(--page-card)] text-[var(--page-subtle)] hover:border-primary hover:text-primary"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <label className="flex w-full items-center gap-3 rounded-lg border border-[var(--page-border)] bg-[var(--page-card)] px-4 lg:max-w-sm">
            <span className="material-icons-round text-lg text-[var(--page-subtle)]" aria-hidden="true">search</span>
            <input
              type="text"
              placeholder="Search (Frontend, DevOps, ML...)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none"
            />
          </label>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map(i => (
              <div key={i} className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-5">
                <div className="skeleton h-40 rounded-lg" />
                <div className="skeleton mt-4 h-6 w-2/3" />
                <div className="skeleton mt-2 h-4 w-full" />
              </div>
            ))}
          </div>
        ) : filteredPaths.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPaths.map((item, index) => (
              <Link
                key={item._id || index}
                to={`/workspace/course/${item._id}`}
                className="path-card group flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--page-border)] bg-[var(--page-card)]"
              >
                <div className="relative flex h-44 items-center justify-center overflow-hidden bg-[var(--page-muted)]">
                  <span className="material-icons-round text-4xl text-primary/35">alt_route</span>
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={e => { e.currentTarget.style.display = 'none' }}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-clay">
                        {item.category || 'Course'}
                      </span>
                      <span className="font-mono text-xs text-[var(--page-subtle)]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="mt-2 font-heading text-xl font-semibold group-hover:text-primary">
                      {item.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--page-subtle)]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--page-border)] pt-4 text-xs">
                    <span className="text-[var(--page-subtle)]">
                      {item.phases ? `${item.phases.length} Stages` : '0 Stages'}
                    </span>
                    <span className="font-semibold text-primary">View course →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] px-6 py-16 text-center">
            <span className="material-icons-round text-3xl text-[var(--page-subtle)]">search_off</span>
            <h2 className="mt-3 font-heading text-xl font-semibold">No matching courses</h2>
            <p className="mt-2 text-sm text-[var(--page-subtle)]">
              Try a different keyword or suggest a new course to our team.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button type="button" onClick={() => { setSearch(""); setSelectedCategory("All") }} className="btn-secondary">
                Clear search
              </button>
              <Link to="/workspace/contact" className="btn-primary">Suggest a course</Link>
            </div>
          </div>
        )}
      </main>

      <UserFooter />
    </div>
  );
}
