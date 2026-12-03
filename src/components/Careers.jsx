import { useEffect, useState } from 'react'

function Careers() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/jobs')
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data) => setJobs(data.jobs || []))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section id="careers" className="section careers-section">
      <div className="section-label reveal">05 / CAREERS</div>
      <div className="careers-grid">
        <div className="careers-copy reveal">
          <p className="eyebrow"><span></span> Grow with Shreesarv</p>
          <h2>Build technology that creates <em>real impact.</em></h2>
          <p>We value practical problem solving, thoughtful engineering and people who want to make digital systems work better for organizations and communities.</p>
          <a className="button button-careers" href="#open-roles">Explore opportunities</a>
        </div>
        <div className="career-paths reveal">
          <div><i className="fa-solid fa-code"></i><span>Software Engineering</span></div>
          <div><i className="fa-solid fa-brain"></i><span>AI & Data</span></div>
          <div><i className="fa-solid fa-pen-ruler"></i><span>Design & Delivery</span></div>
        </div>
      </div>
      <div id="open-roles" className="career-openings reveal">
        <div className="career-openings-heading">
          <div><p className="eyebrow"><span></span> Open roles</p><h3>Find your next opportunity.</h3></div>
          <p>{jobs.length} {jobs.length === 1 ? 'position' : 'positions'} available</p>
        </div>
        {loading && <p className="career-state">Loading opportunities…</p>}
        {!loading && jobs.length === 0 && <div className="career-empty"><i className="fa-solid fa-seedling"></i><div><strong>No open roles right now.</strong><p>We are always growing. Check back soon for new opportunities.</p></div></div>}
        <div className="job-card-grid">
          {jobs.map((job) => (
            <a className="job-card" href={`/careers/${job.slug}`} key={job._id}>
              <div className="job-card-top"><span>{job.department}</span><i className="fa-solid fa-arrow-up-right-from-square"></i></div>
              <h4>{job.title}</h4>
              <p>{job.summary}</p>
              <div className="job-meta"><span><i className="fa-solid fa-location-dot"></i>{job.location}</span><span><i className="fa-solid fa-briefcase"></i>{job.employmentType}</span><span><i className="fa-solid fa-building"></i>{job.workplace}</span></div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Careers
