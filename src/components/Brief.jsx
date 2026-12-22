import { useId, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { industries, services } from '../data/services'
import { site } from '../data/site'
import { Arrow, Reveal } from './ui'

/*
  Project brief: mostly tap-to-choose.
  1. Field (one of the five, or "Not sure yet") -> its own options appear (multi-select, always with "Other").
  2. Industry, timeline, budget: single choice chips, each with "Other" where it makes sense.
  3. Contact details: name, company, email, phone (all required).
  4. One free text box at the very end.
  Sends through site.formEndpoint when set (e.g. Formspree), otherwise opens the visitor's email app pre-filled.
*/

const timelines = ['As soon as possible', 'Within a month', '1 to 3 months', 'Flexible']
const budgets = ['Under ₹1 lakh', '₹1 to 3 lakh', '₹3 to 10 lakh', '₹10 lakh +', 'Not sure yet']
const NOT_SURE = 'Not sure yet'
// Longest text each box accepts
const LIMITS = { name: 80, company: 120, email: 160, phone: 30, message: 1500, other: 120 }

function Chip({ selected, onClick, children, type = 'radio' }) {
  return (
    <button
      type="button"
      role={type}
      aria-checked={selected}
      className={`chip ${selected ? 'on' : ''}`}
      onClick={onClick}
    >
      <span className="chip-dot" aria-hidden="true" />
      {children}
    </button>
  )
}

function ChoiceGroup({ label, hint, options, value, onChange, multi = false, other, onOther, error, id }) {
  const isOn = (o) => (multi ? value.includes(o) : value === o)
  const toggle = (o) => {
    if (multi) onChange(isOn(o) ? value.filter((v) => v !== o) : [...value, o])
    else onChange(value === o ? '' : o)
  }
  const otherOn = isOn('Other')
  return (
    <fieldset className="choice" aria-describedby={error ? `${id}-err` : undefined}>
      <legend>
        {label}
        {hint && <span className="hint">{hint}</span>}
      </legend>
      <div className="chips" role={multi ? 'group' : 'radiogroup'}>
        {options.map((o) => (
          <Chip key={o} selected={isOn(o)} type={multi ? 'checkbox' : 'radio'} onClick={() => toggle(o)}>
            {o}
          </Chip>
        ))}
        {onOther && (
          <Chip selected={otherOn} type={multi ? 'checkbox' : 'radio'} onClick={() => toggle('Other')}>
            Other
          </Chip>
        )}
      </div>
      <AnimatePresence initial={false}>
        {otherOn && onOther && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
            <input className="other-input" maxLength={LIMITS.other} aria-label={`${label}: other`} placeholder="Tell us in a few words" value={other} onChange={(e) => onOther(e.target.value)} />
          </motion.div>
        )}
      </AnimatePresence>
      {error && (
        <p className="field-err" id={`${id}-err`} role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
const phoneOk = (v) => v.replace(/[^\d]/g, '').length >= 8

export function Brief({ defaultService = '' }) {
  const uid = useId()
  const initial = services.find((s) => s.id === defaultService || s.name === defaultService)
  const [field, setField] = useState(initial ? initial.name : '')
  const [subs, setSubs] = useState([])
  const [subOther, setSubOther] = useState('')
  const [industry, setIndustry] = useState('')
  const [industryOther, setIndustryOther] = useState('')
  const [timeline, setTimeline] = useState('')
  const [budget, setBudget] = useState('')
  const [form, setForm] = useState({ name: '', company: '', email: '', phone: '', message: '' })
  const [touched, setTouched] = useState({})
  const [tried, setTried] = useState(false)
  const [trap, setTrap] = useState('') // hidden box: people never see it, spam bots fill it in
  const [status, setStatus] = useState('idle') // idle | sending | sent | mailto | error

  const svc = services.find((s) => s.name === field)
  const errors = useMemo(() => {
    const e = {}
    if (!field) e.field = 'Pick what you need, or choose “Not sure yet”.'
    if (!form.name.trim()) e.name = 'Please add your name.'
    if (!form.company.trim()) e.company = 'Please add your company or brand name.'
    if (!emailOk(form.email)) e.email = 'Enter an email like name@company.com.'
    if (!phoneOk(form.phone)) e.phone = 'Enter a phone number with at least 8 digits.'
    return e
  }, [field, form])
  const show = (k) => (tried || touched[k]) && errors[k]

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }))

  function pickField(name) {
    setField(name)
    setSubs([])
    setSubOther('')
  }

  function summary() {
    const list = subs.map((s) => (s === 'Other' && subOther ? `Other: ${subOther}` : s)).join(', ')
    return [
      `Field: ${field}`,
      list && `Needs: ${list}`,
      industry && `Industry: ${industry === 'Other' && industryOther ? industryOther : industry}`,
      timeline && `Timeline: ${timeline}`,
      budget && `Budget: ${budget}`,
      '',
      `Name: ${form.name}`,
      `Company: ${form.company}`,
      `Email: ${form.email}`,
      `Phone: ${form.phone}`,
      '',
      form.message && `About the project:\n${form.message}`,
    ]
      .filter((l) => l !== false && l !== undefined && l !== null)
      .join('\n')
  }

  async function submit(e) {
    e.preventDefault()
    setTried(true)
    if (Object.keys(errors).length) {
      const first = ['field', 'name', 'company', 'email', 'phone'].find((k) => errors[k])
      document.getElementById(`${uid}-${first}`)?.focus?.()
      document.getElementById(`${uid}-${first}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    if (trap) {
      setStatus('sent')
      return
    }
    const body = summary()
    if (site.formEndpoint) {
      try {
        setStatus('sending')
        const r = await fetch(site.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...form, field, needs: subs, industry, timeline, budget, summary: body, _gotcha: trap }),
        })
        setStatus(r.ok ? 'sent' : 'error')
        return
      } catch {
        setStatus('error')
        return
      }
    }
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`New project: ${field} — ${form.company}`)}&body=${encodeURIComponent(body)}`
    setStatus('mailto')
  }

  return (
    <section id="contact" className="section tight brief-section" aria-labelledby={`${uid}-title`} style={{ scrollMarginTop: 90 }}>
      <div className="wrap">
        <Reveal className="brief">
          <div className="brief-intro">
            <span className="eyebrow">Start a Project</span>
            <h2 id={`${uid}-title`} className="h2">
              Tell us the dream. <em className="shine">We&rsquo;ll build the world.</em>
            </h2>
            <p className="lead">
              A few taps, a few details, and within one working day you&rsquo;ll hear back with an approach, a timeline and a
              first idea of the look.
            </p>
            <ul className="brief-contact">
              <li>
                <span>Email</span>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              {site.phone && (
                <li>
                  <span>Phone</span>
                  <a href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a>
                </li>
              )}
              {site.whatsapp && (
                <li>
                  <span>WhatsApp</span>
                  <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">
                    Message us
                  </a>
                </li>
              )}
            </ul>
          </div>

          {status === 'sent' ? (
            <div className="brief-done" role="status">
              <h3 className="h3">Thank you, {form.name.split(' ')[0]}.</h3>
              <p className="muted">Your brief is with us. We&rsquo;ll reply to {form.email} within one working day.</p>
            </div>
          ) : (
            <form className="brief-form" onSubmit={submit} noValidate>
              <div id={`${uid}-field`} tabIndex={-1}>
                <ChoiceGroup
                  id={`${uid}-f`}
                  label="What can we create for you?"
                  options={[...services.map((s) => s.name), NOT_SURE]}
                  value={field}
                  onChange={pickField}
                  error={show('field')}
                />
              </div>

              <AnimatePresence initial={false} mode="popLayout">
                {svc && (
                  <motion.div
                    key={svc.id}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                    className="sub-options"
                  >
                    <ChoiceGroup
                      id={`${uid}-s`}
                      label={`${svc.name}: what exactly?`}
                      hint="Choose all that apply"
                      options={svc.options}
                      value={subs}
                      onChange={setSubs}
                      multi
                      other={subOther}
                      onOther={setSubOther}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <ChoiceGroup
                id={`${uid}-i`}
                label="Your industry"
                options={industries}
                value={industry}
                onChange={setIndustry}
                other={industryOther}
                onOther={setIndustryOther}
              />
              <div className="brief-two">
                <ChoiceGroup id={`${uid}-t`} label="Timeline" options={timelines} value={timeline} onChange={setTimeline} />
                <ChoiceGroup id={`${uid}-b`} label="Budget" hint="Optional" options={budgets} value={budget} onChange={setBudget} />
              </div>

              <div className="fields">
                {[
                  ['name', 'Your name', 'text', 'name'],
                  ['company', 'Company or brand', 'text', 'organization'],
                  ['email', 'Email', 'email', 'email'],
                  ['phone', 'Phone', 'tel', 'tel'],
                ].map(([k, label, type, ac]) => (
                  <div className={`field ${show(k) ? 'has-err' : ''}`} key={k}>
                    <label htmlFor={`${uid}-${k}`}>
                      {label} <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id={`${uid}-${k}`}
                      name={k}
                      type={type}
                      autoComplete={ac}
                      inputMode={k === 'phone' ? 'tel' : undefined}
                      required
                      maxLength={LIMITS[k]}
                      aria-invalid={!!show(k)}
                      aria-describedby={show(k) ? `${uid}-${k}-err` : undefined}
                      value={form[k]}
                      onChange={set(k)}
                      onBlur={blur(k)}
                    />
                    {show(k) && (
                      <p className="field-err" id={`${uid}-${k}-err`}>
                        {errors[k]}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="field">
                <label htmlFor={`${uid}-message`}>Anything else we should know?</label>
                <textarea
                  id={`${uid}-message`}
                  name="message"
                  maxLength={LIMITS.message}
                  rows={4}
                  placeholder="Location, size, references, launch date, the feeling you want…"
                  value={form.message}
                  onChange={set('message')}
                />
              </div>

              <div className="sr-only" aria-hidden="true">
                <label htmlFor={`${uid}-trap`}>Leave this empty</label>
                <input id={`${uid}-trap`} name="_gotcha" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
              </div>

              <div className="brief-submit">
                <button className="btn btn-gold" type="submit" disabled={status === 'sending'}>
                  {status === 'sending' ? 'Sending…' : 'Send the brief'} <Arrow size={16} />
                </button>
                <p className="form-note" role="status">
                  {status === 'mailto' && 'If your email app opened, press send there and the brief reaches us. If nothing opened, use WhatsApp or write to us.'}
                  {status === 'error' && `Something went wrong. Your brief was not sent. Please use WhatsApp or email us at ${site.email}.`}
                  {status === 'idle' && 'Fields marked * are required.'}
                </p>
                {(status === 'mailto' || status === 'error') && site.whatsapp && (
                  <a className="btn btn-ghost" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(summary())}`} target="_blank" rel="noopener noreferrer">
                    Send on WhatsApp
                  </a>
                )}
              </div>
              <div className="form-note privacy-note">
                <strong>Your privacy.</strong> We ask for your name, company, email, phone and project details only to reply to
                your enquiry and prepare a proposal. We do not sell them or use them for advertising.
                {site.formEndpoint ? ' A form service delivers your brief to our inbox.' : ' Your brief reaches us through email or WhatsApp.'}{' '}
                To see, correct or delete your details, write to <a href={`mailto:${site.email}`}>{site.email}</a>.
              </div>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  )
}
