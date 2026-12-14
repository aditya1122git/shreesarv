import { useEffect, useState } from 'react'
import AdminTopbar from './AdminTopbar'
import DashboardOverview from './DashboardOverview'
import AdminProfile from './AdminProfile'
import Inquiries from './Inquiries'
import AdminJobsPage from './AdminJobsPage'
import AdminJobDetail from './AdminJobDetail'
import AdminProjects from './AdminProjects'

const emptyJob = { title: '', department: '', location: '', employmentType: 'Full-time', workplace: 'On-site', experience: '', summary: '', description: '', responsibilities: '', requirements: '', skills: '', applicationEmail: 'shreesarvpvtltd@gmail.com', deadline: '', status: 'draft' }
const listToText = (value, separator) => (value || []).join(separator)
const textToList = (value, separator) => value.split(separator).map((item) => item.trim()).filter(Boolean)

function jobToForm(job) {
  return { ...job, responsibilities: listToText(job.responsibilities, '\n'), requirements: listToText(job.requirements, '\n'), skills: listToText(job.skills, ', '), deadline: job.deadline ? job.deadline.slice(0, 10) : '' }
}

function formToJob(form) {
  return { ...form, responsibilities: textToList(form.responsibilities, '\n'), requirements: textToList(form.requirements, '\n'), skills: textToList(form.skills, ',') }
}

function JobsDashboard({ admin, section, onNavigate, onLogout, onAdminUpdate }) {
  const [jobs, setJobs] = useState([])
  const [inquiryCount, setInquiryCount] = useState(0)
  const [applicationCount, setApplicationCount] = useState(0)
  const [form, setForm] = useState(emptyJob)
  const [editingId, setEditingId] = useState(null)
  const [notice, setNotice] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [editorOpen, setEditorOpen] = useState(false)
  const [selectedJob, setSelectedJob] = useState(null)
  const [selectedJobTab, setSelectedJobTab] = useState('jd')

  async function loadJobs() {
    const response = await fetch('/api/admin/jobs', { credentials: 'include' })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.message || 'Unable to load job posts')
    setJobs(data.jobs || [])
  }

  useEffect(() => {
    let active = true
    async function initialLoad() {
      try {
        const [jobsResponse, inquiriesResponse] = await Promise.all([
          fetch('/api/admin/jobs', { credentials: 'include' }),
          fetch('/api/admin/inquiries', { credentials: 'include' }),
        ])
        const jobsData = await jobsResponse.json().catch(() => ({}))
        const inquiriesData = await inquiriesResponse.json().catch(() => ({}))
        if (!jobsResponse.ok) throw new Error(jobsData.message || 'Unable to load job posts')
        if (!inquiriesResponse.ok) throw new Error(inquiriesData.message || 'Unable to load inquiries')
        if (active) {
          setJobs(jobsData.jobs || [])
          setApplicationCount((jobsData.jobs || []).reduce((total, job) => total + (job.applicationCount || 0), 0))
          setInquiryCount((inquiriesData.inquiries || []).filter((inquiry) => inquiry.status === 'new').length)
        }
      } catch (error) {
        if (active) setNotice({ type: 'error', text: error.message })
      } finally {
        if (active) setLoading(false)
      }
    }
    initialLoad()
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    async function refreshUnreadCount() {
      try {
        const response = await fetch('/api/admin/inquiries/unread-count', { credentials: 'include' })
        const data = await response.json().catch(() => ({}))
        if (response.ok && active) setInquiryCount(data.unreadCount || 0)
      } catch {
        // The next polling cycle retries automatically.
      }
    }
    const interval = window.setInterval(refreshUnreadCount, 5000)
    refreshUnreadCount()
    return () => { active = false; window.clearInterval(interval) }
  }, [])
  const updateField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  function resetForm() {
    setForm(emptyJob)
    setEditingId(null)
    setEditorOpen(false)
  }

  function openNewJob() {
    setForm(emptyJob)
    setEditingId(null)
    setEditorOpen(true)
    setNotice({ type: '', text: '' })
  }

  function editJob(job) {
    setSelectedJob(null); setForm(jobToForm(job)); setEditingId(job._id); setEditorOpen(true); setNotice({ type: '', text: '' })
    window.requestAnimationFrame(() => document.querySelector('#job-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  function openJobDetail(job, tab) {
    setSelectedJob(job)
    setSelectedJobTab(tab)
  }

  async function saveJob(event) {
    event.preventDefault(); setSaving(true); setNotice({ type: '', text: '' })
    try {
      const response = await fetch(editingId ? `/api/admin/jobs/${editingId}` : '/api/admin/jobs', { method: editingId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(formToJob(form)) })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.message || 'Unable to save job post')
      await loadJobs(); resetForm(); setNotice({ type: 'success', text: editingId ? 'Job post updated successfully.' : 'Job post created successfully.' })
    } catch (error) { setNotice({ type: 'error', text: error.message }) } finally { setSaving(false) }
  }

  async function updateStatus(job) {
    const response = await fetch(`/api/admin/jobs/${job._id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ ...job, status: job.status === 'published' ? 'draft' : 'published' }) })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) return setNotice({ type: 'error', text: data.message || 'Unable to update job status' })
    await loadJobs(); setNotice({ type: 'success', text: data.job.status === 'published' ? 'Job is now live on Careers.' : 'Job moved back to drafts.' })
  }

  async function deleteJob(job) {
    const response = await fetch(`/api/admin/jobs/${job._id}`, { method: 'DELETE', credentials: 'include' })
    if (!response.ok) {
      setNotice({ type: 'error', text: 'Unable to delete job post' })
      return false
    }
    if (editingId === job._id) resetForm()
    await loadJobs(); setNotice({ type: 'success', text: 'Job post deleted.' })
    return true
  }

  return (
    <main className="admin-dashboard-shell admin-dashboard-no-sidebar">
      <AdminTopbar section={section} unreadInquiries={inquiryCount} onNavigate={onNavigate} onLogout={onLogout} />

      <section className="admin-dashboard-content" id="dashboard">
        {notice.text && <p className={notice.type === 'error' ? 'admin-form-error' : 'admin-form-success'} role="status">{notice.text}</p>}

        {section === 'dashboard' && <DashboardOverview admin={admin} jobs={jobs} inquiryCount={inquiryCount} applicationCount={applicationCount} />}
        {section === 'profile' && <AdminProfile admin={admin} onUpdated={onAdminUpdate} />}
        {section === 'projects' && <AdminProjects />}
        {section === 'inquiries' && <Inquiries onUnreadChange={setInquiryCount} />}
        {section === 'jobs' && (selectedJob ? <AdminJobDetail job={selectedJob} initialTab={selectedJobTab} onBack={() => setSelectedJob(null)} onEdit={editJob} /> : <AdminJobsPage jobs={jobs} form={form} editingId={editingId} editorOpen={editorOpen} loading={loading} saving={saving} onOpenEditor={openNewJob} onCloseEditor={resetForm} onFieldChange={updateField} onSave={saveJob} onEdit={editJob} onStatus={updateStatus} onDelete={deleteJob} onOpenDetail={openJobDetail} />)}
      </section>
    </main>
  )
}

export default JobsDashboard
