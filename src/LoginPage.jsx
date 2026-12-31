import { useState } from 'react'
import {
  ArrowRight,
  Boxes,
  Eye,
  EyeOff,
  FileBarChart2,
  LoaderCircle,
  Lock,
  ShieldCheck,
  ShoppingCart,
  Truck,
  User,
} from 'lucide-react'
import wholesaleBanner from './assets/wholesale-banner.jpg'

const DEMO_USERNAME = 'admin'
const DEMO_PASSWORD = 'wholesale123'

export default function LoginPage({ onSuccess }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fillDemo = () => {
    setUsername(DEMO_USERNAME)
    setPassword(DEMO_PASSWORD)
    setError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const cleanUser = username.trim()
    if (!cleanUser) {
      setError('Please enter your username.')
      return
    }
    if (!password) {
      setError('Please enter your password.')
      return
    }
    if (cleanUser.toLowerCase() !== DEMO_USERNAME || password !== DEMO_PASSWORD) {
      setError('Invalid username or password. Use demo credentials below.')
      return
    }

    setError('')
    setSubmitting(true)
    window.setTimeout(() => {
      setSubmitting(false)
      onSuccess(`Welcome back, ${cleanUser}! Signed in to Wholesale Hub.`)
    }, 450)
  }

  return (
    <div className="login-page">
      <div className="login-bg-decor" aria-hidden="true">
        <span className="login-bg-ring ring-one" />
        <span className="login-bg-ring ring-two" />
        <span className="login-bg-ring ring-three" />
        <span className="login-bg-ring ring-four" />
        <span className="login-bg-ring ring-five" />
        <span className="login-bg-ring ring-six" />
        <span className="login-bg-ring ring-seven" />
        <span className="login-bg-ring ring-eight" />
        <span className="login-bg-ring ring-nine" />
        <span className="login-bg-ring ring-ten" />
        <span className="login-bg-ring ring-eleven" />
        <span className="login-bg-arc arc-top-right" />
        <span className="login-bg-arc arc-bottom-left" />
      </div>

      <main className="login-shell" aria-labelledby="login-title">
        <section className="login-showcase" aria-hidden="true">
          <img className="login-showcase-art" src={wholesaleBanner} alt="" />
          <div className="login-showcase-overlay" />

          <div className="login-showcase-content">
            <div className="login-brand">
              <span className="login-brand-mark">
                <Boxes size={22} strokeWidth={2.2} />
              </span>
              <span className="login-brand-name">
                wholesale<span>hub</span>
              </span>
            </div>

            <div className="login-hero-copy">
              <span className="login-kicker">
                <i /> B2B MARKETPLACE PORTAL
              </span>
              <h2>
                Business to Business <span>Wholesale</span>
              </h2>
              <p>
                Manage your buyers, suppliers, bulk stock, orders, and payments from one unified purple workspace.
              </p>
            </div>

            <div className="login-feature-list">
              <span>
                <ShoppingCart size={16} /> Bulk Orders &amp; Tracking
              </span>
              <span>
                <Truck size={16} /> Suppliers &amp; Stock Control
              </span>
              <span>
                <FileBarChart2 size={16} /> Payments &amp; Reports
              </span>
            </div>
          </div>
        </section>

        <section className="login-panel">
          <div className="login-panel-head">
            <div className="login-mobile-brand">
              <span className="login-brand-mark">
                <Boxes size={20} strokeWidth={2.2} />
              </span>
              <span className="login-brand-name dark">
                wholesale<span>hub</span>
              </span>
            </div>
            <h1 id="login-title">Welcome back</h1>
            <p>Enter your username and password to access your dashboard.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="login-field">
              <label htmlFor="login-username">Username</label>
              <div className={`login-input-wrap ${error && !username.trim() ? 'has-error' : ''}`}>
                <User size={17} />
                <input
                  id="login-username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(event) => {
                    setUsername(event.target.value)
                    if (error) setError('')
                  }}
                  autoComplete="username"
                  autoFocus
                />
              </div>
            </div>

            <div className="login-field">
              <label htmlFor="login-password">Password</label>
              <div className={`login-input-wrap ${error && !password ? 'has-error' : ''}`}>
                <Lock size={17} />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    if (error) setError('')
                  }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="login-eye-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            <div className="login-options">
              <label className="login-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                <span>Keep me signed in</span>
              </label>
            </div>

            <button type="submit" className="login-submit" disabled={submitting}>
              {submitting ? (
                <>
                  <LoaderCircle className="loading-spinner" size={17} />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <div className="login-demo-card">
            <div className="login-demo-head">
              <span>
                <ShieldCheck size={15} /> Demo login credentials
              </span>
              <button type="button" onClick={fillDemo}>
                Auto-fill
              </button>
            </div>
            <div className="login-demo-creds">
              <div>
                <small>Username</small>
                <code>{DEMO_USERNAME}</code>
              </div>
              <div>
                <small>Password</small>
                <code>{DEMO_PASSWORD}</code>
              </div>
            </div>
          </div>

          <p className="login-footer-note">© 2025 Wholesale Hub · Frontend demo session</p>
        </section>
      </main>
    </div>
  )
}
