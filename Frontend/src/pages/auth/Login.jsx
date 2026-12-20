import { apiFetch } from '@/api';
import { Link } from 'react-router-dom'
import { useState } from 'react'
import AuthLayout from '../../components/shared/AuthLayout'

export default function Login() {
  const [email, setEmail] = useState(() => localStorage.getItem('rememberedEmail') || '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberEmail, setRememberEmail] = useState(() => Boolean(localStorage.getItem('rememberedEmail')))
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    const validation = {}
    if (!email.trim()) validation.email = 'Enter your email address.'
    if (password.length < 6) validation.password = 'Password must be at least 6 characters.'
    setErrors(validation)
    if (Object.keys(validation).length) return

    setLoading(true)
    try {
      const response = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      })
      const data = await response.json()
      if (!response.ok) {
        setErrors({ form: data.message || 'We could not sign you in. Check your details and try again.' })
        return
      }
      localStorage.setItem('token', data.token)
      localStorage.setItem('userName', data.name)
      localStorage.setItem('userEmail', data.email || email.trim())
      localStorage.setItem('userRole', data.role)
      if (rememberEmail) localStorage.setItem('rememberedEmail', email.trim())
      else localStorage.removeItem('rememberedEmail')
      window.location.assign(data.role === 'admin' ? '/admin/dashboard' : '/workspace/home')
    } catch {
      setErrors({ form: 'Could not connect to PathPilot. Check your connection and try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      heading="Welcome back"
      description="Sign in to continue your roadmap, lessons, and quizzes."
      visualHeading="Keep moving toward work that matters."
      backLabel="Back to PathPilot"
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <div>
          <label htmlFor="login-email" className="mb-2 block text-sm font-semibold">Email address</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={event => setEmail(event.target.value)}
            className="auth-input"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
          />
          {errors.email && <p id="login-email-error" className="mt-2 text-xs font-medium text-rose-600">{errors.email}</p>}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor="login-password" className="text-sm font-semibold">Password</label>
            <Link to="/forgot-password" className="text-xs font-semibold text-primary hover:underline">Forgot password?</Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              className="auth-input pr-20"
              placeholder="Enter your password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword(value => !value)}
              className="absolute inset-y-0 right-2.5 my-auto h-8 rounded px-2.5 text-xs font-semibold text-[var(--page-subtle)] hover:text-primary"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.password && <p id="login-password-error" className="mt-2 text-xs font-medium text-rose-600">{errors.password}</p>}
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[var(--page-subtle)]">
          <input
            type="checkbox"
            checked={rememberEmail}
            onChange={event => setRememberEmail(event.target.checked)}
            className="h-4 w-4 rounded border-[var(--page-border)] accent-primary"
          />
          Remember my email on this device
        </label>

        {errors.form && (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {errors.form}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
          {loading ? 'Signing in…' : 'Sign in'}
          <span aria-hidden="true">→</span>
        </button>
      </form>

      <p className="mt-7 border-t border-[var(--page-border)] pt-6 text-center text-sm text-[var(--page-subtle)]">
        New to PathPilot?{' '}
        <Link to="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}
