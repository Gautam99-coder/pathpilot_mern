import { apiFetch } from '@/api';
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../../components/shared/AuthLayout'

const CODE_LENGTH = 6

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [step, setStep] = useState(1)
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const refs = useRef([])

  const token = localStorage.getItem('token')
  const role = localStorage.getItem('userRole')
  const backPath = token ? (role === 'admin' ? '/admin/settings' : '/workspace/settings') : '/login'
  const backLabel = token ? 'Back to settings' : 'Back to sign in'

  useEffect(() => {
    if (seconds <= 0) return undefined
    const timer = window.setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [seconds])

  const sendCode = async (event) => {
    event?.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const response = await apiFetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      })
      const data = await response.json()
      if (!response.ok) {
        setError(data.message || 'Could not send a reset code.')
        return
      }
      setStep(2)
      setOtp('')
      setSeconds(30)
      window.setTimeout(() => refs.current[0]?.focus(), 0)
    } catch {
      setError('Could not connect to PathPilot. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const submitReset = async (event) => {
    event.preventDefault()
    if (otp.length !== CODE_LENGTH) return setError('Enter the complete 6-digit code.')
    if (newPassword.length < 6) return setError('Use a password with at least 6 characters.')
    setLoading(true)
    setError('')
    try {
      const response = await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp, newPassword })
      })
      const data = await response.json()
      if (!response.ok) {
        setError(data.message || 'The code is invalid or expired. Request a new code and try again.')
        return
      }
      setSuccess(true)
    } catch {
      setError('Could not connect to PathPilot. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const changeDigit = (index, value) => {
    const digits = value.replace(/\D/g, '')
    if (!digits) {
      setOtp(current => current.slice(0, index) + current.slice(index + 1))
      return
    }
    setOtp((otp.slice(0, index) + digits + otp.slice(index + digits.length)).slice(0, CODE_LENGTH))
    refs.current[Math.min(index + digits.length, CODE_LENGTH - 1)]?.focus()
  }

  const pasteCode = event => {
    const digits = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH)
    if (!digits) return
    event.preventDefault()
    setOtp(digits)
    refs.current[Math.min(digits.length, CODE_LENGTH - 1)]?.focus()
  }

  return (
    <AuthLayout
      backTo={backPath}
      backLabel={backLabel}
      heading={success ? 'Password updated' : step === 1 ? 'Reset your password' : 'Check your email'}
      description={
        success
          ? 'Your password has been changed. Sign in with your new password.'
          : step === 1
            ? 'We’ll email you a secure 6-digit code to reset your password.'
            : `Enter the code sent to ${email}, then choose a new password.`
      }
      visualHeading="Get back to your learning journey."
      visualDescription="Your enrolled courses, stage progress, and quiz results are preserved and waiting for you."
    >
      {success ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center" role="status">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700" aria-hidden="true">✓</span>
          <p className="mt-4 font-semibold text-emerald-950">Password reset successful</p>
          <Link to="/login" className="btn-primary mt-6 w-full">
            Continue to sign in <span aria-hidden="true">→</span>
          </Link>
        </div>
      ) : step === 1 ? (
        <form onSubmit={sendCode} className="space-y-5" noValidate>
          <div>
            <label htmlFor="reset-email" className="mb-2 block text-sm font-semibold">Email address</label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              className="auth-input"
              placeholder="you@example.com"
            />
          </div>
          {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
            {loading ? 'Sending code…' : 'Send reset code'}
            <span aria-hidden="true">→</span>
          </button>
        </form>
      ) : (
        <form onSubmit={submitReset} className="space-y-5" noValidate>
          <div>
            <div className="mb-2 text-sm font-semibold">6-digit reset code</div>
            <div className="flex justify-between gap-2" onPaste={pasteCode}>
              {Array.from({ length: CODE_LENGTH }, (_, index) => (
                <input
                  key={index}
                  ref={element => { refs.current[index] = element }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? 'one-time-code' : 'off'}
                  maxLength={1}
                  value={otp[index] || ''}
                  onChange={event => changeDigit(index, event.target.value)}
                  onKeyDown={event => { if (event.key === 'Backspace' && !otp[index] && index > 0) refs.current[index - 1]?.focus() }}
                  aria-label={`Code digit ${index + 1}`}
                  className="h-12 w-10 rounded-lg border border-[var(--page-border)] bg-[var(--page-muted)] text-center text-lg font-bold outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 sm:w-12"
                />
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="new-password" className="mb-2 block text-sm font-semibold">New password</label>
            <div className="relative">
              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={event => setNewPassword(event.target.value)}
                className="auth-input pr-20"
                placeholder="At least 6 characters"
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
          </div>

          <div className="flex justify-end">
            <button type="button" disabled={loading || seconds > 0} onClick={() => sendCode()} className="text-xs font-semibold text-primary disabled:opacity-45">
              {seconds ? `Resend in 0:${String(seconds).padStart(2, '0')}` : 'Resend reset code'}
            </button>
          </div>

          {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
            {loading ? 'Updating password…' : 'Set new password'}
            <span aria-hidden="true">→</span>
          </button>
        </form>
      )}

      {!success && (
        <p className="mt-7 border-t border-[var(--page-border)] pt-6 text-center text-sm text-[var(--page-subtle)]">
          Remember your password?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      )}
    </AuthLayout>
  )
}
