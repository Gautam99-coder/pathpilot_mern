import { useEffect, useState } from 'react'
import { apiFetch } from '../../api'

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })

export default function UserPlans() {
  const [catalog, setCatalog] = useState(null)
  const [mine, setMine] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token')
      const [catRes, meRes] = await Promise.all([
        apiFetch('/api/subscriptions/plans'),
        apiFetch('/api/subscriptions/me', { headers: { Authorization: `Bearer ${token}` } })
      ])
      if (catRes.ok) setCatalog(await catRes.json())
      if (meRes.ok) setMine(await meRes.json())
    } catch {
      setError('Could not load subscription information.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleCheckout = async () => {
    setBusy(true)
    setError('')
    setMessage('')

    try {
      const token = localStorage.getItem('token')
      const orderRes = await apiFetch('/api/subscriptions/checkout/order', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })
      const orderData = await orderRes.json().catch(() => ({}))
      if (!orderRes.ok) throw new Error(orderData.message || 'Could not create Razorpay test order.')

      const loaded = await loadRazorpayScript()
      if (!loaded) throw new Error('Razorpay Checkout script failed to load.')

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'PathPilot (TEST MODE)',
        description: 'Pro Plan — Test Mode Only (No Real Charge)',
        order_id: orderData.orderId,
        prefill: {
          name: orderData.user?.name || '',
          email: orderData.user?.email || '',
          contact: orderData.user?.phone || ''
        },
        theme: { color: '#5b3df5' },
        handler: async (response) => {
          try {
            const verifyRes = await apiFetch('/api/subscriptions/checkout/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
              },
              body: JSON.stringify(response)
            })
            const verifyData = await verifyRes.json().catch(() => ({}))
            if (!verifyRes.ok) throw new Error(verifyData.message || 'Verification failed.')
            setMessage(verifyData.message || 'Pro test plan activated!')
            await fetchData()
          } catch (err) {
            setError(err.message)
          }
        }
      })
      rzp.open()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleDevActivate = async () => {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const token = localStorage.getItem('token')
      const res = await apiFetch('/api/subscriptions/dev-activate', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Dev activation unavailable.')
      setMessage(data.message)
      await fetchData()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10">
        <div className="skeleton h-10 w-56 rounded-lg" />
        <div className="skeleton mt-6 h-72 rounded-2xl" />
      </div>
    )
  }

  const currentPlan = mine?.plan || 'free'

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="editorial-kicker">Plans &amp; Usage</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--page-fg)] sm:text-4xl">
            Simple plans built for students
          </h1>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
          {(catalog?.paymentMode || 'test').toUpperCase()} MODE · NO REAL MONEY
        </span>
      </div>

      {message && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      )}
      {error && (
        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {(catalog?.plans || []).map((plan) => {
          const isCurrent = currentPlan === plan.id
          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 sm:p-7 ${
                plan.id === 'pro'
                  ? 'border-primary bg-[var(--page-card)] shadow-[var(--shadow-paper)]'
                  : 'border-[var(--page-border)] bg-[var(--page-card)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-semibold text-[var(--page-fg)]">{plan.name}</h2>
                  {isCurrent && (
                    <span className="rounded-full bg-sage px-2.5 py-0.5 text-xs font-semibold text-primary">
                      Current Plan
                    </span>
                  )}
                </div>
                <p className="mt-3 text-3xl font-semibold text-[var(--page-fg)]">
                  ₹{plan.priceInr}
                  <span className="ml-1.5 text-xs font-normal text-[var(--page-subtle)]">
                    {plan.id === 'pro' ? '30-day test access' : 'forever'}
                  </span>
                </p>
                <p className="mt-1 text-xs text-[var(--page-subtle)]">{plan.billingNote}</p>

                <ul className="mt-6 space-y-2.5 text-sm text-[var(--page-fg)]">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="material-icons-round mt-0.5 text-base text-primary">check_circle</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 space-y-2">
                {plan.id === 'pro' && !isCurrent && (
                  <>
                    <button type="button" onClick={handleCheckout} disabled={busy} className="btn-primary w-full">
                      {busy ? 'Opening Checkout...' : 'Try Pro with Razorpay Test Mode'}
                    </button>
                    {catalog?.devActivationEnabled && (
                      <button type="button" onClick={handleDevActivate} disabled={busy} className="btn-secondary w-full text-xs">
                        Dev-Only Test Activation
                      </button>
                    )}
                  </>
                )}
                {isCurrent && (
                  <button type="button" disabled className="btn-secondary w-full opacity-75">
                    Active
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {mine?.usageToday && (
        <div className="mt-8 rounded-2xl border border-[var(--page-border)] bg-[var(--page-card)] p-6">
          <h3 className="text-lg font-semibold text-[var(--page-fg)]">Today&apos;s AI Usage</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {Object.entries(mine.dailyLimits || {}).map(([feature, limit]) => {
              const used = mine.usageToday[feature] || 0
              const pct = Math.min(Math.round((used / Math.max(limit, 1)) * 100), 100)
              return (
                <div key={feature} className="rounded-xl border border-[var(--page-border)] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--page-subtle)]">
                    {feature.replace('-', ' ')}
                  </p>
                  <p className="mt-1 text-lg font-semibold text-[var(--page-fg)]">
                    {used} / {limit}
                  </p>
                  <div className="progress-bar mt-2">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
