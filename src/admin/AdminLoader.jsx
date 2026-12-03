function AdminLoader({ compact = false, label = 'Loading workspace…' }) {
  return (
    <div className={`brand-loader ${compact ? 'compact' : ''}`} role="status" aria-live="polite">
      <div className="brand-loader-mark" aria-hidden="true">
        <span></span><span></span>
        <img src="/Shree-Logo.png" alt="" />
      </div>
      <p>{label}</p>
    </div>
  )
}

export default AdminLoader
