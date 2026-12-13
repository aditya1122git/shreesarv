import { useState } from 'react'

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="nav-wrap">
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
        <a href="/#" onClick={closeMenu}>Projects</a>
        <a href="/#capabilities" onClick={closeMenu}>Capabilities</a>
        <a href="/#careers" onClick={closeMenu}>Careers</a>
        <a href="/#contact" className="nav-cta" onClick={closeMenu}>Let's connect</a>
      </nav>
    </header>
  )
}

export default Header
