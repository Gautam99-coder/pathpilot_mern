import { apiFetch } from '@/api';
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";

export default function PathBuilder() {
  const createEmptyPhase = (id) => ({
    id,
    title: "",
    content: "",
    quiz: Array.from({ length: 5 }, () => ({
      question: "",
      options: { A: "", B: "", C: "", D: "" },
      correct: "",
    })),
    link: "",
    file: null,
  });

  const [phases, setPhases] = useState([createEmptyPhase(1)]);
  const [nextId, setNextId] = useState(2);
  const [roadmapTitle, setRoadmapTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isChanged, setIsChanged] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [errors, setErrors] = useState({});
  const [cardImage, setCardImage] = useState(null);
  const [aiTopic, setAiTopic] = useState("");
  const [aiCategory, setAiCategory] = useState("CS");
  const [aiYoutubeUrls, setAiYoutubeUrls] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const navigate = useNavigate();

  const handleGroqGenerate = async () => {
    if (!aiTopic.trim()) {
      setAiError("Enter a topic (e.g., Operating Systems, Generative AI, Cybersecurity).");
      return;
    }
    setAiLoading(true);
    setAiError("");
    try {
      const youtubeLinks = aiYoutubeUrls.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      const res = await apiFetch('/api/admin/paths/generate-ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          topic: aiTopic.trim(),
          category: aiCategory,
          weeksCount: 4,
          youtubeLinks
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not generate course.');

      setRoadmapTitle(data.title || aiTopic.trim());
      setDescription(data.description || "");
      const mappedPhases = (data.phases || []).map((p, idx) => ({
        id: idx + 1,
        title: p.title || `Week ${idx + 1}`,
        content: p.content || "",
        link: p.videoUrl || youtubeLinks[idx] || "",
        suggestedVideoQuery: p.suggestedVideoQuery || p.title || "",
        file: null,
        quiz: (p.quizzes || []).slice(0, 5).map(q => {
          const opts = q.options || ["", "", "", ""];
          const matchIdx = opts.findIndex(o => o === q.correctAnswer);
          return {
            question: q.question || "",
            options: { A: opts[0] || "", B: opts[1] || "", C: opts[2] || "", D: opts[3] || "" },
            correct: matchIdx >= 0 ? ["A", "B", "C", "D"][matchIdx] : "A"
          };
        })
      }));
      if (mappedPhases.length) {
        setPhases(mappedPhases);
        setNextId(mappedPhases.length + 1);
      }
      setIsChanged(true);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleCardImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, cardImage: "Image must be under 2MB" }));
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setCardImage(reader.result);
        setErrors(prev => ({ ...prev, cardImage: "" }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    let newErrors = {};

    if (!roadmapTitle.trim()) newErrors.title = "Roadmap title is required";
    if (!description.trim()) newErrors.description = "Description is required";
    if (!cardImage) newErrors.cardImage = "Card image is required";

    phases.forEach((phase) => {
      if (!phase.title.trim()) newErrors[`phase_${phase.id}_title`] = "Phase title is required";
      if (!phase.content.trim()) newErrors[`phase_${phase.id}_content`] = "Content is required";

      phase.quiz.forEach((q, qIdx) => {
        if (!q.question.trim()) newErrors[`phase_${phase.id}_q_${qIdx}_question`] = "Question is required";
        if (!q.correct) newErrors[`phase_${phase.id}_q_${qIdx}_correct`] = "Select correct option";
        ["A", "B", "C", "D"].forEach((opt) => {
          if (!q.options[opt].trim()) newErrors[`phase_${phase.id}_q_${qIdx}_opt_${opt}`] = `Option ${opt} is required`;
        });
      });
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addPhase = () => {
    setPhases((prev) => [...prev, createEmptyPhase(nextId)]);
    setNextId((prev) => prev + 1);
    setIsChanged(true);
  };

  const removePhase = (id) => {
    setPhases((prev) => prev.filter((p) => p.id !== id));
    setIsChanged(true);
  };

  const updatePhase = (id, field, value) => {
    setPhases((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
    setIsChanged(true);
  };

  const handleFileUpload = (id, file) => {
    setPhases((prev) => prev.map((p) => (p.id === id ? { ...p, file } : p)));
    setIsChanged(true);
  };

  const updateQuiz = (phaseId, qIndex, field, value) => {
    setPhases((prev) =>
      prev.map((p) => {
        if (p.id !== phaseId) return p;
        const updatedQuiz = [...p.quiz];
        if (field === "question") updatedQuiz[qIndex].question = value;
        else if (["A", "B", "C", "D"].includes(field)) updatedQuiz[qIndex].options[field] = value;
        else if (field === "correct") updatedQuiz[qIndex].correct = value;
        return { ...p, quiz: updatedQuiz };
      })
    );
    setIsChanged(true);
  };

  useEffect(() => {
    const handler = (e) => {
      if (isChanged) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isChanged]);

  const handlePublish = async () => {
    if (!validateForm()) return;

    const payload = {
      title: roadmapTitle,
      description: description,
      image: cardImage,
      category: "Course",
      phases: phases.map(p => ({
        title: p.title,
        content: p.content,
        videoUrl: p.link || "",
        quizzes: p.quiz.map(q => ({
          question: q.question,
          options: [q.options.A, q.options.B, q.options.C, q.options.D],
          correctAnswer: q.options[q.correct]
        }))
      }))
    };

    const token = localStorage.getItem('token');

    try {
      const res = await apiFetch('/api/admin/paths', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setShowToast(true);
        setTimeout(() => {
          setShowToast(false);
          setIsChanged(false);
          navigate("/admin/career-paths");
        }, 1500);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] text-[var(--page-fg)]">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[var(--page-border)] bg-[var(--page-card)]/90 px-6 backdrop-blur-md">
          <nav className="flex items-center text-sm text-[var(--page-subtle)]">
            <Link to="/admin/career-paths" className="hover:text-primary">Career Paths</Link>
            <span className="material-icons-round mx-1 text-base">chevron_right</span>
            <span className="font-semibold text-primary">Create Roadmap</span>
          </nav>

          <button type="button" onClick={handlePublish} className="btn-primary py-2">
            Publish Path
          </button>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 p-6 lg:p-10">
          {/* Groq AI SWAYAM Course Generator */}
          <section className="rounded-xl border border-primary/25 bg-[var(--page-card)] p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--page-border)] pb-4">
              <div>
                <p className="editorial-kicker">Groq AI Automation</p>
                <h2 className="mt-1 font-heading text-2xl font-semibold">Generate SWAYAM-Style Course &amp; Quizzes</h2>
                <p className="mt-1 text-xs text-[var(--page-subtle)]">
                  Uses <code>GROQ_API_KEY</code> on the backend to draft a 4-week syllabus and 5 topic quizzes per week.
                </p>
              </div>
              <span className="rounded-md bg-sage px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
                Groq Ready
              </span>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-[1fr_11rem]">
              <input
                type="text"
                value={aiTopic}
                onChange={e => setAiTopic(e.target.value)}
                placeholder="Course topic (e.g., Operating Systems, Machine Learning, Cybersecurity)"
                className="input-modern"
              />
              <select value={aiCategory} onChange={e => setAiCategory(e.target.value)} className="input-modern">
                <option value="CS">CS</option>
                <option value="AI">AI</option>
                <option value="Development">Development</option>
                <option value="Security">Security</option>
                <option value="Cloud">Cloud / MS</option>
                <option value="Data">Data</option>
              </select>
            </div>

            <div className="mt-3">
              <textarea
                rows="2"
                value={aiYoutubeUrls}
                onChange={e => setAiYoutubeUrls(e.target.value)}
                placeholder="Optional: paste up to 4 YouTube video URLs (one per line for Week 1–4)"
                className="input-modern resize-none text-xs"
              />
            </div>

            {aiError && <p role="alert" className="mt-3 text-xs font-medium text-rose-600">{aiError}</p>}

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleGroqGenerate}
                disabled={aiLoading}
                className="btn-primary py-2.5"
              >
                <span className="material-icons-round text-base">auto_awesome</span>
                {aiLoading ? 'Generating with Groq...' : 'Generate with Groq AI'}
              </button>
            </div>
          </section>

          <section className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-8">
            <p className="editorial-kicker">Step 01 · Overview</p>
            <h1 className="mt-1 font-heading text-2xl font-semibold">Roadmap Basic Info</h1>

            <div className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Card Image</label>
                <div className="flex flex-wrap items-center gap-5">
                  {cardImage ? (
                    <img src={cardImage} alt="Preview" className="h-24 w-32 rounded-lg border border-[var(--page-border)] object-cover" />
                  ) : (
                    <div className="flex h-24 w-32 items-center justify-center rounded-lg border border-dashed border-[var(--page-border)] bg-[var(--page-muted)]">
                      <span className="material-icons-round text-[var(--page-subtle)]">image</span>
                    </div>
                  )}
                  <div className="flex-1 min-w-[200px]">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCardImageUpload}
                      className="block w-full text-sm text-[var(--page-subtle)] file:mr-4 file:rounded-lg file:border file:border-[var(--page-border)] file:bg-sage file:px-4 file:py-2 file:text-xs file:font-semibold file:text-primary"
                    />
                    {errors.cardImage && <span className="mt-1 block text-xs text-rose-600">{errors.cardImage}</span>}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Roadmap Title</label>
                <input
                  placeholder="e.g., Full Stack Web Development"
                  className={`input-modern ${errors.title ? 'border-rose-500' : ''}`}
                  value={roadmapTitle}
                  onChange={(e) => {
                    setRoadmapTitle(e.target.value);
                    setIsChanged(true);
                    if (errors.title) setErrors({ ...errors, title: "" });
                  }}
                />
                {errors.title && <span className="mt-1 block text-xs text-rose-600">{errors.title}</span>}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Description</label>
                <textarea
                  placeholder="Describe what learners will master in this path..."
                  rows="3"
                  className={`input-modern resize-none ${errors.description ? 'border-rose-500' : ''}`}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setIsChanged(true);
                    if (errors.description) setErrors({ ...errors, description: "" });
                  }}
                />
                {errors.description && <span className="mt-1 block text-xs text-rose-600">{errors.description}</span>}
              </div>
            </div>
          </section>

          {phases.map((phase, index) => (
            <section key={phase.id} className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-8">
              <div className="mb-5 flex items-center justify-between border-b border-[var(--page-border)] pb-4">
                <h2 className="font-heading text-xl font-semibold">
                  Stage {(index + 1).toString().padStart(2, "0")}
                </h2>
                {phases.length > 1 && (
                  <button type="button" onClick={() => removePhase(phase.id)} className="text-xs font-semibold text-rose-600 hover:underline">
                    Delete Stage
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <input
                    placeholder="Stage Title"
                    className={`input-modern ${errors[`phase_${phase.id}_title`] ? 'border-rose-500' : ''}`}
                    value={phase.title}
                    onChange={(e) => {
                      updatePhase(phase.id, "title", e.target.value);
                      if (errors[`phase_${phase.id}_title`]) {
                        const newErrs = { ...errors };
                        delete newErrs[`phase_${phase.id}_title`];
                        setErrors(newErrs);
                      }
                    }}
                  />
                  {errors[`phase_${phase.id}_title`] && <span className="mt-1 block text-xs text-rose-600">{errors[`phase_${phase.id}_title`]}</span>}
                </div>

                <div>
                  <textarea
                    placeholder="Learning Content & Overview"
                    rows="3"
                    className={`input-modern resize-none ${errors[`phase_${phase.id}_content`] ? 'border-rose-500' : ''}`}
                    value={phase.content}
                    onChange={(e) => {
                      updatePhase(phase.id, "content", e.target.value);
                      if (errors[`phase_${phase.id}_content`]) {
                        const newErrs = { ...errors };
                        delete newErrs[`phase_${phase.id}_content`];
                        setErrors(newErrs);
                      }
                    }}
                  />
                  {errors[`phase_${phase.id}_content`] && <span className="mt-1 block text-xs text-rose-600">{errors[`phase_${phase.id}_content`]}</span>}
                </div>

                <div className="rounded-lg border border-[var(--page-border)] bg-[var(--page-muted)] p-5 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Study Material &amp; Curated Video</h3>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => handleFileUpload(phase.id, e.target.files[0])}
                    className="block w-full text-sm text-[var(--page-subtle)]"
                  />
                  {phase.file && <p className="text-xs font-medium text-emerald-600">Uploaded: {phase.file.name}</p>}
                  <input
                    placeholder="YouTube Video URL"
                    className="input-modern"
                    value={phase.link}
                    onChange={(e) => updatePhase(phase.id, "link", e.target.value)}
                  />
                  {phase.suggestedVideoQuery && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                      <span className="text-[var(--page-subtle)]">
                        AI Video Suggestion: <strong className="text-[var(--page-fg)]">{phase.suggestedVideoQuery}</strong>
                      </span>
                      <a
                        href={`https://www.youtube.com/results?search_query=${encodeURIComponent(phase.suggestedVideoQuery)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-primary hover:underline"
                      >
                        Find Best Video on YouTube ↗
                      </a>
                    </div>
                  )}
                </div>

                <div className="rounded-lg border border-[var(--page-border)] bg-[var(--page-muted)] p-5 space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Stage Quiz (5 Questions)</h3>
                  {phase.quiz.map((q, qIndex) => (
                    <div key={qIndex} className="rounded-lg border border-[var(--page-border)] bg-[var(--page-card)] p-4 space-y-2.5">
                      <input
                        placeholder={`Question ${qIndex + 1}`}
                        className={`input-modern ${errors[`phase_${phase.id}_q_${qIndex}_question`] ? 'border-rose-500' : ''}`}
                        value={q.question}
                        onChange={(e) => {
                          updateQuiz(phase.id, qIndex, "question", e.target.value);
                          if (errors[`phase_${phase.id}_q_${qIndex}_question`]) {
                            const newErrs = { ...errors };
                            delete newErrs[`phase_${phase.id}_q_${qIndex}_question`];
                            setErrors(newErrs);
                          }
                        }}
                      />
                      {errors[`phase_${phase.id}_q_${qIndex}_question`] && <span className="block text-xs text-rose-600">{errors[`phase_${phase.id}_q_${qIndex}_question`]}</span>}

                      {["A", "B", "C", "D"].map((opt) => (
                        <div key={opt}>
                          <div className="flex items-center gap-2.5">
                            <input
                              type="radio"
                              name={`phase-${phase.id}-q-${qIndex}`}
                              checked={q.correct === opt}
                              onChange={() => {
                                updateQuiz(phase.id, qIndex, "correct", opt);
                                if (errors[`phase_${phase.id}_q_${qIndex}_correct`]) {
                                  const newErrs = { ...errors };
                                  delete newErrs[`phase_${phase.id}_q_${qIndex}_correct`];
                                  setErrors(newErrs);
                                }
                              }}
                              className="accent-primary"
                            />
                            <input
                              placeholder={`Option ${opt}`}
                              className={`input-modern py-2 ${errors[`phase_${phase.id}_q_${qIndex}_opt_${opt}`] ? 'border-rose-500' : ''}`}
                              value={q.options[opt]}
                              onChange={(e) => {
                                updateQuiz(phase.id, qIndex, opt, e.target.value);
                                if (errors[`phase_${phase.id}_q_${qIndex}_opt_${opt}`]) {
                                  const newErrs = { ...errors };
                                  delete newErrs[`phase_${phase.id}_q_${qIndex}_opt_${opt}`];
                                  setErrors(newErrs);
                                }
                              }}
                            />
                          </div>
                          {errors[`phase_${phase.id}_q_${qIndex}_opt_${opt}`] && <span className="ml-6 block text-xs text-rose-600">{errors[`phase_${phase.id}_q_${qIndex}_opt_${opt}`]}</span>}
                        </div>
                      ))}
                      {errors[`phase_${phase.id}_q_${qIndex}_correct`] && <span className="block text-xs text-rose-600">{errors[`phase_${phase.id}_q_${qIndex}_correct`]}</span>}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ))}

          <button
            type="button"
            onClick={addPhase}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--page-border)] py-6 text-sm font-semibold text-[var(--page-subtle)] transition hover:border-primary hover:text-primary"
          >
            + Add Stage
          </button>
        </main>
      </div>

      {showToast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 rounded-lg bg-[#0d1221] px-6 py-3 text-sm font-semibold text-white shadow-lg">
          Roadmap Published Successfully
        </div>
      )}
    </div>
  );
}
