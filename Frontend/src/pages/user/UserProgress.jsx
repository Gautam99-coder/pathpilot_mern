import { apiFetch } from '@/api';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PathPilotLoader from '../../components/shared/PathPilotLoader';
import UserNavbar from '../../components/user/UserNavbar'
import UserFooter from '../../components/user/UserFooter'
import { getYouTubePosterUrl } from '../../utils/youtube';

let razorpayCheckoutPromise;

function RazorpayLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
      <path d="M13.838 2 6.91 10.344h4.116L9.804 22 17.09 11.656h-4.08L13.838 2Z" />
    </svg>
  );
}

const loadRazorpayCheckout = () => {
  if (typeof window === 'undefined') return Promise.reject(new Error('Browser window is not available'));
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (razorpayCheckoutPromise) return razorpayCheckoutPromise;

  razorpayCheckoutPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => reject(new Error('Failed to load Razorpay checkout'));
    document.body.appendChild(script);
  });

  return razorpayCheckoutPromise;
};

const formatInr = value =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(value || 0);

export default function UserProgress() {
  const { id: pathId } = useParams();
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState({ type: '', text: '' });

  const fetchEnrollment = async () => {
    const token = localStorage.getItem('token');
    if (!token || !pathId) {
      setLoading(false);
      return;
    }

    try {
      const res = await apiFetch(`/api/user/progress/${pathId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setEnrollment(data);
      }
    } catch (err) {
      console.error('UserProgress fetch failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollment();
  }, [pathId]);

  const handleDonate = async () => {
    const token = localStorage.getItem('token');
    const enteredAmount = window.prompt('Enter donation amount in INR', '100');

    if (enteredAmount === null) return;

    const parsedAmount = Number(enteredAmount);

    if (!token) {
      setPaymentMessage({ type: 'error', text: 'Please log in again to continue.' });
      return;
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount < 1) {
      setPaymentMessage({ type: 'error', text: 'Enter a valid donation amount of at least INR 1.' });
      return;
    }

    setPaymentLoading(true);
    setPaymentMessage({ type: '', text: '' });

    try {
      const orderRes = await apiFetch(`/api/user/progress/${pathId}/donation/order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ amount: parsedAmount })
      });

      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        throw new Error(orderData.message || 'Unable to start donation payment');
      }

      await loadRazorpayCheckout();

      const razorpay = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'PathPilot',
        description: `Donation for ${orderData.careerPathTitle}`,
        order_id: orderData.orderId,
        method: { upi: true, card: true, netbanking: true, wallet: true },
        config: {
          display: {
            blocks: {
              upi: { name: 'Pay via UPI', instruments: [{ method: 'upi' }] },
              cards: { name: 'Pay via Cards', instruments: [{ method: 'card' }] },
              banks: { name: 'Netbanking', instruments: [{ method: 'netbanking' }] },
              wallets: { name: 'Wallets', instruments: [{ method: 'wallet' }] }
            },
            sequence: ['block.upi', 'block.cards', 'block.banks', 'block.wallets'],
            preferences: { show_default_blocks: true }
          }
        },
        handler: async response => {
          try {
            setPaymentLoading(true);
            const verifyRes = await apiFetch(`/api/user/progress/${pathId}/donation/verify`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
              },
              body: JSON.stringify(response)
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(verifyData.message || 'Payment verification failed');
            }

            setPaymentMessage({
              type: 'success',
              text: `Donation successful. Thank you for supporting this path with ${formatInr(parsedAmount)}.`
            });
            await fetchEnrollment();
          } catch (error) {
            setPaymentMessage({ type: 'error', text: error.message });
          } finally {
            setPaymentLoading(false);
          }
        },
        modal: { ondismiss: () => setPaymentLoading(false) },
        prefill: {
          name: orderData.user?.name || '',
          email: orderData.user?.email || '',
          contact: orderData.user?.phone || ''
        },
        notes: { pathId, careerPath: orderData.careerPathTitle },
        theme: { color: '#5b3df5' }
      });

      razorpay.open();
      setPaymentLoading(false);
    } catch (error) {
      setPaymentMessage({ type: 'error', text: error.message });
      setPaymentLoading(false);
    }
  };

  if (loading) return <PathPilotLoader label="Preparing your learning journey..." />;

  if (!enrollment) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)]">
        <UserNavbar />
        <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <span className="material-icons-round text-5xl text-[var(--page-subtle)]">alt_route</span>
          <h1 className="font-heading text-2xl font-semibold">No enrollment found</h1>
          <p className="text-sm text-[var(--page-subtle)]">Enroll in this career path first to unlock its stages and track progress.</p>
          <Link to="/workspace/career-paths" className="btn-primary mt-2">Browse Courses →</Link>
        </main>
        <UserFooter />
      </div>
    );
  }

  const { path, completedPhases = [], progressPercent = 0, donationSummary } = enrollment;
  const phases = path?.phases || [];
  const averageQuizScore = enrollment.quizScores?.length
    ? Math.round(enrollment.quizScores.reduce((sum, quiz) => sum + quiz.score, 0) / enrollment.quizScores.length)
    : 0;
  const certificateUnlocked = averageQuizScore >= 60;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)]">
      <UserNavbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 md:px-10 lg:px-12">
        <header className="flex flex-col justify-between gap-6 border-b border-[var(--page-border)] pb-8 md:flex-row md:items-end">
          <div>
            <p className="editorial-kicker">Enrolled Career Path</p>
            <h1 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">{path?.title || 'Your Path'}</h1>
            <p className="mt-2 text-sm text-[var(--page-subtle)]">
              {progressPercent > 0 ? `${Math.round(progressPercent)}% complete — keep going at your own pace.` : 'Enrollment active — begin Stage 01 below.'}
            </p>
          </div>
          <Link to="/workspace/career-mgmt" className="btn-secondary shrink-0">
            ← All My Roadmaps
          </Link>
        </header>

        {/* Progress Ledger */}
        <section className="grid grid-cols-2 divide-y divide-[var(--page-border)] border-b border-[var(--page-border)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="py-5 sm:pr-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">Overall Progress</p>
            <p className="mt-2 font-heading text-3xl font-semibold text-primary">{Math.round(progressPercent)}%</p>
          </div>
          <div className="py-5 sm:px-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">Stages Done</p>
            <p className="mt-2 font-heading text-3xl font-semibold">{completedPhases.length} / {phases.length}</p>
          </div>
          <div className="py-5 sm:px-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">Quiz Average</p>
            <p className="mt-2 font-heading text-3xl font-semibold">{enrollment.quizScores?.length ? `${averageQuizScore}%` : '—'}</p>
          </div>
          <div className="py-5 sm:pl-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">Certificate</p>
            <p className={`mt-2 font-heading text-2xl font-semibold ${enrollment.certificateAwarded || certificateUnlocked ? 'text-emerald-600' : 'text-[var(--page-subtle)]'}`}>
              {enrollment.certificateAwarded ? 'Earned' : certificateUnlocked ? 'Unlocked' : 'Locked'}
            </p>
          </div>
        </section>

        {/* Certificate & Support Banner */}
        <section className="my-8 rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex-1">
              <p className="editorial-kicker">Completion &amp; Recognition</p>
              <h2 className="mt-1.5 font-heading text-xl font-semibold">Certificate Status</h2>
              {enrollment.quizScores?.length ? (
                <>
                  <p className="mt-1.5 text-sm text-[var(--page-subtle)]">
                    Average Quiz Score: <strong className="text-[var(--page-fg)]">{averageQuizScore}%</strong>{' '}
                    {certificateUnlocked ? '— You qualify for your completion certificate.' : '— Reach a 60% quiz average to unlock your certificate.'}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {enrollment.quizScores.map((quiz, idx) => (
                      <span
                        key={idx}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${quiz.score >= 60 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}
                      >
                        Stage {quiz.phaseIndex + 1}: {quiz.score}%
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <p className="mt-1.5 text-sm text-[var(--page-subtle)]">
                  Complete the stage quizzes with a 60%+ average to unlock your PDF certificate.
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-[var(--page-subtle)]">
                <span>Total donated: <strong className="text-[var(--page-fg)]">{formatInr(donationSummary?.totalAmount || 0)}</strong></span>
                <span>Contributions: <strong className="text-[var(--page-fg)]">{donationSummary?.totalCount || 0}</strong></span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {certificateUnlocked && (
                <Link
                  to={`/certificate?title=${encodeURIComponent(path?.title || 'Course')}`}
                  className="btn-primary"
                >
                  <span className="material-icons-round text-base">workspace_premium</span>
                  Get Certificate
                </Link>
              )}

              <button
                type="button"
                onClick={handleDonate}
                disabled={paymentLoading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0d1221] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1a2238] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RazorpayLogo />
                {paymentLoading ? 'Processing...' : 'Support Path (Razorpay)'}
              </button>
            </div>
          </div>

          {paymentMessage.text && (
            <div
              className={`mt-5 rounded-lg px-4 py-3 text-sm font-medium ${
                paymentMessage.type === 'success'
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              {paymentMessage.text}
            </div>
          )}
        </section>

        {/* Stages List */}
        <section className="space-y-4">
          <h2 className="font-heading text-2xl font-semibold">Weekly Video Playlist &amp; Stages</h2>
          {phases.map((phase, index) => {
            const done = completedPhases.some(p => p.toString() === index.toString());
            const active = !done && index === completedPhases.length;
            const quizScore = enrollment.quizScores?.find(qs => qs.phaseIndex === index);
            const weekVideo = phase.links?.[0]?.url || phase.videoUrl || '';
            const poster = getYouTubePosterUrl(weekVideo);

            return (
              <div
                key={index}
                className={`poster-3d-wrap ${!done && !active ? 'opacity-65' : ''}`}
              >
                <div className="poster-3d-card flex flex-col gap-5 rounded-xl border border-[var(--page-border)] bg-[var(--page-card)] p-5 sm:flex-row sm:items-center sm:p-6">
                  {poster && (
                    <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-[#0d1221] sm:w-52">
                      <img src={poster} alt={phase.title} className="h-full w-full object-cover" loading="lazy" />
                      <span className="absolute left-2 top-2 rounded bg-[#0d1221]/85 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                        WEEK {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span className={`text-[11px] font-bold uppercase tracking-[0.14em] ${done ? 'text-emerald-600' : active ? 'text-primary' : 'text-[var(--page-subtle)]'}`}>
                          Stage {String(index + 1).padStart(2, '0')} · {done ? 'Completed' : active ? 'In Progress' : 'Locked'}
                        </span>
                        <h3 className="mt-1 font-heading text-xl font-semibold">{phase.title}</h3>
                        <p className="mt-1.5 line-clamp-2 text-sm text-[var(--page-subtle)]">{phase.description || phase.content}</p>
                      </div>

                      {quizScore && (
                        <span className={`rounded-md px-3 py-1 text-xs font-bold ${quizScore.score >= 60 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                          Quiz: {quizScore.score}%
                        </span>
                      )}
                    </div>

                    {(done || active) && (
                      <div className="mt-5 flex flex-col justify-between gap-4 border-t border-[var(--page-border)] pt-4 sm:flex-row sm:items-center">
                        <div className="flex-1 sm:max-w-xs">
                          <div className="progress-bar">
                            <div className="progress-fill" style={{ width: done ? '100%' : '25%' }} />
                          </div>
                          <p className="mt-1.5 text-xs font-medium text-[var(--page-subtle)]">
                            {done ? '100% Complete' : 'Ready to watch & complete'}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                          <Link
                            to={`/workspace/module?phase=Phase%20${index + 1}&title=${encodeURIComponent(path?.title || '')}&pathId=${pathId}&phaseIndex=${index}`}
                            className="btn-primary py-2.5"
                          >
                            {done ? 'Review Lesson' : 'Watch Lesson'} →
                          </Link>
                          <Link
                            to={`/workspace/quiz?pathId=${pathId}&phaseIndex=${index}&title=${encodeURIComponent(path?.title || '')}`}
                            className="btn-secondary py-2.5"
                          >
                            {quizScore ? 'Retake Quiz' : 'Take Quiz'}
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      </main>

      <UserFooter />
    </div>
  );
}
