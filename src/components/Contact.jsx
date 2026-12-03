import { useState } from 'react'
import { services } from '../data/services'

const emptyForm = { name: '', email: '', phone: '', services: [], message: '' }

function Contact() {
  const [form, setForm] = useState(emptyForm)
  const [status, setStatus] = useState({ type: '', text: '' })
  const [submitting, setSubmitting] = useState(false)

  const updateField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  function toggleService(title) {
    setForm((current) => ({
      ...current,
      services: current.services.includes(title)
        ? current.services.filter((service) => service !== title)
        : [...current.services, title],
    }))
  }

  async function submitInquiry(event) {
    event.preventDefault()
    if (form.services.length === 0) {
      setStatus({ type: 'error', text: 'Select at least one service.' })
      return
    }

    setSubmitting(true)
    setStatus({ type: '', text: '' })
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.message || 'Unable to send your request.')
      setForm(emptyForm)
      setStatus({ type: 'success', text: 'Project request received.' })
    } catch (error) {
      setStatus({ type: 'error', text: error.message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="contact" className="contact-section">
      <div className="contact-glow"></div>
      <div className="contact-copy reveal">
        <p className="eyebrow"><span></span> Start a project</p>
        <h2>Tell us what<br /><em>you need.</em></h2>
      </div>

      <form className="project-form reveal" onSubmit={submitInquiry}>
        <label>Name <b aria-hidden="true">*</b><input name="name" value={form.name} onChange={updateField} required maxLength="100" autoComplete="name" /></label>
        <div className="project-form-row">
          <label>Email <b aria-hidden="true">*</b><input name="email" type="email" value={form.email} onChange={updateField} required maxLength="160" autoComplete="email" /></label>
          <label>Phone No. <b aria-hidden="true">*</b><input name="phone" type="tel" value={form.phone} onChange={updateField} required maxLength="24" pattern="[+()0-9 -]{7,24}" autoComplete="tel" /></label>
        </div>

        <label>Services <b aria-hidden="true">*</b></label>
        <details className="service-picker">
          <summary>{form.services.length ? `${form.services.length} selected` : 'Select services'}<i className="fa-solid fa-chevron-down"></i></summary>
          <div className="service-picker-options">
            {services.map((service) => (
              <label key={service.title}>
                <input type="checkbox" checked={form.services.includes(service.title)} onChange={() => toggleService(service.title)} />
                <span>{service.title}</span>
              </label>
            ))}
          </div>
        </details>

        <label>Message<textarea name="message" value={form.message} onChange={updateField} rows="4" maxLength="2000" /></label>
        {status.text && <p className={`project-form-status ${status.type}`} role="status">{status.text}</p>}
        <button className="button project-submit" type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Submit'}</button>
      </form>
    </section>
  )
}

export default Contact
