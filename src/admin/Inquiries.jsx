import { useEffect, useState } from 'react'
import AdminLoader from './AdminLoader'

function Inquiries({ onUnreadChange }) {
  const [inquiries, setInquiries] = useState([])
  const [state, setState] = useState('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function initialLoad() {
      try {
        const response = await fetch('/api/admin/inquiries', { credentials: 'include' })
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data.message || 'Unable to load inquiries')
        if (active) {
          setInquiries(data.inquiries || [])
          onUnreadChange((data.inquiries || []).filter((inquiry) => inquiry.status === 'new').length)
          setState('ready')
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message)
          setState('error')
        }
      }
    }

    initialLoad()
    return () => { active = false }
  }, [onUnreadChange])

  async function toggleStatus(inquiry) {
    const response = await fetch(`/api/admin/inquiries/${inquiry._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status: inquiry.status === 'new' ? 'read' : 'new' }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) return setError(data.message || 'Unable to update inquiry')
    setInquiries((current) => {
      const updated = current.map((item) => item._id === inquiry._id ? data.inquiry : item)
      onUnreadChange(updated.filter((item) => item.status === 'new').length)
      return updated
    })
  }

  return (
    <section className="admin-page-view">
      <header className="admin-page-heading"><p className="admin-kicker">Project requests</p><h1>Inquiries</h1></header>
      {state === 'loading' && <AdminLoader compact label="Loading inquiries…" />}
      {error && <p className="admin-form-error" role="status">{error}</p>}
      {state === 'ready' && inquiries.length === 0 && <div className="admin-empty-state admin-panel"><i className="fa-solid fa-inbox"></i><h3>No inquiries yet</h3></div>}
      <div className="inquiry-grid">
        {inquiries.map((inquiry) => (
          <article className={`inquiry-card ${inquiry.status}`} key={inquiry._id}>
            <div className="inquiry-card-head">
              <div><span className={`inquiry-status ${inquiry.status}`}>{inquiry.status}</span><h2>{inquiry.name}</h2></div>
              <time dateTime={inquiry.createdAt}>{new Date(inquiry.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</time>
            </div>
            <div className="inquiry-contact"><a href={`mailto:${inquiry.email}`}><i className="fa-solid fa-envelope"></i>{inquiry.email}</a><a href={`tel:${inquiry.phone}`}><i className="fa-solid fa-phone"></i>{inquiry.phone}</a></div>
            <div className="inquiry-services">{inquiry.services.map((service) => <span key={service}>{service}</span>)}</div>
            {inquiry.message && <p className="inquiry-message">{inquiry.message}</p>}
            <button type="button" onClick={() => toggleStatus(inquiry)}><i className={`fa-solid ${inquiry.status === 'new' ? 'fa-check' : 'fa-rotate-left'}`}></i>{inquiry.status === 'new' ? 'Mark as read' : 'Mark as new'}</button>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Inquiries
