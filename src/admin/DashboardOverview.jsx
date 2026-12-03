function DashboardOverview({ admin, jobs, inquiryCount, applicationCount }) {
  const publishedCount = jobs.filter((job) => job.status === 'published').length

  return (
    <section className="admin-page-view">
      <header className="admin-dashboard-header">
        <div><p className="admin-kicker">Administration</p><h1>Welcome, {admin?.name || 'Administrator'}</h1><p>Manage job posts and project inquiries.</p></div>
        <div className="admin-profile-chip"><span>{(admin?.name || 'A').charAt(0).toUpperCase()}</span><div><strong>{admin?.name}</strong><small>{admin?.email}</small></div></div>
      </header>
      <section className="admin-stat-grid admin-job-stats" aria-label="Job post overview">
        <article><i className="fa-solid fa-briefcase"></i><span>Total roles</span><strong>{jobs.length}</strong></article>
        <article><i className="fa-solid fa-bullhorn"></i><span>Published</span><strong>{publishedCount}</strong></article>
        <article><i className="fa-solid fa-file-pen"></i><span>Drafts</span><strong>{jobs.length - publishedCount}</strong></article>
        <article><i className="fa-solid fa-inbox"></i><span>Inquiries</span><strong>{inquiryCount}</strong></article>
        <article><i className="fa-solid fa-file-signature"></i><span>Applications</span><strong>{applicationCount}</strong></article>
      </section>
      <div className="admin-welcome-panel"><div><i className="fa-solid fa-chart-simple"></i></div><section><p className="admin-kicker">Quick overview</p><h2>Your admin workspace</h2><p>Manage careers from Job Posts and customer requests from Inquiries.</p></section></div>
    </section>
  )
}

export default DashboardOverview
