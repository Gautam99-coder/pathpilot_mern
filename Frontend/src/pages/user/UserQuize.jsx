import { apiFetch } from '@/api';
import { useSearchParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import PathPilotLoader from "../../components/shared/PathPilotLoader";
import UserNavbar from '../../components/user/UserNavbar'
import UserFooter from '../../components/user/UserFooter'

export default function UserQuiz() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const pathId = searchParams.get("pathId");
  const phaseIndex = parseInt(searchParams.get("phaseIndex") || "0");
  const title = searchParams.get("title") || "Course";

  const [questions, setQuestions] = useState([]);
  const [loadingQ, setLoadingQ] = useState(() => Boolean(pathId));
  const [answers, setAnswers] = useState({});
  const [seconds, setSeconds] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!pathId) return;
    const fetchQuiz = async () => {
      try {
        const res = await apiFetch(`/api/paths/${pathId}`);
        if (res.ok) {
          const data = await res.json();
          const phase = data.phases?.[phaseIndex];
          setQuestions(phase?.quizzes || []);
        }
      } catch (err) { console.error(err); }
      setLoadingQ(false);
    };
    fetchQuiz();
  }, [pathId, phaseIndex]);

  useEffect(() => {
    if (submitted || loadingQ) return;
    const timer = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(timer);
  }, [submitted, loadingQ]);

  const formatTime = () => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}m ${sec < 10 ? "0" : ""}${sec}s`;
  };

  const handleSelect = (qIndex, option) => setAnswers({ ...answers, [qIndex]: option });

  const getCorrectOption = (question) => {
    const answer = question.correctAnswer;
    if (Number.isInteger(answer)) return question.options?.[answer];
    if (typeof answer === 'string' && /^\d+$/.test(answer) && Number(answer) < (question.options?.length || 0)) {
      return question.options[Number(answer)];
    }
    return answer;
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const token = localStorage.getItem('token');
    const correctAnswers = questions.reduce((acc, q, i) => answers[i] === getCorrectOption(q) ? acc + 1 : acc, 0);
    const percentageScore = Math.round((correctAnswers / questions.length) * 100);
    if (pathId) {
      try {
        const res = await apiFetch(`/api/user/progress/${pathId}/quiz`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            phaseIndex: phaseIndex,
            score: percentageScore,
            totalQuestions: questions.length,
            correctAnswers: correctAnswers,
            courseTitle: title
          })
        });

        if (res.ok) {
          await res.json();
        }
      } catch (err) {
        console.error('Error submitting quiz:', err);
      }
    }
    setSubmitting(false);
    setSubmitted(true);
  };

  const score = questions.reduce((acc, q, i) => {
    return answers[i] === getCorrectOption(q) ? acc + 1 : acc;
  }, 0);
  const passed = questions.length > 0 && score >= Math.ceil(questions.length * 0.6);

  if (loadingQ) return <PathPilotLoader label="Preparing your quiz..." />;

  if (!questions.length) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)]">
        <UserNavbar />
        <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <span className="material-icons-round text-5xl text-[var(--page-subtle)]">quiz</span>
          <h1 className="font-heading text-2xl font-semibold">No quiz available for this stage</h1>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">← Go Back</button>
        </main>
        <UserFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)]">
      <UserNavbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8">
        <div className="rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-10">
          {!submitted && (
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--page-subtle)] hover:text-primary"
            >
              ← Back to Lesson
            </button>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--page-border)] pb-5">
            <div>
              <p className="editorial-kicker">Stage {phaseIndex + 1} Knowledge Check</p>
              <h1 className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">{title}</h1>
            </div>
            {!submitted && (
              <div className="rounded-lg border border-[var(--page-border)] bg-[var(--page-muted)] px-4 py-2 font-mono text-xs font-bold text-primary">
                ⏱ {formatTime()}
              </div>
            )}
          </div>

          {!submitted ? (
            <div className="mt-8 space-y-8">
              {questions.map((q, index) => (
                <div key={index} className="border-b border-[var(--page-border)] pb-6 last:border-0">
                  <h2 className="text-base font-semibold leading-6">
                    <span className="mr-2 font-mono text-xs text-clay">{String(index + 1).padStart(2, '0')}.</span>
                    {q.question}
                  </h2>
                  <div className="mt-4 space-y-2.5">
                    {q.options.map((opt, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSelect(index, opt)}
                        className={`w-full rounded-lg border px-4 py-3 text-left text-sm transition ${
                          answers[index] === opt
                            ? "border-primary bg-sage/70 font-semibold text-primary"
                            : "border-[var(--page-border)] hover:border-primary/40 hover:bg-[var(--page-muted)]"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || Object.keys(answers).length < questions.length}
                className="btn-primary w-full py-3.5"
              >
                {submitting ? 'Submitting...' : 'Submit Quiz'} →
              </button>
            </div>
          ) : (
            <div className="py-8 text-center">
              <p className="editorial-kicker">Quiz Complete</p>
              <h2 className="mt-2 font-heading text-4xl font-semibold">
                {score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)
              </h2>
              <p className="mt-2 text-sm text-[var(--page-subtle)]">Completed in {formatTime()}</p>

              {passed ? (
                <div className="mx-auto mt-6 max-w-md rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
                  <p className="font-semibold">You passed this stage!</p>
                  <p className="mt-1 text-xs">Complete all stages with a 60%+ average to unlock your completion certificate.</p>
                </div>
              ) : (
                <div className="mx-auto mt-6 max-w-md rounded-xl border border-rose-200 bg-rose-50 p-5 text-rose-900">
                  <p className="font-semibold">You need at least 60% to pass this stage.</p>
                  <p className="mt-1 text-xs">Review the lesson notes and try again.</p>
                </div>
              )}

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate(`/workspace/progress/${pathId}`)}
                  className="btn-primary"
                >
                  Back to Progress →
                </button>
                {!passed && (
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="btn-secondary"
                  >
                    Retry Quiz
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <UserFooter />
    </div>
  );
}
