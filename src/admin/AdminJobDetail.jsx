import { useEffect, useState } from 'react'
import AdminLoader from './AdminLoader'

function AdminJobDetail({ job: initialJob, initialTab = 'jd', onBack, onEdit }) {
  const [job, setJob] = useState(initialJob)
  const [applications, setApplications] = useState([])
  const [activeTab, setActiveTab] = useState(initialTab)
  const [applicationsLoading, setApplicationsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetch(`/api/admin/jobs/${initialJob._id}/applications`, { credentials: 'include' })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data.message || 'Unable to load applications')
        return data
      })
      .then((data) => {
        if (active) { setJob(data.job); setApplications(data.applications || []); setApplicationsLoading(false) }
      })
      .catch((requestError) => {
        if (active) { setError(requestError.message); setApplicationsLoading(false) }
      })
    return () => { active = false }
  }, [initialJob._id])

  async function changeStatus(application, status) {
    const response = await fetch(`/api/admin/applications/${application._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) return setError(data.message || 'Unable to update application')
    setApplications((current) => current.map((item) => item._id === application._id ? data.application : item))
  }

  return (
    <section className="admin-page-view admin-job-detail-page">
      <button className="admin-back-button" type="button" onClick={onBack}><i className="fa-solid fa-chevron-left"></i>Job posts</button>
      <header className="admin-job-detail-header">
        <div><p className="admin-kicker">{job.department}</p><h1>{job.title}</h1><div className="admin-detail-meta"><span>{job.location}</span><span>{job.employmentType}</span><span>{job.workplace}</span><span>{job.experience}</span></div></div>
        <button className="admin-secondary-button" type="button" onClick={() => onEdit(job)}><i className="fa-solid fa-pen"></i>Edit job</button>
      </header>

      <div className="admin-job-tabs" role="tablist" aria-label="Job details">
        <button className={activeTab === 'jd' ? 'active' : ''} type="button" role="tab" aria-selected={activeTab === 'jd'} onClick={() => setActiveTab('jd')}><i className="fa-solid fa-file-lines"></i>Job description</button>
        <button className={activeTab === 'applications' ? 'active' : ''} type="button" role="tab" aria-selected={activeTab === 'applications'} onClick={() => setActiveTab('applications')}><i className="fa-solid fa-users"></i>Applications <span>{applications.length}</span></button>
      </div>

      {activeTab === 'jd' && (
        <div className="admin-job-detail-single">
          <article className="admin-panel admin-jd-card">
            <h2>Job description</h2><p className="admin-preserve-lines">{job.description}</p>
            {job.responsibilities?.length > 0 && <><h2>Responsibilities</h2><ul>{job.responsibilities.map((item) => <li key={item}>{item}</li>)}</ul></>}
            {job.requirements?.length > 0 && <><h2>Requirements</h2><ul>{job.requirements.map((item) => <li key={item}>{item}</li>)}</ul></>}
            {job.skills?.length > 0 && <><h2>Skills</h2><div className="admin-detail-skills">{job.skills.map((skill) => <span key={skill}>{skill}</span>)}</div></>}
          </article>
        </div>
      )}

      {activeTab === 'applications' && (
        <section className="admin-applications-section">
            {applicationsLoading && <AdminLoader compact label="Loading applications…" />}
            {error && <p className="admin-form-error" role="status">{error}</p>}
            <div className="admin-collection-heading"><h2>Applications received</h2><span className="admin-count-badge">{applications.length}</span></div>
            {!applicationsLoading && applications.length === 0 && <div className="admin-empty-state admin-panel"><i className="fa-solid fa-user-clock"></i><h3>No applications yet</h3></div>}
            <div className="admin-application-list">
              {applications.map((application) => (
                <article className="admin-application-card" key={application._id}>
                  <header><div><span className={`application-status-badge ${application.status}`}>{application.status}</span><h3>{application.name}</h3></div><time>{new Date(application.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</time></header>
                  <dl>
                    <div><dt>Email</dt><dd><a href={`mailto:${application.email}`}>{application.email}</a></dd></div>
                    <div><dt>Phone</dt><dd><a href={`tel:${application.phone}`}>{application.phone}</a></dd></div>
                    <div><dt>Date of birth</dt><dd>{new Date(application.dob).toLocaleDateString('en-IN')}</dd></div>
                    <div><dt>Location</dt><dd>{application.currentLocation}</dd></div>
                    <div><dt>Address</dt><dd>{application.address}</dd></div>
                    <div><dt>Ref No.</dt><dd>{application.referenceNo || '—'}</dd></div>
                    <div><dt>Qualification</dt><dd>{application.qualification}</dd></div>
                    <div><dt>Course</dt><dd>{application.course || '—'}</dd></div>
                    <div><dt>Specialization</dt><dd>{application.specialization || '—'}</dd></div>
                    <div><dt>Experience</dt><dd>{application.experience} years</dd></div>
                    {application.currentCompany && <div><dt>Company</dt><dd>{application.currentCompany}</dd></div>}
                  </dl>
                  {(application.linkedin || application.portfolio) && <div className="application-links">{application.linkedin && <a href={application.linkedin} target="_blank" rel="noreferrer"><i className="fa-brands fa-linkedin"></i>LinkedIn</a>}{application.portfolio && <a href={application.portfolio} target="_blank" rel="noreferrer"><i className="fa-solid fa-link"></i>Portfolio</a>}</div>}
                  {application.coverNote && <p className="application-cover-note">{application.coverNote}</p>}
                  <footer><a className="resume-download" href={`/api/admin/applications/${application._id}/resume`}><i className="fa-solid fa-download"></i>{application.resume.filename}</a><select value={application.status} onChange={(event) => changeStatus(application, event.target.value)} aria-label={`Status for ${application.name}`}><option value="new">New</option><option value="reviewed">Reviewed</option><option value="shortlisted">Shortlisted</option><option value="rejected">Rejected</option></select></footer>
                </article>
              ))}
            </div>
        </section>
      )}
    </section>
  )
}

export default AdminJobDetail
