import { useEffect, useState } from 'react'
import Header from './Header'
import Footer from './Footer'
import JobApplicationForm from './JobApplicationForm'

function CareerDetail({ slug }) {
  const [job, setJob] = useState(null)
  const [status, setStatus] = useState('loading')
  const [showApplication, setShowApplication] = useState(false)

  useEffect(() => {
    fetch(`/api/jobs/${encodeURIComponent(slug)}`)
      .then(async (response) => {
        if (!response.ok) throw new Error('not-found')
        return response.json()
      })
      .then((data) => { setJob(data.job); setStatus('ready') })
      .catch(() => setStatus('not-found'))
  }, [slug])

  if (status === 'loading') return <main className="career-page-state">Loading opportunity…</main>
  if (status === 'not-found') return <main className="career-page-state"><h1>Role not found</h1><a href="/#careers">View open roles</a></main>

  return (
    <div className="site-shell career-detail-page">
      <Header />
      <main>
        <section className="career-detail-hero">
          <a className="career-back" href="/#open-roles"><i className="fa-solid fa-chevron-left"></i>All open roles</a>
          <p className="eyebrow"><span></span>{job.department}</p>
          <h1>{job.title}</h1>
          <div className="career-hero-meta"><span><i className="fa-solid fa-location-dot"></i>{job.location}</span><span><i className="fa-solid fa-briefcase"></i>{job.employmentType}</span><span><i className="fa-solid fa-building"></i>{job.workplace}</span><span><i className="fa-solid fa-chart-line"></i>{job.experience}</span></div>
          <p>{job.summary}</p>
          <div className="career-hero-apply">
            {job.deadline && <span><i className="fa-regular fa-calendar"></i>Apply by {new Date(job.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>}
            <button className="button button-careers" type="button" onClick={() => setShowApplication(true)}>Apply for this role</button>
          </div>
        </section>
        <section className="career-detail career-detail-single">
          <article className="career-description">
            <p>Job ID: {job.jobId || '—'} · Qualification: {job.qualification || 'Not specified'}</p>
            <h2>About the role</h2><p className="career-long-copy">{job.description}</p>
            {job.responsibilities?.length > 0 && <><h2>What you’ll do</h2><ul>{job.responsibilities.map((item) => <li key={item}>{item}</li>)}</ul></>}
            {job.requirements?.length > 0 && <><h2>What we’re looking for</h2><ul>{job.requirements.map((item) => <li key={item}>{item}</li>)}</ul></>}
            {job.skills?.length > 0 && <><h2>Skills</h2><div className="career-skills">{job.skills.map((skill) => <span key={skill}>{skill}</span>)}</div></>}
          </article>
        </section>
      </main>
      {showApplication && <JobApplicationForm job={job} onClose={() => setShowApplication(false)} />}
      <Footer />
    </div>
  )
}

export default CareerDetail
