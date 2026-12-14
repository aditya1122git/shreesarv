import { useState } from 'react'
import { qualifications, courses, specializations } from '../data/education'

const initialForm = { name: '', email: '', phone: '', dob: '', address: '', currentLocation: '', qualification: '', course: '', specialization: '', experience: '', currentCompany: '', linkedin: '', portfolio: '', coverNote: '', consent: false }

function JobApplicationForm({ job, onClose }) {
  const [form, setForm] = useState(initialForm)
  const [resume, setResume] = useState(null)
  const [status, setStatus] = useState({ type: '', text: '' })
  const [submitting, setSubmitting] = useState(false)

  function updateField(event) {
    const { name, value, checked, type } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  function chooseResume(event) {
    const file = event.target.files?.[0] || null
    if (file && file.size > 5 * 1024 * 1024) {
      event.target.value = ''
      setResume(null)
      setStatus({ type: 'error', text: 'Resume must be 5 MB or smaller.' })
      return
    }
    setResume(file)
    setStatus({ type: '', text: '' })
  }

  function adjustExperience(amount) {
    setForm((current) => {
      const value = Number(current.experience || 0)
      return { ...current, experience: String(Math.min(50, Math.max(0, value + amount))) }
    })
  }

  async function submitApplication(event) {
    event.preventDefault()
    if (!resume) return setStatus({ type: 'error', text: 'Please upload your resume.' })

    const body = new FormData()
    Object.entries(form).forEach(([key, value]) => body.append(key, String(value)))
    body.append('resume', resume)
    setSubmitting(true)
    setStatus({ type: '', text: '' })

    try {
      const response = await fetch(`/api/jobs/${encodeURIComponent(job.slug)}/apply`, { method: 'POST', body })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.message || 'Unable to submit your application.')
      setStatus({ type: 'success', text: `${data.message} Ref No.: ${data.referenceNo}` })
      setForm(initialForm)
      setResume(null)
    } catch (error) {
      setStatus({ type: 'error', text: error.message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="application-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="application-modal" role="dialog" aria-modal="true" aria-labelledby="application-title" onMouseDown={(event) => event.stopPropagation()}>
        <header><div><p className="admin-kicker">Apply for</p><h2 id="application-title">{job.title}</h2></div><button type="button" onClick={onClose} aria-label="Close application form"><i className="fa-solid fa-xmark"></i></button></header>
        <form className="application-form" onSubmit={submitApplication}>
          <div className="application-form-row"><label>Name <b>*</b><input name="name" value={form.name} onChange={updateField} required maxLength="120" autoComplete="name" /></label><label>Email <b>*</b><input name="email" type="email" value={form.email} onChange={updateField} required maxLength="160" autoComplete="email" /></label></div>
          <div className="application-form-row"><label>Phone No. <b>*</b><input name="phone" type="tel" value={form.phone} onChange={updateField} required maxLength="24" pattern="[+()0-9 -]{7,24}" autoComplete="tel" /></label><label>Date of birth <b>*</b><input name="dob" type="date" value={form.dob} onChange={updateField} required max={new Date().toISOString().slice(0, 10)} /></label></div>
          <label>Address <b>*</b><textarea name="address" value={form.address} onChange={updateField} required maxLength="500" rows="3" autoComplete="street-address" /></label>
          <div className="application-form-row"><label>Current location <b>*</b><input name="currentLocation" value={form.currentLocation} onChange={updateField} required maxLength="120" /></label><label>Highest qualification <b>*</b><select name="qualification" value={form.qualification} onChange={updateField} required><option value="">Select qualification</option>{qualifications.map((value) => <option key={value}>{value}</option>)}</select></label></div>
          <div className="application-form-row">{[['course', 'Course', courses], ['specialization', 'Specialization', specializations]].map(([name, label, options]) => <label key={name}>{label} <b>*</b><select name={name} value={form[name] || ''} onChange={updateField} required><option value="">Select {label.toLowerCase()}</option>{options.map((value) => <option key={value}>{value}</option>)}</select></label>)}</div>
          <div className="application-form-row"><label>Total experience <b>*</b><span className="number-stepper"><button type="button" onClick={() => adjustExperience(-1)} aria-label="Decrease experience"><i className="fa-solid fa-minus"></i></button><input name="experience" type="number" value={form.experience} onChange={updateField} required min="0" max="50" step="1" inputMode="numeric" /><button type="button" onClick={() => adjustExperience(1)} aria-label="Increase experience"><i className="fa-solid fa-plus"></i></button><em>Years</em></span></label><label>Current / last company<input name="currentCompany" value={form.currentCompany} onChange={updateField} maxLength="160" /></label></div>
          <div className="application-form-row"><label>LinkedIn profile<input name="linkedin" type="url" value={form.linkedin} onChange={updateField} maxLength="300" placeholder="https://" /></label><label>Portfolio / GitHub<input name="portfolio" type="url" value={form.portfolio} onChange={updateField} maxLength="300" placeholder="https://" /></label></div>
          <label>Resume <b>*</b><span className="resume-upload"><input type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={chooseResume} required={!resume} /><i className="fa-solid fa-cloud-arrow-up"></i><strong>{resume ? resume.name : 'Choose PDF, DOC or DOCX'}</strong><small>Maximum 5 MB</small></span></label>
          <label>Cover note<textarea name="coverNote" value={form.coverNote} onChange={updateField} maxLength="2000" rows="4" /></label>
          <label className="application-consent"><input name="consent" type="checkbox" checked={form.consent} onChange={updateField} required /><span>I confirm that the information provided is accurate. <b>*</b></span></label>
          {status.text && <p className={`application-status ${status.type}`} role="status">{status.text}</p>}
          <button className="button button-careers application-submit" type="submit" disabled={submitting || status.type === 'success'}>{submitting ? 'Submitting…' : status.type === 'success' ? 'Application submitted' : 'Submit application'}</button>
        </form>
      </section>
    </div>
  )
}

export default JobApplicationForm
