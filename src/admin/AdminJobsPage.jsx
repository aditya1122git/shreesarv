import { useState } from 'react'
import AdminLoader from './AdminLoader'
import { qualifications } from '../data/education'

function AdminJobsPage({ jobs, form, editingId, editorOpen, loading, saving, onOpenEditor, onCloseEditor, onFieldChange, onSave, onEdit, onStatus, onDelete, onOpenDetail }) {
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function confirmDelete() {
    setDeleting(true)
    const deleted = await onDelete(pendingDelete)
    setDeleting(false)
    if (deleted) setPendingDelete(null)
  }

  return (
    <section className="admin-page-view admin-jobs-page">
      <header className="admin-page-heading admin-page-heading-actions">
        <div><p className="admin-kicker">Careers content</p><h1>Job posts</h1><p>Create, edit and publish opportunities.</p></div>
        <button className="admin-primary-action" type="button" onClick={onOpenEditor}><i className="fa-solid fa-plus"></i>Post a job</button>
      </header>

      {editorOpen && (
        <section className="admin-panel job-editor" id="job-editor">
          <div className="admin-panel-heading"><div><p className="admin-kicker">{editingId ? 'Edit role' : 'New role'}</p><h2>{editingId ? 'Update job post' : 'Create a job post'}</h2></div><button className="admin-editor-close" type="button" onClick={onCloseEditor} aria-label="Close job form"><i className="fa-solid fa-xmark"></i></button></div>
          <form className="job-form" onSubmit={onSave}>
            <div className="job-form-row"><label>Job ID<input value={form.jobId || ''} readOnly placeholder="Auto-generated on save" /></label><label>Qualification<select name="qualification" value={form.qualification || ''} onChange={onFieldChange} required><option value="">Select qualification</option>{['Any qualification', ...qualifications].map((value) => <option key={value}>{value}</option>)}</select></label></div>
            <label>Job title<input name="title" value={form.title} onChange={onFieldChange} required maxLength="120" placeholder="e.g. Full Stack Developer" /></label>
            <div className="job-form-row"><label>Department<input name="department" value={form.department} onChange={onFieldChange} required placeholder="Engineering" /></label><label>Location<input name="location" value={form.location} onChange={onFieldChange} required placeholder="Noida, India" /></label></div>
            <div className="job-form-row"><label>Employment type<select name="employmentType" value={form.employmentType} onChange={onFieldChange}><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option></select></label><label>Workplace<select name="workplace" value={form.workplace} onChange={onFieldChange}><option>On-site</option><option>Hybrid</option><option>Remote</option></select></label></div>
            <div className="job-form-row"><label>Experience<input name="experience" value={form.experience} onChange={onFieldChange} required placeholder="2–4 years" /></label><label>Application deadline<input name="deadline" type="date" value={form.deadline} onChange={onFieldChange} /></label></div>
            <label>Short summary<textarea name="summary" value={form.summary} onChange={onFieldChange} required maxLength="320" rows="3" /></label>
            <label>About the role<textarea name="description" value={form.description} onChange={onFieldChange} required rows="5" /></label>
            <label>Responsibilities <small>One item per line</small><textarea name="responsibilities" value={form.responsibilities} onChange={onFieldChange} rows="4" /></label>
            <label>Requirements <small>One item per line</small><textarea name="requirements" value={form.requirements} onChange={onFieldChange} rows="4" /></label>
            <label>Skills <small>Comma separated</small><input name="skills" value={form.skills} onChange={onFieldChange} placeholder="React, Node.js, MongoDB" /></label>
            <div className="job-form-row"><label>Application email<input name="applicationEmail" type="email" value={form.applicationEmail} onChange={onFieldChange} required /></label><label>Status<select name="status" value={form.status} onChange={onFieldChange}><option value="draft">Draft</option><option value="published">Published</option></select></label></div>
            <div className="job-form-actions"><button className="admin-secondary-button" type="button" onClick={onCloseEditor}>Cancel</button><button className="admin-submit" type="submit" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Update job post' : 'Create job post'}</button></div>
          </form>
        </section>
      )}

      <section className="admin-job-collection">
        <div className="admin-collection-heading"><h2>All job posts</h2><span className="admin-count-badge">{jobs.length}</span></div>
        {loading && <AdminLoader compact label="Loading job posts…" />}
        {!loading && jobs.length === 0 && <div className="admin-empty-state admin-panel"><i className="fa-solid fa-briefcase"></i><h3>No job posts yet</h3><button className="admin-primary-action" type="button" onClick={onOpenEditor}>Post a job</button></div>}
        <div className="admin-job-list">
          {jobs.map((job) => (
            <article key={job._id} className="admin-job-card">
              <div className="admin-job-card-main">
                <span className={`job-status ${job.status}`}>{job.status}</span><h3>{job.title}</h3>
                <p>{job.department} · {job.location}</p>
                {job.jobId && <p>Job ID: {job.jobId}</p>}
                <span className="admin-job-tags"><span>{job.employmentType}</span><span>{job.workplace}</span><span>{job.experience}</span><span>{job.applicationCount || 0} applications</span></span>
              </div>
              <button type="button" className="admin-icon-button danger" onClick={() => setPendingDelete(job)} aria-label={`Delete ${job.title}`}><i className="fa-solid fa-trash"></i></button>
              <div className="admin-job-view-actions"><button type="button" onClick={() => onOpenDetail(job, 'jd')}><i className="fa-solid fa-file-lines"></i>View JD</button><button type="button" onClick={() => onOpenDetail(job, 'applications')}><i className="fa-solid fa-users"></i>Applications</button></div>
              <div className="admin-job-actions"><button type="button" onClick={() => onEdit(job)}><i className="fa-solid fa-pen"></i>Edit</button><button type="button" onClick={() => onStatus(job)}><i className={`fa-solid ${job.status === 'published' ? 'fa-eye-slash' : 'fa-paper-plane'}`}></i>{job.status === 'published' ? 'Unpublish' : 'Publish'}</button></div>
            </article>
          ))}
        </div>
      </section>

      {pendingDelete && <div className="job-delete-backdrop" role="presentation" onMouseDown={() => !deleting && setPendingDelete(null)}><section className="job-delete-card" role="dialog" aria-modal="true" aria-labelledby="delete-job-title" onMouseDown={(event) => event.stopPropagation()}><div><i className="fa-solid fa-trash"></i></div><h2 id="delete-job-title">Delete job post?</h2><p>“{pendingDelete.title}” and all received applications for this role will be permanently deleted.</p><footer><button className="admin-secondary-button" type="button" onClick={() => setPendingDelete(null)} disabled={deleting}>Cancel</button><button className="admin-delete-confirm" type="button" onClick={confirmDelete} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete job'}</button></footer></section></div>}
    </section>
  )
}

export default AdminJobsPage
