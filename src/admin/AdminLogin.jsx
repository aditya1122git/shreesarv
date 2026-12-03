import { useState } from 'react'

function AdminLogin({ onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.message || 'Unable to sign in')
      }

      onSuccess(data.admin)
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="admin-auth-shell">
      <section className="admin-auth-brand">
        <img src="/Shree-Logo.png" alt="Shreesarv Intelligence Tech Pvt. Ltd." />
        <div>
          <h1>Secure control for your digital presence.</h1>
        </div>
      </section>

      <section className="admin-login-panel" aria-labelledby="admin-login-title">
        <div className="admin-lock"><i className="fa-regular fa-user"></i></div>
        <h2 id="admin-login-title">Admin sign in</h2>

        <form onSubmit={handleSubmit}>
          <label htmlFor="admin-email">Email address</label>
          <div className="admin-input-wrap">
            <i className="fa-solid fa-user" aria-hidden="true"></i>
            <input id="admin-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>

          <label htmlFor="admin-password">Password</label>
          <div className="admin-input-wrap">
            <i className="fa-solid fa-lock" aria-hidden="true"></i>
            <input id="admin-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required maxLength="128" />
            <button className="password-toggle" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
              <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true"></i>
            </button>
          </div>

          {error && <p className="admin-form-error" role="alert">{error}</p>}
          <button className="admin-submit" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in securely'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default AdminLogin
