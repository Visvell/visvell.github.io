import { services } from '../data/services'
import { Arrow, Emblem } from '../components/ui'

export default function NotFound() {
  return (
    <section className="section" style={{ minHeight: '80vh', display: 'grid', placeItems: 'center', paddingTop: 140 }}>
      <div className="wrap" style={{ textAlign: 'center', display: 'grid', justifyItems: 'center', gap: 22 }}>
        <Emblem size={72} tone="gold" />
        <h1 className="h2">
          This world <em>doesn&rsquo;t exist yet.</em>
        </h1>
        <p className="lead">The page you were looking for has moved or never existed. Try one of these instead.</p>
        <div className="btn-row" style={{ justifyContent: 'center' }}>
          <a className="btn btn-primary" href="/">
            Back to home <Arrow size={16} />
          </a>
          {services.map((s) => (
            <a key={s.id} className="btn btn-ghost" href={s.path}>
              {s.name}
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
