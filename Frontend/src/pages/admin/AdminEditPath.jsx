import { apiFetch } from '@/api';
import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    const fetchPath = async () => {
      try {
        const res = await apiFetch(`/api/paths/${id}`);
        if (res.ok) {
          const currentPath = await res.json();
          setRoadmapTitle(currentPath.title || "");
          setDescription(currentPath.description || "");
          setCardImage(currentPath.image || null);
          if (currentPath.phases && currentPath.phases.length > 0) {
            const loadedPhases = currentPath.phases.map((p, idx) => ({
              id: idx + 1,
              title: p.title,
              content: p.content,
              link: p.links?.[0]?.url || p.videoUrl || "",
              file: null,
              quiz: (p.quizzes || []).map(q => ({
                question: q.question,
                options: { A: q.options[0] || '', B: q.options[1] || '', C: q.options[2] || '', D: q.options[3] || '' },
                correct: Number.isInteger(q.correctAnswer)
                  ? ["A", "B", "C", "D"][q.correctAnswer]
                  : Object.entries({ A: q.options[0], B: q.options[1], C: q.options[2], D: q.options[3] }).find(([, option]) => option === q.correctAnswer)?.[0] || ""
              }))
            }));
            setPhases(loadedPhases);
            setNextId(loadedPhases.length + 1);
          }
        }
      } catch (err) { console.error(err); }
    }
    fetchPath();
  }, [id]);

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

  const removePhase = (phaseId) => {
    setPhases((prev) => prev.filter((p) => p.id !== phaseId));
    setIsChanged(true);
  };

  const updatePhase = (phaseId, field, value) => {
    setPhases((prev) => prev.map((p) => (p.id === phaseId ? { ...p, [field]: value } : p)));
    setIsChanged(true);
  };

  const handleFileUpload = (phaseId, file) => {
    setPhases((prev) => prev.map((p) => (p.id === phaseId ? { ...p, file } : p)));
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
        links: p.link ? [{ title: 'Learning resource', url: p.link }] : [],
        quizzes: p.quiz.map(q => ({
          question: q.question,
          options: [q.options.A, q.options.B, q.options.C, q.options.D],
          correctAnswer: q.options[q.correct]
        }))
      }))
    };

    const token = localStorage.getItem('token');

    try {
      const res = await apiFetch(`/api/admin/paths/${id}`, {
        method: 'PUT',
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
            <span className="font-semibold text-primary">Edit Roadmap</span>
          </nav>

          <button type="button" onClick={handlePublish} className="btn-primary py-2">
            Save Changes
          </button>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 p-6 lg:p-10">
          <section className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-8">
            <p className="editorial-kicker">Roadmap Overview</p>
            <h1 className="mt-1 font-heading text-2xl font-semibold">Edit Roadmap Info</h1>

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
                  placeholder="Roadmap Title"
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
                  placeholder="Description"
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
                    placeholder="Learning Content"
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
                </div>

                <div className="rounded-lg border border-[var(--page-border)] bg-[var(--page-muted)] p-5 space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--page-subtle)]">Stage Quiz</h3>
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
          Roadmap Updated Successfully
        </div>
      )}
    </div>
  );
}
