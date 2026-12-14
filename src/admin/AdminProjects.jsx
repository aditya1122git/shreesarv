import { useEffect, useState } from 'react'

export default function AdminProjects() {
  const [projects, setProjects] = useState([])
  const [form, setForm] = useState({ name: '', url: '' })
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState(null)
  async function load() {
    const response = await fetch('/api/projects/manage', { credentials: 'include' })
    const data = await response.json()
    if (!response.ok) throw new Error(data.message || 'Unable to load projects.')
    setProjects(data.projects)
  }
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/projects/manage', { credentials: 'include', signal: controller.signal }).then(async (response) => {
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to load projects.')
      setProjects(data.projects)
    }).catch((error) => { if (error.name !== 'AbortError') setNotice(error.message) })
    return () => controller.abort()
  }, [])
  async function submit(event) {
    event.preventDefault(); setBusy(true); setNotice('')
    try {
      const response = await fetch('/api/projects', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to add project.')
      setForm({ name: '', url: '' }); await load(); setNotice('Project added.')
    } catch (error) { setNotice(error.message) } finally { setBusy(false) }
  }
  async function remove() {
    setBusy(true)
    try {
      const response = await fetch(`/api/projects/${deleting._id}`, { method: 'DELETE', credentials: 'include' })
      if (!response.ok) throw new Error('Unable to remove project.')
      setDeleting(null); await load()
    } catch (error) { setNotice(error.message) } finally { setBusy(false) }
  }
  return <section className="admin-page-view"><header className="admin-page-heading"><p className="admin-kicker">Website projects</p><h1>Projects</h1></header>
    <article className="admin-panel projects-editor"><h2>Add project</h2><form className="job-form" onSubmit={submit}><label>Name<input required maxLength="80" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="MIS" /></label><label>URL<input type="url" required maxLength="2048" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="http://200.97.177.4:5003/" /></label><button className="admin-primary-action" disabled={busy}>Add project</button></form></article>
    {notice && <p className="projects-notice" role="status">{notice}</p>}
    <div className="projects-admin-grid">{projects.map((project) => <article className="admin-panel project-admin-card" key={project._id}><span className="project-card-icon"><i className="fa-solid fa-diagram-project"></i></span><h2>{project.name}</h2><p title={project.url}>{project.url}</p><div className="project-card-actions"><a href={project.url} target="_blank" rel="noopener noreferrer">Open project <i className="fa-solid fa-arrow-up-right-from-square"></i></a><button type="button" onClick={() => setDeleting(project)} aria-label={`Remove ${project.name}`}><i className="fa-solid fa-trash"></i></button></div></article>)}</div>
    {deleting && <div className="job-delete-backdrop"><section className="job-delete-card" role="dialog" aria-modal="true" aria-label="Remove project"><h2>Remove {deleting.name}?</h2><p>This removes the project from your website.</p><footer><button className="admin-secondary-button" disabled={busy} onClick={() => setDeleting(null)}>Cancel</button><button className="admin-delete-confirm" disabled={busy} onClick={remove}>Remove</button></footer></section></div>}
  </section>
}
