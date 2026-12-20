import { apiFetch } from '@/api';
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../../components/shared/AuthLayout'

const OTP_LENGTH = 6

export default function Register() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [step, setStep] = useState(1)
  const [otp, setOtp] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [showPassword, setShowPassword] = useState(false)
  const otpRefs = useRef([])

  useEffect(() => {
    if (seconds <= 0) return undefined
    const timer = window.setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [seconds])

  const requestOtp = async () => {
    setErrors({})
    setLoading(true)
    try {
      const response = await apiFetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.fullName.trim(), email: form.email.trim(), password: form.password })
      })
      const data = await response.json()
      if (!response.ok) {
        setErrors({ form: data.message || 'Could not send the verification code.' })
        return false
      }
      setStep(2)
      setOtp('')
      setSeconds(30)
      window.setTimeout(() => otpRefs.current[0]?.focus(), 0)
      return true
    } catch {
      setErrors({ form: 'Could not connect to PathPilot. Try again.' })
      return false
    } finally {
      setLoading(false)
    }
  }

  const submit = async (event) => {
    event.preventDefault()
    if (step === 1) {
      const validation = {}
      if (!form.fullName.trim()) validation.fullName = 'Enter your full name.'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) validation.email = 'Enter a valid email address.'
      if (form.password.length < 6) validation.password = 'Use at least 6 characters.'
      setErrors(validation)
      if (!Object.keys(validation).length) await requestOtp()
      return
    }

    if (otp.length !== OTP_LENGTH) {
      setErrors({ otp: 'Enter the complete 6-digit code.' })
      return
    }
    setLoading(true)
    setErrors({})
    try {
      const response = await apiFetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email.trim(), otp })
      })
      const data = await response.json()
      if (!response.ok) {
        setErrors({ otp: data.message || 'That code is invalid or expired. Request another code and try again.' })
        return
      }
      localStorage.setItem('token', data.token)
      localStorage.setItem('userName', data.name)
      localStorage.setItem('userEmail', data.email)
      localStorage.setItem('userRole', data.role || 'user')
      window.location.assign('/workspace/home')
    } catch {
      setErrors({ form: 'Could not connect to PathPilot. Try again.' })
    } finally {
      setLoading(false)
    }
  }

  const updateOtp = (index, value) => {
    const digits = value.replace(/\D/g, '')
    if (!digits) {
      setOtp(current => current.slice(0, index) + current.slice(index + 1))
      return
    }
    const next = (otp.slice(0, index) + digits + otp.slice(index + digits.length)).slice(0, OTP_LENGTH)
    setOtp(next)
    otpRefs.current[Math.min(index + digits.length, OTP_LENGTH - 1)]?.focus()
  }

  const pasteOtp = (event) => {
    const digits = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH)
    if (!digits) return
    event.preventDefault()
    setOtp(digits)
    otpRefs.current[Math.min(digits.length, OTP_LENGTH - 1)]?.focus()
  }

  const keyOtp = (event, index) => {
    if (event.key === 'Backspace' && !otp[index] && index > 0) otpRefs.current[index - 1]?.focus()
    if (event.key === 'ArrowLeft' && index > 0) otpRefs.current[index - 1]?.focus()
    if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) otpRefs.current[index + 1]?.focus()
  }

  return (
    <AuthLayout
      heading={step === 1 ? 'Create your account' : 'Verify your email'}
      description={step === 1 ? 'Start building a structured learning path that fits your goals.' : `Enter the 6-digit verification code sent to ${form.email}.`}
      visualHeading="Start building your next chapter."
      visualDescription="Explore career paths, learn through curated videos and PDF guides, and track your quiz progress."
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        {step === 1 ? (
          <>
            <div>
              <label htmlFor="register-name" className="mb-2 block text-sm font-semibold">Full name</label>
              <input
                id="register-name"
                autoComplete="name"
                value={form.fullName}
                onChange={event => setForm({ ...form, fullName: event.target.value })}
                className="auth-input"
                placeholder="Your name"
                aria-invalid={Boolean(errors.fullName)}
              />
              {errors.fullName && <p className="mt-2 text-xs font-medium text-rose-600">{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="register-email" className="mb-2 block text-sm font-semibold">Email address</label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={event => setForm({ ...form, email: event.target.value })}
                className="auth-input"
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && <p className="mt-2 text-xs font-medium text-rose-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="register-password" className="mb-2 block text-sm font-semibold">Password</label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={event => setForm({ ...form, password: event.target.value })}
                  className="auth-input pr-20"
                  placeholder="At least 6 characters"
                  aria-invalid={Boolean(errors.password)}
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
              {errors.password && <p className="mt-2 text-xs font-medium text-rose-600">{errors.password}</p>}
            </div>
          </>
        ) : (
          <>
            <div className="flex justify-center gap-2 sm:gap-3" onPaste={pasteOtp} aria-label="6-digit verification code">
              {Array.from({ length: OTP_LENGTH }, (_, index) => (
                <input
                  key={index}
                  ref={element => { otpRefs.current[index] = element }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? 'one-time-code' : 'off'}
                  maxLength={1}
                  value={otp[index] || ''}
                  onChange={event => updateOtp(index, event.target.value)}
                  onKeyDown={event => keyOtp(event, index)}
                  aria-label={`Digit ${index + 1}`}
                  className="h-12 w-10 rounded-lg border border-[var(--page-border)] bg-[var(--page-muted)] text-center text-lg font-bold outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 sm:h-14 sm:w-12"
                />
              ))}
            </div>
            {errors.otp && <p role="alert" className="text-center text-xs font-medium text-rose-600">{errors.otp}</p>}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <button type="button" onClick={() => { setStep(1); setErrors({}); setOtp('') }} className="font-semibold text-[var(--page-subtle)] hover:text-primary">
                ← Change signup details
              </button>
              <button type="button" disabled={loading || seconds > 0} onClick={requestOtp} className="font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-45">
                {seconds ? `Resend in 0:${String(seconds).padStart(2, '0')}` : 'Resend code'}
              </button>
            </div>
          </>
        )}

        {errors.form && (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {errors.form}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
          {loading ? (step === 1 ? 'Sending code…' : 'Verifying…') : (step === 1 ? 'Create account' : 'Verify email')}
          <span aria-hidden="true">→</span>
        </button>
      </form>

      <p className="mt-7 border-t border-[var(--page-border)] pt-6 text-center text-sm text-[var(--page-subtle)]">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
