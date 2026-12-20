import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import UserNavbar from '../../components/user/UserNavbar'
import UserFooter from '../../components/user/UserFooter'

export default function EnrollPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(location.search);
  const title = queryParams.get("title") || "New Career Path";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [errors, setErrors] = useState({});
  const [enrolled, setEnrolled] = useState(false);

  const validateForm = () => {
    let newErrors = {};
    let isValid = true;

    if (!form.name.trim()) {
      newErrors.name = "Full name is required";
      isValid = false;
    }

    const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;
    if (!form.email.trim()) {
      newErrors.email = "Email is required";
      isValid = false;
    } else if (!form.email.match(emailPattern)) {
      newErrors.email = "Enter valid email address";
      isValid = false;
    }

    const phonePattern = /^[0-9]{10}$/;
    if (form.phone && !form.phone.match(phonePattern)) {
      newErrors.phone = "Enter a valid 10-digit phone number";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      setEnrolled(true);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--page-fg)]">
      <UserNavbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8">
        <div className="rounded-2xl border border-[var(--page-border)] bg-[var(--page-card)] p-6 sm:p-10">
          <p className="editorial-kicker">Course Enrollment</p>
          <h1 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">
            Enroll in Course
          </h1>
          <p className="mt-2 text-sm text-[var(--page-subtle)]">
            Complete your enrollment to start your structured learning journey.
          </p>

          <div className="mt-7 rounded-xl border border-primary/20 bg-sage/50 p-5">
            <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
              Selected Career Path
            </span>
            <h2 className="mt-1 font-heading text-2xl font-semibold">
              {title}
            </h2>
          </div>

          {enrolled ? (
            <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center" role="status">
              <span className="material-icons-round text-4xl text-emerald-600">check_circle</span>
              <p className="mt-2 font-heading text-xl font-semibold text-emerald-950">Enrollment confirmed!</p>
              <button type="button" onClick={() => navigate('/workspace/career-mgmt')} className="btn-primary mt-5">
                Go to My Roadmaps →
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-6" noValidate>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-modern"
                    placeholder="Your full name"
                  />
                  {errors.name && <span className="mt-1.5 block text-xs font-medium text-rose-600">{errors.name}</span>}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[var(--page-subtle)]">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="input-modern"
                    placeholder="10-digit phone number"
                  />
                  {errors.phone && <span className="mt-1.5 block text-xs font-medium text-rose-600">{errors.phone}</span>}
                </div>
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
                  placeholder="you@example.com"
                />
                {errors.email && <span className="mt-1.5 block text-xs font-medium text-rose-600">{errors.email}</span>}
              </div>

              <div className="flex flex-col gap-3 pt-4 sm:flex-row">
                <button type="submit" className="btn-primary flex-1 py-3.5">
                  Confirm Enrollment →
                </button>
                <button type="button" onClick={() => navigate(-1)} className="btn-secondary px-8 py-3.5">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
      <UserFooter />
    </div>
  );
}
