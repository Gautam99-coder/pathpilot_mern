import { apiFetch } from '@/api';
import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import UserNavbar from "../../components/user/UserNavbar";
import UserFooter from "../../components/user/UserFooter";

export default function UserEnroll() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: pathId } = useParams();

  const params = new URLSearchParams(location.search);
  const title = params.get("title") || "New Career Path";
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState(() => {
    const name = localStorage.getItem('userName') || ''
    const email = localStorage.getItem('userEmail') || ''
    try {
      const profile = JSON.parse(sessionStorage.getItem('profile') || 'null')
      return { name: profile?.name || name, email: profile?.email || email, phone: profile?.phone || '' }
    } catch { return { name, email, phone: '' } }
  });

  const [errors, setErrors] = useState({});

  const validateForm = () => {
    let err = {};
    let isValid = true;

    if (!form.name.trim()) {
      err.name = "Full name is required";
      isValid = false;
    }

    const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;
    if (!form.email.trim()) {
      err.email = "Email is required";
      isValid = false;
    } else if (!emailPattern.test(form.email)) {
      err.email = "Enter valid email address";
      isValid = false;
    }

    const phonePattern = /^[0-9]{10}$/;
    if (form.phone && form.phone.trim() && !phonePattern.test(form.phone)) {
      err.phone = "Enter valid 10-digit phone number";
      isValid = false;
    }

    setErrors(err);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validateForm()) {
      setLoading(true);
      const token = localStorage.getItem('token');
      const enrollPathId = pathId || params.get('pathId');

      try {
        const res = await apiFetch(`/api/user/enroll/${enrollPathId}`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          navigate(`/workspace/progress/${enrollPathId}`);
        } else {
          const data = await res.json();
          setErrors({ name: data.message });
        }
      } catch {
        setErrors({ name: 'Network error. Please try again.' });
      }
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)]">
      <UserNavbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8">
        <div className="rounded-2xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-10">
          <p className="editorial-kicker">Course Enrollment</p>
          <h1 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">
            Confirm your enrollment
          </h1>
          <p className="mt-2 text-sm text-[var(--page-subtle)]">
            Verify your learner details below to unlock all stages, video lessons, PDFs, and quizzes.
          </p>

          <div className="mt-7 rounded-xl border border-primary/20 bg-sage/50 p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">Selected Career Path</p>
            <h2 className="mt-1 font-heading text-2xl font-semibold">{title}</h2>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">
                Full Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-modern"
                placeholder="Enter your name"
              />
              {errors.name && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.name}</p>}
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-modern"
                placeholder="Enter your email"
              />
              {errors.email && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.email}</p>}
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">
                Phone (Optional)
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-modern"
                placeholder="10-digit phone number"
              />
              {errors.phone && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.phone}</p>}
            </div>

            <div className="flex flex-col gap-3 pt-4 sm:flex-row">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 py-3.5"
              >
                {loading ? 'Enrolling...' : 'Confirm Enrollment'} →
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn-secondary px-8 py-3.5"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </main>

      <UserFooter />
    </div>
  );
}
