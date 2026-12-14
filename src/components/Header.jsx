import { useCallback, useRef, useState } from 'react'
import ProjectsDialog from './ProjectsDialog'

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [projectsOpen, setProjectsOpen] = useState(false)
  const projectAnchor = useRef(null)
  const [projectPosition, setProjectPosition] = useState({ top: 88, left: 12 })
  const closeProjects = useCallback(() => setProjectsOpen(false), [])
  const closeMenu = () => setMenuOpen(false)

  return (
    <><header className="nav-wrap">
      <a href="/#top" className="wordmark" aria-label="Shreesarv Intelligence home" onClick={closeMenu}>
        <img className="brand-logo" src="/Shree-Logo.png" alt="Shreesarv Intelligence Tech Pvt. Ltd." />
      </a>
      <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label="Toggle navigation">
        <span></span><span></span>
      </button>
      <nav className={menuOpen ? 'open' : ''} aria-label="Main navigation">
        <a href="/#about" onClick={closeMenu}>What we are</a>
        <a href="/#services" onClick={closeMenu}>What we do</a>
        <a href="/#approach" onClick={closeMenu}>Approach</a>
        <a ref={projectAnchor} href="#projects" aria-haspopup="dialog" aria-expanded={projectsOpen} onClick={(event) => { event.preventDefault(); const rect = event.currentTarget.getBoundingClientRect(); setProjectPosition({ top: rect.bottom + 12, left: Math.max(12, Math.min(rect.left, window.innerWidth - 292)) }); setProjectsOpen((open) => !open) }}>Projects</a>
        <a href="/#capabilities" onClick={closeMenu}>Capabilities</a>
        <a href="/#careers" onClick={closeMenu}>Careers</a>
        <a href="/#contact" className="nav-cta" onClick={closeMenu}>Let's connect</a>
      </nav>
    </header>{projectsOpen && <ProjectsDialog onClose={closeProjects} anchorRef={projectAnchor} initialPosition={projectPosition} />}</>
  )
}

export default Header
