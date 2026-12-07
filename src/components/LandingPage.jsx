import {
  ArrowRight,
  BarChart2,
  CheckSquare,
  ChevronDown,
  Crosshair,
  Headphones,
  Menu,
  Palette,
  Sparkles,
  Target,
  Timer,
  X,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { memo, useEffect, useRef, useState } from 'react'
import { ATMOSPHERES } from '../utils/themes'
import { KenshoLogo } from './KenshoLogo'
import { LandingPreview } from './LandingPreview'
import { GitHubIcon, LinkedInIcon } from './SocialIcons'

const CREATOR_LINKS = {
  linkedin: 'https://www.linkedin.com/in/anandgopaltiwary/',
  github: 'https://github.com/AnandGotGlitched',
}

const FEATURES = [
  {
    id: 'tasks',
    title: 'Smart Task Management',
    description: 'Organize priorities and take control of your day.',
    icon: CheckSquare,
    accent: 'violet',
    href: '/app/tasks',
    actionLabel: 'Open Tasks',
  },
  {
    id: 'sessions',
    title: 'Focus Sessions',
    description: 'Use the Pomodoro timer to work with intention.',
    icon: Timer,
    accent: 'cyan',
    href: '/app/focus',
    actionLabel: 'Open Focus',
  },
  {
    id: 'insights',
    title: 'Focus Insights',
    description: 'Understand your productivity and track your progress.',
    icon: BarChart2,
    accent: 'violet',
    href: '/app/insights',
    actionLabel: 'Open Insights',
  },
  {
    id: 'one-thing',
    title: 'One Thing Mode',
    description: 'Eliminate distractions and focus on what matters.',
    icon: Crosshair,
    accent: 'cyan',
    href: '/app/focus?mode=one-thing',
    actionLabel: 'Enter One Thing Mode',
  },
  {
    id: 'sounds',
    title: 'Focus Sounds',
    description: 'Create an atmosphere that helps you concentrate.',
    icon: Headphones,
    accent: 'violet',
    href: '/app/focus?section=sounds',
    actionLabel: 'Open Soundscapes',
  },
  {
    id: 'goals',
    title: 'Daily Goals',
    description: 'Turn small consistent actions into progress.',
    icon: Target,
    accent: 'cyan',
    href: '/app?section=daily-goal',
    actionLabel: 'View Daily Goal',
  },
]

const STEPS = [
  {
    number: '01',
    title: 'Clear your mind.',
    description: 'Organize your tasks and decide what matters.',
  },
  {
    number: '02',
    title: 'Enter your focus.',
    description: 'Start a focus session and eliminate distractions.',
  },
  {
    number: '03',
    title: 'See your progress.',
    description: 'Track your consistency and celebrate meaningful progress.',
  },
]

const THEME_TEXT_COLOR = {
  kensho: '#f4f4f8',
  'neon-tokyo': '#f6f7ff',
  'noir-cinema': '#f5f5f7',
  dreamscape: '#eef4ef',
  orbital: '#eff6ff',
  'dark-academia': '#f4ece0',
}

export const LandingPage = memo(function LandingPage({ onOpenDashboard }) {
  const [isStuck, setIsStuck] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [selectedThemeId, setSelectedThemeId] = useState('kensho')
  const [currentYear] = useState(() => new Date().getFullYear())
  const stuckSentinelRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    const sentinel = stuckSentinelRef.current
    if (!sentinel || typeof IntersectionObserver === 'undefined') {
      return undefined
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStuck(!entry.isIntersecting)
      },
      { threshold: 0 },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!mobileNavOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileNavOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileNavOpen])

  const handleOpenDashboard = (event) => {
    if (event) event.preventDefault()
    setMobileNavOpen(false)
    onOpenDashboard('/app')
  }

  const handleOpenDestination = (href, event) => {
    if (event) event.preventDefault()
    setMobileNavOpen(false)
    onOpenDashboard(href)
  }

  const handleScrollTo = (sectionId, event) => {
    if (event) event.preventDefault()
    setMobileNavOpen(false)
    const target = document.getElementById(sectionId)
    if (!target) return
    target.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  const revealProps = (delay = 0) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.18 },
          transition: {
            duration: 0.42,
            delay,
            ease: [0.22, 1, 0.36, 1],
          },
        }

  const selectedTheme =
    ATMOSPHERES.find((item) => item.id === selectedThemeId) ?? ATMOSPHERES[0]

  return (
    <div id="top" className="lp-root">
      <a href="#lp-main" className="skip-link">
        Skip to main content
      </a>

      <div ref={stuckSentinelRef} className="lp-stuck-sentinel" aria-hidden="true" />

      <div className={`lp-header-wrap ${isStuck ? 'is-stuck' : ''}`}>
        <header className="lp-navbar">
          <div className="lp-navbar__inner">
            <a
              href="#top"
              className="lp-brand-link"
              onClick={(e) => handleScrollTo('top', e)}
              aria-label="KENSHŌ home"
            >
              <KenshoLogo compact />
            </a>

            <nav className="lp-nav" aria-label="Primary navigation">
              <ul className="lp-nav__list">
                <li>
                  <a
                    href="#features"
                    className="lp-nav__link"
                    onClick={(e) => handleScrollTo('features', e)}
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#atmospheres"
                    className="lp-nav__link"
                    onClick={(e) => handleScrollTo('atmospheres', e)}
                  >
                    Atmospheres
                  </a>
                </li>
                <li>
                  <a
                    href="#about"
                    className="lp-nav__link"
                    onClick={(e) => handleScrollTo('about', e)}
                  >
                    About
                  </a>
                </li>
              </ul>
            </nav>

            <div className="lp-navbar__actions">
              <a
                href="/app"
                className="lp-btn lp-btn--primary lp-navbar__cta"
                onClick={handleOpenDashboard}
              >
                <span>Open Dashboard</span>
                <ArrowRight size={15} aria-hidden="true" />
              </a>

              <button
                type="button"
                className="lp-mobile-toggle"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                aria-expanded={mobileNavOpen}
                aria-controls="lp-mobile-menu"
                aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              >
                {mobileNavOpen ? (
                  <X size={20} aria-hidden="true" />
                ) : (
                  <Menu size={20} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {mobileNavOpen && (
            <nav
              id="lp-mobile-menu"
              className="lp-mobile-menu"
              aria-label="Mobile navigation"
            >
              <a
                href="#features"
                className="lp-mobile-menu__link"
                onClick={(e) => handleScrollTo('features', e)}
              >
                Features
              </a>
              <a
                href="#atmospheres"
                className="lp-mobile-menu__link"
                onClick={(e) => handleScrollTo('atmospheres', e)}
              >
                Atmospheres
              </a>
              <a
                href="#about"
                className="lp-mobile-menu__link"
                onClick={(e) => handleScrollTo('about', e)}
              >
                About
              </a>
              <a
                href="/app"
                className="lp-btn lp-btn--primary lp-mobile-menu__cta"
                onClick={handleOpenDashboard}
              >
                <span>Open Dashboard</span>
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            </nav>
          )}
        </header>
      </div>

      <main id="lp-main" className="lp-main">
        {/* Hero */}
        <section className="lp-hero" aria-labelledby="lp-hero-title">
          <div className="lp-ambient" aria-hidden="true">
            <div className="lp-ambient__orb lp-ambient__orb--violet" />
            <div className="lp-ambient__orb lp-ambient__orb--cyan" />
            <div className="lp-ambient__grid" />
          </div>

          <div className="lp-container lp-hero__content">
            <motion.div
              className="lp-hero__copy"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="lp-pill">
                <Sparkles size={13} aria-hidden="true" />
                <span>KENSHŌ · Personal Focus Workspace</span>
              </span>

              <h1 id="lp-hero-title" className="lp-hero__title">
                <span className="lp-hero__line">Your time.</span>
                <span className="lp-hero__line">Your focus.</span>
                <span className="lp-hero__line lp-hero__line--accent">
                  Your breakthrough.
                </span>
              </h1>

              <p className="lp-hero__subtitle">
                KENSHŌ helps you cut through the noise, build better habits, and
                make meaningful progress every day.
              </p>

              <div className="lp-hero__ctas">
                <a
                  href="/app"
                  className="lp-btn lp-btn--primary lp-btn--lg"
                  onClick={handleOpenDashboard}
                >
                  <span>Start Focusing</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
                <a
                  href="#features"
                  className="lp-btn lp-btn--ghost lp-btn--lg"
                  onClick={(e) => handleScrollTo('features', e)}
                >
                  <span>Explore Features</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </a>
              </div>
            </motion.div>

            <motion.div
              className="lp-hero__preview"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <LandingPreview onOpenDashboard={onOpenDashboard} />
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="lp-section"
          aria-labelledby="lp-features-title"
        >
          <div className="lp-container">
            <motion.header className="lp-section-head" {...revealProps()}>
              <span className="lp-kicker">Features</span>
              <h2 id="lp-features-title" className="lp-section-title">
                Calm by design. Built for deep work.
              </h2>
              <p className="lp-section-subtitle">
                Less noise, more clarity. Every tool inside KENSHŌ works together
                in one distraction-free workspace stored directly in your browser.
              </p>
            </motion.header>

            <div className="lp-features-grid">
              {FEATURES.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <motion.div
                    key={feature.id}
                    className="lp-feature-item"
                    {...revealProps(index * 0.04)}
                  >
                    <a
                      href={feature.href}
                      className={`lp-feature-link lp-feature-link--${feature.accent}`}
                      onClick={(e) => handleOpenDestination(feature.href, e)}
                    >
                      <article
                        className={`lp-feature-card lp-feature-card--${feature.accent}`}
                      >
                        <div className="lp-feature-card__top">
                          <div
                            className={`lp-feature-icon lp-feature-icon--${feature.accent}`}
                            aria-hidden="true"
                          >
                            <Icon size={20} />
                          </div>
                          <span
                            className="lp-feature-card__indicator"
                            aria-hidden="true"
                          >
                            <span>{feature.actionLabel}</span>
                            <ArrowRight
                              size={14}
                              className="lp-feature-card__arrow"
                            />
                          </span>
                        </div>
                        <h3 className="lp-feature-card__title">
                          {feature.title}
                        </h3>
                        <p className="lp-feature-card__desc">
                          {feature.description}
                        </p>
                      </article>
                    </a>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Atmospheres */}
        <section
          id="atmospheres"
          className="lp-section lp-section--tinted"
          aria-labelledby="lp-atmospheres-title"
        >
          <div className="lp-container">
            <motion.header className="lp-section-head" {...revealProps()}>
              <span className="lp-kicker">
                <Palette size={13} aria-hidden="true" />
                <span>Atmospheres</span>
              </span>
              <h2 id="lp-atmospheres-title" className="lp-section-title">
                Six visual themes. One quiet workspace.
              </h2>
              <p className="lp-section-subtitle">
                Atmospheres are customizable visual themes inside KENSHŌ
                Settings — not separate applications. Keep all of your tasks,
                sessions, and soundscapes while shifting the mood to match your
                environment.
              </p>
            </motion.header>

            <div className="lp-themes-grid">
              {ATMOSPHERES.map((theme, index) => {
                const [canvas, card, primary, secondary] = theme.swatches
                const textColor = THEME_TEXT_COLOR[theme.id] ?? '#f4f4f8'
                const isSelected = selectedThemeId === theme.id
                const displayName =
                  theme.id === 'kensho' ? 'KENSHŌ' : theme.name

                return (
                  <motion.button
                    key={theme.id}
                    type="button"
                    className={`lp-theme-card ${isSelected ? 'lp-theme-card--selected' : ''}`}
                    style={{
                      '--theme-canvas': canvas,
                      '--theme-card': card,
                      '--theme-primary': primary,
                      '--theme-secondary': secondary,
                      '--theme-text': textColor,
                    }}
                    onClick={() => setSelectedThemeId(theme.id)}
                    aria-pressed={isSelected}
                    {...revealProps(index * 0.04)}
                  >
                    <div className="lp-theme-stage" aria-hidden="true">
                      <div className="lp-theme-stage__bar">
                        <span className="lp-theme-stage__pill">Focus</span>
                        <span className="lp-theme-stage__timer mono">25:00</span>
                      </div>
                      <div className="lp-theme-stage__card">
                        <span className="lp-theme-stage__line lp-theme-stage__line--lg" />
                        <span className="lp-theme-stage__line lp-theme-stage__line--sm" />
                      </div>
                    </div>

                    <div className="lp-theme-card__body">
                      <div className="lp-theme-card__top">
                        <div>
                          <h3 className="lp-theme-card__title">
                            {displayName}
                          </h3>
                          <p className="lp-theme-card__tagline">
                            {theme.tagline}
                          </p>
                        </div>
                        <div className="lp-theme-swatches" aria-hidden="true">
                          {theme.swatches.map((hex) => (
                            <span
                              key={hex}
                              className="lp-theme-swatch"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="lp-theme-card__desc">
                        {theme.description}
                      </p>
                    </div>
                  </motion.button>
                )
              })}
            </div>

            <div className="lp-theme-note">
              <span>
                Selected theme preview:{' '}
                <strong>
                  {selectedTheme.id === 'kensho'
                    ? 'KENSHŌ'
                    : selectedTheme.name}
                </strong>{' '}
                — switch themes anytime from Settings inside the dashboard.
              </span>
              <a
                href="/app"
                className="lp-theme-note__link"
                onClick={handleOpenDashboard}
              >
                <span>Open Dashboard</span>
                <ArrowRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="about"
          className="lp-section"
          aria-labelledby="lp-how-title"
        >
          <div className="lp-container">
            <motion.header className="lp-section-head" {...revealProps()}>
              <span className="lp-kicker">How it works</span>
              <h2 id="lp-how-title" className="lp-section-title">
                A simple rhythm for meaningful days.
              </h2>
            </motion.header>

            <ol className="lp-steps-grid">
              {STEPS.map((step, index) => (
                <motion.li
                  key={step.number}
                  className="lp-step-card"
                  {...revealProps(index * 0.06)}
                >
                  <span className="lp-step-card__num mono">{step.number}</span>
                  <h3 className="lp-step-card__title">{step.title}</h3>
                  <p className="lp-step-card__desc">{step.description}</p>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>

        {/* Meet the Creator */}
        <section
          id="creator"
          className="lp-section lp-section--creator"
          aria-labelledby="lp-creator-title"
        >
          <div className="lp-container">
            <motion.header className="lp-section-head" {...revealProps()}>
              <span className="lp-kicker">Creator</span>
              <h2 id="lp-creator-title" className="lp-section-title">
                Meet the Creator
              </h2>
            </motion.header>

            <motion.div className="lp-creator-card" {...revealProps(0.05)}>
              <div className="lp-creator-avatar-wrap">
                <img
                  src="/images/kensho-profile-photo.png"
                  alt="Anand Gopal Tiwary"
                  className="lp-creator-avatar"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div className="lp-creator-info">
                <h3 className="lp-creator-name">Anand Gopal Tiwary</h3>
                <p className="lp-creator-bio">
                  Building KENSHŌ to help people find clarity, build consistency
                  and take control of their time.
                </p>

                <div className="lp-creator-socials">
                  <a
                    href={CREATOR_LINKS.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lp-social-pill"
                    aria-label="Anand Gopal Tiwary on LinkedIn"
                  >
                    <LinkedInIcon size={16} />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href={CREATOR_LINKS.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lp-social-pill"
                    aria-label="Anand Gopal Tiwary on GitHub"
                  >
                    <GitHubIcon size={16} />
                    <span>GitHub</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="lp-cta-section" aria-labelledby="lp-final-cta-title">
          <div className="lp-container">
            <motion.div className="lp-final-cta" {...revealProps()}>
              <div className="lp-final-cta__glow" aria-hidden="true" />
              <h2 id="lp-final-cta-title" className="lp-final-cta__title">
                Make today count.
              </h2>
              <p className="lp-final-cta__subtitle">
                Less noise. More clarity. Your next breakthrough starts here.
              </p>
              <a
                href="/app"
                className="lp-btn lp-btn--primary lp-btn--lg"
                onClick={handleOpenDashboard}
              >
                <span>Enter KENSHŌ</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-container lp-footer__inner">
          <div className="lp-footer__brand">
            <KenshoLogo compact />
            <p className="lp-footer__tagline">
              Own your time. Find your focus.
            </p>
          </div>

          <nav className="lp-footer__nav" aria-label="Footer navigation">
            <a
              href="#features"
              className="lp-footer__link"
              onClick={(e) => handleScrollTo('features', e)}
            >
              Features
            </a>
            <a
              href="#atmospheres"
              className="lp-footer__link"
              onClick={(e) => handleScrollTo('atmospheres', e)}
            >
              Atmospheres
            </a>
            <a
              href="#about"
              className="lp-footer__link"
              onClick={(e) => handleScrollTo('about', e)}
            >
              About
            </a>
            <a
              href="/app"
              className="lp-footer__link lp-footer__link--accent"
              onClick={handleOpenDashboard}
            >
              Open Dashboard
            </a>
          </nav>

          <div className="lp-footer__meta">
            <div className="lp-footer__socials">
              <a
                href={CREATOR_LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="lp-footer__social-btn"
                aria-label="Anand Gopal Tiwary on LinkedIn"
                title="LinkedIn"
              >
                <LinkedInIcon size={16} />
              </a>
              <a
                href={CREATOR_LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                className="lp-footer__social-btn"
                aria-label="Anand Gopal Tiwary on GitHub"
                title="GitHub"
              >
                <GitHubIcon size={16} />
              </a>
            </div>
            <span className="lp-footer__dot" aria-hidden="true">
              ·
            </span>
            <span>© {currentYear} KENSHŌ</span>
            <span className="lp-footer__dot" aria-hidden="true">
              ·
            </span>
            <span>Made with focus.</span>
          </div>
        </div>
      </footer>
    </div>
  )
})
