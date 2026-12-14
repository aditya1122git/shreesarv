import { useState } from 'react'

function AdminTopbar({ section, unreadInquiries, onNavigate, onLogout }) {
  const [confirmingSignout, setConfirmingSignout] = useState(false)

  return (
    <>
      <header className="admin-topbar">
        <button className="admin-topbar-brand" type="button" onClick={() => onNavigate('dashboard')} aria-label="Admin dashboard">
          <img src="/Shree-Logo.png" alt="Shreesarv Intelligence" />
        </button>
        <nav aria-label="Admin navigation">
          <button className={section === 'dashboard' ? 'active' : ''} type="button" onClick={() => onNavigate('dashboard')}>Dashboard</button>
          <button className={section === 'jobs' ? 'active' : ''} type="button" onClick={() => onNavigate('jobs')}>Job posts</button>
          <button className={`admin-inquiries-link ${section === 'inquiries' ? 'active' : ''}`} type="button" onClick={() => onNavigate('inquiries')}>Inquiries<span className={unreadInquiries > 0 ? 'has-unread' : ''} aria-label={`${unreadInquiries} unread inquiries`}>{unreadInquiries}</span></button>
          <button className={section === 'profile' ? 'active' : ''} type="button" onClick={() => onNavigate('profile')}>Profile</button>
          <button className={section === 'projects' ? 'active' : ''} type="button" onClick={() => onNavigate('projects')}>Projects</button>
          <button className="admin-signout-button" type="button" onClick={() => setConfirmingSignout(true)}><i className="fa-solid fa-right-from-bracket"></i>Sign out</button>
        </nav>
      </header>

      {confirmingSignout && (
        <div className="signout-confirm-backdrop" role="presentation" onMouseDown={() => setConfirmingSignout(false)}>
          <section className="signout-confirm-card" role="dialog" aria-modal="true" aria-labelledby="signout-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="signout-confirm-icon"><i className="fa-solid fa-right-from-bracket"></i></div>
            <h2 id="signout-title">Sign out?</h2>
            <p>Your admin session will end.</p>
            <div><button type="button" onClick={() => setConfirmingSignout(false)}>Cancel</button><button type="button" className="confirm-signout" onClick={onLogout}>Sign out</button></div>
          </section>
        </div>
      )}
    </>
  )
}

export default AdminTopbar
