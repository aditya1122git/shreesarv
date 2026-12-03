import { useState } from 'react'

function PasswordField({ label, name, value, show, onChange, onToggle, autoComplete }) {
  return (
    <label>{label}<span className="admin-password-field"><input name={name} type={show ? 'text' : 'password'} value={value} onChange={onChange} required minLength={name === 'newPassword' || name === 'confirmPassword' ? 12 : undefined} maxLength="128" autoComplete={autoComplete} /><button type="button" onClick={onToggle} aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}><i className={`fa-solid ${show ? 'fa-eye-slash' : 'fa-eye'}`}></i></button></span></label>
  )
}

function AdminProfile({ admin, onUpdated }) {
  const [details, setDetails] = useState({ name: admin?.name || '', email: admin?.email || '' })
  const [editing, setEditing] = useState(false)
  const [confirmingEmail, setConfirmingEmail] = useState(false)
  const [emailPassword, setEmailPassword] = useState('')
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [visible, setVisible] = useState({ email: false, currentPassword: false, newPassword: false, confirmPassword: false })
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState({ type: '', text: '' })

  const updateDetails = (event) => setDetails((current) => ({ ...current, [event.target.name]: event.target.value }))
  const updatePassword = (event) => setPasswords((current) => ({ ...current, [event.target.name]: event.target.value }))
  const toggleVisible = (field) => setVisible((current) => ({ ...current, [field]: !current[field] }))

  async function updateProfileDetails(currentPassword = '') {
    setSaving(true)
    setNotice({ type: '', text: '' })
    try {
      const response = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'details', name: details.name, email: details.email, currentPassword }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.message || 'Unable to update profile.')
      onUpdated(data.admin)
      setDetails({ name: data.admin.name, email: data.admin.email })
      setEditing(false)
      setConfirmingEmail(false)
      setEmailPassword('')
      setNotice({ type: 'success', text: 'Profile updated successfully.' })
    } catch (error) {
      setNotice({ type: 'error', text: error.message })
    } finally {
      setSaving(false)
    }
  }

  function saveDetails(event) {
    event.preventDefault()
    if (details.email.trim().toLowerCase() !== admin.email.toLowerCase()) {
      setConfirmingEmail(true)
      return
    }
    updateProfileDetails()
  }

  async function changePassword(event) {
    event.preventDefault()
    if (passwords.newPassword !== passwords.confirmPassword) return setNotice({ type: 'error', text: 'New passwords do not match.' })
    setSaving(true)
    setNotice({ type: '', text: '' })
    try {
      const response = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'password', currentPassword: passwords.currentPassword, newPassword: passwords.newPassword }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.message || 'Unable to change password.')
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setPasswordOpen(false)
      setNotice({ type: 'success', text: 'Password changed successfully.' })
    } catch (error) {
      setNotice({ type: 'error', text: error.message })
    } finally {
      setSaving(false)
    }
  }

  function cancelDetails() {
    setDetails({ name: admin?.name || '', email: admin?.email || '' })
    setEditing(false)
    setNotice({ type: '', text: '' })
  }

  function closeEmailConfirmation() {
    if (saving) return
    setConfirmingEmail(false)
    setEmailPassword('')
    setVisible((current) => ({ ...current, email: false }))
    setNotice({ type: '', text: '' })
  }

  function closePasswordDialog() {
    if (saving) return
    setPasswordOpen(false)
    setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setVisible((current) => ({ ...current, currentPassword: false, newPassword: false, confirmPassword: false }))
    setNotice({ type: '', text: '' })
  }

  return (
    <section className="admin-page-view admin-profile-page">
      <header className="admin-page-heading"><p className="admin-kicker">Administrator account</p><h1>Profile</h1><p>Review and manage your account.</p></header>
      {notice.text && <p className={notice.type === 'error' ? 'admin-form-error' : 'admin-form-success'} role="status">{notice.text}</p>}
      <article className="admin-panel admin-profile-card admin-profile-summary">
        <div className="admin-profile-avatar">{(admin?.name || 'A').charAt(0).toUpperCase()}</div>
        {!editing ? <div className="admin-profile-information">
          <div><span>Full name</span><strong>{admin?.name || 'Administrator'}</strong></div>
          <div><span>Email address</span><strong>{admin?.email}</strong></div>
          <div><span>Access level</span><strong>Administrator</strong></div>
        </div> : <form className="admin-profile-edit-form" onSubmit={saveDetails}>
          <label>Full name<input name="name" value={details.name} onChange={updateDetails} required maxLength="80" autoComplete="name" /></label>
          <label>Email address<input name="email" type="email" value={details.email} onChange={updateDetails} required maxLength="254" autoComplete="email" /></label>
          <div><button className="admin-secondary-button" type="button" onClick={cancelDetails}>Cancel</button><button className="admin-submit" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button></div>
        </form>}
        <div className="admin-profile-actions">
          {!editing && <button className="admin-primary-action" type="button" onClick={() => { setEditing(true); setNotice({ type: '', text: '' }) }}><i className="fa-solid fa-pen"></i>Edit profile</button>}
          <button className="admin-secondary-button" type="button" onClick={() => { setPasswordOpen(true); setNotice({ type: '', text: '' }) }}><i className="fa-solid fa-key"></i>Change password</button>
        </div>
        <p><i className="fa-solid fa-shield-halved"></i>Your current password protects email and password changes.</p>
      </article>

      {confirmingEmail && <div className="profile-modal-backdrop" role="presentation" onMouseDown={closeEmailConfirmation}><form className="profile-confirm-card" onSubmit={(event) => { event.preventDefault(); updateProfileDetails(emailPassword) }} onMouseDown={(event) => event.stopPropagation()}><div className="profile-confirm-icon"><i className="fa-solid fa-envelope-circle-check"></i></div><h2>Confirm email change</h2><p>Enter your current password to update the email address.</p><PasswordField label="Current password" name="emailPassword" value={emailPassword} show={visible.email} onChange={(event) => setEmailPassword(event.target.value)} onToggle={() => toggleVisible('email')} autoComplete="current-password" />{notice.type === 'error' && <p className="admin-form-error" role="alert">{notice.text}</p>}<div><button className="admin-secondary-button" type="button" onClick={closeEmailConfirmation} disabled={saving}>Cancel</button><button className="admin-submit" type="submit" disabled={saving}>{saving ? 'Confirming…' : 'Confirm email'}</button></div></form></div>}

      {passwordOpen && <div className="profile-modal-backdrop" role="presentation" onMouseDown={closePasswordDialog}><form className="profile-confirm-card profile-password-card" onSubmit={changePassword} onMouseDown={(event) => event.stopPropagation()}><div className="profile-confirm-icon"><i className="fa-solid fa-key"></i></div><h2>Change password</h2><PasswordField label="Current password" name="currentPassword" value={passwords.currentPassword} show={visible.currentPassword} onChange={updatePassword} onToggle={() => toggleVisible('currentPassword')} autoComplete="current-password" /><PasswordField label="New password" name="newPassword" value={passwords.newPassword} show={visible.newPassword} onChange={updatePassword} onToggle={() => toggleVisible('newPassword')} autoComplete="new-password" /><PasswordField label="Confirm new password" name="confirmPassword" value={passwords.confirmPassword} show={visible.confirmPassword} onChange={updatePassword} onToggle={() => toggleVisible('confirmPassword')} autoComplete="new-password" />{notice.type === 'error' && <p className="admin-form-error" role="alert">{notice.text}</p>}<div><button className="admin-secondary-button" type="button" onClick={closePasswordDialog} disabled={saving}>Cancel</button><button className="admin-submit" type="submit" disabled={saving}>{saving ? 'Updating…' : 'Update password'}</button></div></form></div>}
    </section>
  )
}

export default AdminProfile
