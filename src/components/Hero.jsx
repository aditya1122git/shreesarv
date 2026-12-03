import { useCallback, useRef, useState, useSyncExternalStore } from 'react'

function useMediaQuery(query) {
  const subscribe = useCallback((notify) => {
    const media = window.matchMedia(query)
    media.addEventListener('change', notify)
    return () => media.removeEventListener('change', notify)
  }, [query])
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
}

function Hero() {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [failedSource, setFailedSource] = useState(null)
  const mobile = useMediaQuery('(max-width: 900px) and (orientation: portrait)')
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const variant = mobile ? 'mobile' : 'desktop'
  const source = `/hero-video/shreesarv-reel-${variant}.mp4`
  const poster = `/hero-video/shreesarv-reel-${variant}-poster.jpg`
  const canPlay = !reducedMotion && failedSource !== source

  async function toggleVideo() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      try { await video.play() } catch { setPlaying(false) }
    } else video.pause()
  }

  return (
    <section className="hero-section hero-story" aria-labelledby="hero-title">
      <div className="hero-media" aria-hidden="true">
        <img className="hero-story-poster" src={poster} alt="" fetchPriority="high" />
        {canPlay && <video
          key={source}
          ref={videoRef}
          src={source}
          autoPlay muted loop playsInline preload="auto"
          poster={poster}
          onLoadStart={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => { setPlaying(false); setFailedSource(source) }}
        />}
      </div>
      <div className="hero-accessible-copy">
        <h1 id="hero-title">Technology that turns Vision into Reality.</h1>
        <p>Shreesarv Intelligence: 13 capabilities across software development, AI, digital services, infrastructure and technology consulting. Explore all services below.</p>
      </div>
      <div className="hero-story-actions">
        <a className="button button-primary" href="#services">Explore services</a>
        <a className="text-link" href="#about">About us</a>
      </div>
      {canPlay && <button className="hero-video-toggle" type="button" onClick={toggleVideo} aria-label={playing ? 'Pause hero video' : 'Play hero video'}>
        <i aria-hidden="true" className={`fa-solid ${playing ? 'fa-pause' : 'fa-play'}`}></i>
        <span>{playing ? 'Pause' : 'Play'}</span>
      </button>}
    </section>
  )
}

export default Hero
