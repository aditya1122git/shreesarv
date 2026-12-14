import { useEffect, useState } from 'react'
import AdminLogin from './AdminLogin'
import JobsDashboard from './JobsDashboard'
import routes from './adminRoutes'
import AdminLoader from './AdminLoader'
import './Admin.css'

function sectionFromPath() {
  const path = window.location.pathname.replace(/\/+$/, '')
  if (path === routes.jobs) return 'jobs'
  if (path === routes.inquiries) return 'inquiries'
  if (path === routes.profile) return 'profile'
  if (path === routes.projects) return 'projects'
  return 'dashboard'
}

function AdminPortal() {
  const [status, setStatus] = useState('checking')
  const [admin, setAdmin] = useState(null)
  const [section, setSection] = useState(sectionFromPath)

  useEffect(() => {
    let active = true

    async function checkSession() {
      try {
        const response = await fetch('/api/auth/me', { credentials: 'include' })

        if (!response.ok) {
          if (active) setStatus('signed-out')
          return
        }

        const data = await response.json()
        if (active) {
          setAdmin(data.admin)
          const nextSection = window.location.pathname === '/admin/login' ? 'dashboard' : sectionFromPath()
          window.history.replaceState({ adminSection: nextSection }, '', routes[nextSection])
          setSection(nextSection)
          setStatus('signed-in')
        }
      } catch {
        if (active) setStatus('signed-out')
      }
    }

    checkSession()
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (status !== 'signed-in') return undefined

    const currentSection = sectionFromPath()
    window.history.replaceState({ adminGuard: 'base', adminSection: currentSection }, '', routes[currentSection])
    window.history.pushState({ adminGuard: 'active', adminSection: currentSection }, '', routes[currentSection])

    function logoutOnBack() {
      fetch('/api/auth/logout', { method: 'POST', credentials: 'include', keepalive: true })
        .finally(() => window.location.replace('/'))
    }

    window.addEventListener('popstate', logoutOnBack)
    return () => window.removeEventListener('popstate', logoutOnBack)
  }, [status])

  async function logoutAndGoHome() {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    }).catch(() => undefined)
    window.location.replace('/')
  }

  function navigate(nextSection) {
    window.history.replaceState({ adminGuard: 'active', adminSection: nextSection }, '', routes[nextSection])
    setSection(nextSection)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleLogin(authenticatedAdmin) {
    window.history.replaceState({ adminSection: 'dashboard' }, '', routes.dashboard)
    setAdmin(authenticatedAdmin)
    setSection('dashboard')
    setStatus('signed-in')
  }

  if (status === 'checking') {
    return (
      <main className="admin-loading">
        <AdminLoader label="Checking secure session…" />
      </main>
    )
  }

  if (status === 'signed-out') {
    if (window.location.pathname !== '/admin/login') {
      window.history.replaceState({}, '', '/admin/login')
    }
    return <AdminLogin onSuccess={handleLogin} />
  }

  return <JobsDashboard admin={admin} section={section} onNavigate={navigate} onLogout={logoutAndGoHome} onAdminUpdate={setAdmin} />
}

export default AdminPortal
