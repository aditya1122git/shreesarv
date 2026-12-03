import { services } from '../data/services'

function Services() {
  return (
    <section id="services" className="section services-section">
      <div className="section-label light reveal">02 / WHAT WE DO</div>
      <div className="section-heading reveal">
        <h2>Capabilities for the<br /><span>complete digital journey.</span></h2>
        <p>From requirement discovery to deployment, monitoring and long-term support.</p>
      </div>
      <div className="service-grid service-grid-all">
        {services.map((service, index) => (
          <article className="service-card reveal" key={service.title}>
            <div className="service-image"><img src={service.image} alt="" loading="lazy" /></div>
            <div className="service-top"><span>{String(index + 1).padStart(2, '0')}</span><i className={`fa-solid ${service.icon}`}></i></div>
            <h3>{service.title}</h3>
            <p>{service.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Services
