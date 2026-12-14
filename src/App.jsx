import { useEffect } from 'react'
import './App.css'
import Header from './components/Header'
import Hero from './components/Hero'
import Ticker from './components/Ticker'
import About from './components/About'
import Services from './components/Services'
import Approach from './components/Approach'
import Spotlight from './components/Spotlight'
import Capabilities from './components/Capabilities'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Careers from './components/Careers'
import AdminPortal from './admin/AdminPortal'
import CareerDetail from './components/CareerDetail'

function App() {
  const currentPath = window.location.pathname.replace(/\/+$/, '') || '/'
  const isAdminRoute = ['/admin/login', '/admin/dashboard', '/admin/jobs', '/admin/inquiries', '/admin/profile', '/admin/projects'].includes(currentPath)
  const careerMatch = currentPath.match(/^\/careers\/([^/]+)$/)

  useEffect(() => {
    if (isAdminRoute) return undefined

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('visible')),
      { threshold: 0.12 },
    )

    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [isAdminRoute])

  if (isAdminRoute) {
    return <AdminPortal />
  }

  if (careerMatch) {
    return <CareerDetail slug={decodeURIComponent(careerMatch[1])} />
  }

  return (
    <div className="site-shell">
      <Header />
      <main id="top">
        <Hero />
        <Ticker />
        <About />
        <Services />
        <Approach />
        <Spotlight />
        <Capabilities />
        <Careers />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}

export default App
