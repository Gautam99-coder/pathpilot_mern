import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import UserNavbar from '../../components/user/UserNavbar'
import UserFooter from '../../components/user/UserFooter'

export default function UserEditPath() {
  const navigate = useNavigate();

  const [status, setStatus] = useState("LIVE");
  const [showToast, setShowToast] = useState(false);
  const [roadmapImage, setRoadmapImage] = useState(null);

  const [phases, setPhases] = useState([
    {
      title: "HTML & CSS Foundations",
      weeks: "2 Weeks",
      summary: "Basic structure and styling of web pages.",
      image: null,
      quiz: [
        {
          question: "",
          options: ["", "", "", ""],
          answer: ""
        }
      ]
    }
  ]);

  const addPhase = () => {
    setPhases([
      ...phases,
      {
        title: "",
        weeks: "",
        summary: "",
        image: null,
        quiz: [{ question: "", options: ["", "", "", ""], answer: "" }]
      }
    ]);
  };

  const removePhase = (index) => {
    setPhases(phases.filter((_, i) => i !== index));
  };

  const handleChange = (index, field, value) => {
    const updated = [...phases];
    updated[index][field] = value;
    setPhases(updated);
  };

  const handlePhaseImage = (index, file) => {
    const updated = [...phases];
    updated[index].image = file;
    setPhases(updated);
  };

  const addQuiz = (pIndex) => {
    const updated = [...phases];
    updated[pIndex].quiz.push({ question: "", options: ["", "", "", ""], answer: "" });
    setPhases(updated);
  };

  const handleQuizChange = (pIndex, qIndex, field, value) => {
    const updated = [...phases];
    updated[pIndex].quiz[qIndex][field] = value;
    setPhases(updated);
  };

  const handleOptionChange = (pIndex, qIndex, oIndex, value) => {
    const updated = [...phases];
    updated[pIndex].quiz[qIndex].options[oIndex] = value;
    setPhases(updated);
  };

  const removeQuiz = (pIndex, qIndex) => {
    const updated = [...phases];
    updated[pIndex].quiz.splice(qIndex, 1);
    setPhases(updated);
  };

  const handleUpdate = () => {
    console.log({ roadmapImage, phases, status });
    setShowToast(true);
    setTimeout(() => navigate("/workspace/career-mgmt"), 1800);
  };

  const badgeColor =
    status === "LIVE"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : status === "DRAFT"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-slate-100 text-slate-600 border-slate-200";

  return (
    <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)]">
      <UserNavbar />
      <div className="flex-1">
        <header className="border-b border-[var(--page-border)] bg-[var(--page-card)] px-6 py-5 sm:px-10">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
            <div>
              <p className="editorial-kicker">Workspace / Edit Roadmap</p>
              <h1 className="mt-1 font-heading text-2xl font-semibold">Frontend Developer Masterclass</h1>
            </div>

            <div className="flex items-center gap-3">
              <span className={`rounded-md border px-3 py-1 text-xs font-bold ${badgeColor}`}>
                {status}
              </span>
              <Link to="/workspace/career-mgmt" className="btn-secondary py-2">Cancel</Link>
              <button type="button" onClick={handleUpdate} className="btn-primary py-2">
                <span className="material-icons-round text-sm">save</span>
                Update
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-5xl space-y-8 px-6 py-8 sm:px-10">
          <section className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-8">
            <h2 className="mb-5 font-heading text-xl font-semibold">General Details</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <input defaultValue="Frontend Developer Masterclass" className="input-modern" />
              <input defaultValue="4 Months" className="input-modern" />
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-modern font-semibold">
                <option value="LIVE">LIVE</option>
                <option value="DRAFT">DRAFT</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
              <input defaultValue="Web Development" className="input-modern" />
              <textarea defaultValue="Master frontend..." className="input-modern md:col-span-2" rows="3" />
              <input type="file" accept="image/*" onChange={(e) => setRoadmapImage(e.target.files[0])} className="md:col-span-2 text-sm" />
            </div>
          </section>

          <section className="space-y-5">
            <h2 className="font-heading text-xl font-semibold">Learning Phases</h2>
            {phases.map((phase, index) => (
              <div key={index} className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <h3 className="font-heading text-lg font-semibold">Phase {index + 1}</h3>
                  </div>
                  <button type="button" onClick={() => removePhase(index)} className="text-rose-500 hover:text-rose-700">
                    <span className="material-icons-round">delete</span>
                  </button>
                </div>

                <div className="space-y-3">
                  <input value={phase.title} onChange={(e) => handleChange(index, "title", e.target.value)} placeholder="Phase Title" className="input-modern" />
                  <input value={phase.weeks} onChange={(e) => handleChange(index, "weeks", e.target.value)} placeholder="Duration" className="input-modern" />
                  <textarea value={phase.summary} onChange={(e) => handleChange(index, "summary", e.target.value)} placeholder="Description..." className="input-modern" />
                  <input type="file" accept="image/*" onChange={(e) => handlePhaseImage(index, e.target.files[0])} className="text-sm" />

                  <div className="rounded-lg border border-[var(--page-border)] bg-[var(--page-muted)] p-4">
                    <h4 className="mb-3 text-sm font-semibold">Quiz Questions</h4>
                    {phase.quiz.map((q, qIndex) => (
                      <div key={qIndex} className="mb-4 space-y-2 border-b border-[var(--page-border)] pb-4 last:border-0">
                        <input placeholder="Question" className="input-modern" value={q.question} onChange={(e) => handleQuizChange(index, qIndex, "question", e.target.value)} />
                        {q.options.map((opt, oIndex) => (
                          <input key={oIndex} placeholder={`Option ${oIndex + 1}`} className="input-modern" value={opt} onChange={(e) => handleOptionChange(index, qIndex, oIndex, e.target.value)} />
                        ))}
                        <input placeholder="Correct Answer" className="input-modern" value={q.answer} onChange={(e) => handleQuizChange(index, qIndex, "answer", e.target.value)} />
                        <button type="button" onClick={() => removeQuiz(index, qIndex)} className="text-xs font-semibold text-rose-600 hover:underline">Delete question</button>
                      </div>
                    ))}
                    <button type="button" onClick={() => addQuiz(index)} className="text-xs font-semibold text-primary hover:underline">+ Add Question</button>
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addPhase}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--page-border)] py-5 text-sm font-semibold text-[var(--page-subtle)] transition hover:border-primary hover:text-primary"
            >
              <span className="material-icons-round">add</span>
              Add New Phase
            </button>
          </section>
        </main>
      </div>
      <UserFooter />

      {showToast && (
        <div className="fixed bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-lg bg-[#0d1221] px-5 py-3 text-sm font-semibold text-white shadow-lg">
          <span className="material-icons-round text-emerald-400">check_circle</span>
          Saved successfully
        </div>
      )}
    </div>
  );
}
