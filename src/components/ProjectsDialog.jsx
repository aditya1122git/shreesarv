import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export default function ProjectsDialog({ onClose, anchorRef, initialPosition }) {
  const [projects, setProjects] = useState([])
  const [status, setStatus] = useState('Loading projects…')
  const dialog = useRef(null)
  const [position, setPosition] = useState(initialPosition)
  useEffect(() => {
    const controller = new AbortController()
    const previousFocus = document.activeElement
    dialog.current?.focus()
    function outside(event) { if (!dialog.current?.contains(event.target) && !anchorRef.current?.contains(event.target)) onClose() }
    function reposition() {
      const rect = anchorRef.current?.getBoundingClientRect()
      setPosition({ top: (rect?.bottom || 76) + 12, left: Math.max(12, Math.min(rect?.left || 12, window.innerWidth - 292)) })
    }
    function keyboard(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', keyboard)
    document.addEventListener('pointerdown', outside)
    window.addEventListener('resize', reposition)
    fetch('/api/projects', { signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error('Unable to load projects. Please try again.')
      const data = await response.json()
      setProjects(data.projects || []); setStatus(data.projects?.length ? '' : 'No projects available yet.')
    }).catch((error) => { if (error.name !== 'AbortError') setStatus(error.message) })
    return () => { controller.abort(); document.removeEventListener('keydown', keyboard); document.removeEventListener('pointerdown', outside); window.removeEventListener('resize', reposition); previousFocus?.focus() }
  }, [onClose, anchorRef])
  return createPortal(<section ref={dialog} tabIndex={-1} style={position} className="projects-popover" role="dialog" aria-label="Projects"><header><strong>Projects</strong><button type="button" onClick={onClose} aria-label="Close projects"><i className="fa-solid fa-xmark"></i></button></header>{status && <p role="status">{status}</p>}<div>{projects.map((project) => <a key={project._id} href={project.url} target="_blank" rel="noopener noreferrer" onClick={onClose}><span>{project.name}</span><i className="fa-solid fa-arrow-up-right-from-square"></i></a>)}</div></section>, document.body)
}
