
'use client';

import { useState, useEffect, type FormEvent } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import styles from './home.module.css';

/* =========================================
   SOCIAL NETWORKS
========================================= */

const socialLinks = {
  instagram: 'https://www.instagram.com/bsn.visualstudio/',
  tiktok: 'https://www.tiktok.com/@VOTRE_PSEUDO',
};

/* =========================================
   PROJECTS
========================================= */

const projects = [
  {
    number: '01',
    title: 'Automotive',
    category: 'Automotive culture',
    image: '/automotive.jpg',
    href: '/automotive',
    description: 'Machines, passion & perspectives.',
  },
  {
    number: '02',
    title: 'Motion',
    category: 'Film & visual production',
    image: '/motion.jpg',
    href: '/motion',
    description: 'Stories beyond the frame.',
  },
];

export default function Home() {
  const [menu, setMenu] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  const [contactStatus, setContactStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [isSending, setIsSending] = useState(false);

  /* =========================================
     SCROLL ANIMATIONS
  ========================================= */

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.visible);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    document
      .querySelectorAll(`.${styles.reveal}`)
      .forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  /* =========================================
     KEYBOARD
  ========================================= */

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenu(false);
        setContactOpen(false);
      }
    };

    window.addEventListener('keydown', close);

    return () => {
      window.removeEventListener('keydown', close);
    };
  }, []);

  /* =========================================
     MODAL SCROLL LOCK
  ========================================= */

  useEffect(() => {
    if (!contactOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [contactOpen]);

  /* =========================================
     CONTACT
  ========================================= */

  const openContact = () => {
    setContactStatus(null);
    setContactOpen(true);
  };

  const submitContact = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    setIsSending(true);
    setContactStatus(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
          message: formData.get('message'),
          company: formData.get('company'),
        }),
      });

      const result = (await response.json()) as {
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          result.error || 'Impossible d’envoyer le message.'
        );
      }

      setContactStatus({
        type: 'success',
        message:
          result.message ||
          'Votre message a bien été envoyé.',
      });

      form.reset();
    } catch (error) {
      setContactStatus({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Une erreur est survenue. Réessayez dans quelques instants.',
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className={styles.site} id="home">

      {/* =====================================
          NAVIGATION
      ===================================== */}

      <header className={styles.header}>

        <a
          href="#home"
          className={styles.brand}
          aria-label="BSN — Accueil"
        >
          <img
            src="/hero.jpg"
            alt="BSN."
          />
        </a>

        <nav
          id="main-navigation"
          className={`${styles.navigation} ${
            menu ? styles.navigationOpen : ''
          }`}
        >
          <a
            href="#work"
            onClick={() => setMenu(false)}
          >
            Work
          </a>

          <a
            href="#studio"
            onClick={() => setMenu(false)}
          >
            Studio
          </a>

          <a
            href="#contact"
            onClick={() => setMenu(false)}
          >
            Contact ↗
          </a>
        </nav>

        <button
          type="button"
          className={styles.menuButton}
          onClick={() => setMenu((previous) => !previous)}
          aria-expanded={menu}
          aria-controls="main-navigation"
        >
          {menu ? 'Close −' : 'Menu +'}
        </button>

      </header>

      <main>

        {/* =====================================
            HERO
        ===================================== */}

        <section className={styles.hero}>

          <div className={styles.heroMeta}>
            <div className={styles.heroMetaGroup}>
              <span>Independent visual studio</span>
              <span className={styles.status}>
                <i />
                Available for projects
              </span>
            </div>
            <span>France — Est. 2026</span>
          </div>

          <div className={styles.heroHeading}>

            <h1>
              Made to
              <br />
              be felt
            </h1>

            <div className={styles.heroDescription}>
              <a
                href="#work"
                className={styles.discover}
              >
                Découvrir nos projets ↘
              </a>

            </div>

          </div>

          <Link
            href="/automotive"
            className={styles.heroVisual}
            aria-label="Découvrir Automotive"
          >

            <img
              src="/automotive.jpg"
              alt="BSN Automotive photography"
              fetchPriority="high"
            />

            <div className={styles.heroVisualOverlay}>
              <span>BSN® / VISUAL EXPLORATION</span>
              <span>01 — AUTOMOTIVE ↗</span>
            </div>

          </Link>

          <div className={styles.heroCaption}>
            <span>
              Photography / Film / Automotive
            </span>

            <a href="#work">
              Scroll to explore ↓
            </a>
          </div>

        </section>

        {/* =====================================
            SELECTED WORK
        ===================================== */}

        <section
          id="work"
          className={styles.work}
        >

          <div className={styles.sectionMeta}>
            <span>(01) — Portfolio</span>
            <span>2026 / Ongoing</span>
          </div>

          <div
            className={`${styles.sectionHeading} ${styles.reveal}`}
          >

            <h2>
              Selected
              <br />
              work.
            </h2>

            <p>
              Deux univers.
              <br />
              Une seule vision.
            </p>

          </div>

          <div className={styles.projectGrid}>

            {projects.map((project) => (

              <Link
                key={project.number}
                href={project.href}
                className={`${styles.project} ${styles.reveal}`}
              >

                <div className={styles.projectMeta}>
                  <span>({project.number})</span>
                  <span>{project.category}</span>
                </div>

                <div className={styles.projectImage}>

                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                  />

                  <div className={styles.projectAction}>
                    ↗
                  </div>

                </div>

                <div className={styles.projectInfo}>
                  <h3>{project.title}</h3>
                  <span>↗</span>
                </div>

                <p>{project.description}</p>

              </Link>

            ))}

          </div>

        </section>

        {/* =====================================
            STUDIO
        ===================================== */}

        <section
          id="studio"
          className={styles.studio}
        >

          <div className={styles.sectionMeta}>
            <span>(02) — The studio</span>
            <span>Independent by nature</span>
          </div>

          <div
            className={`${styles.studioHeading} ${styles.reveal}`}
          >

            <h2>
              More than
              <br />
              an image<span>.</span>
            </h2>

          </div>

          <div className={styles.studioGrid}>

            <div
              className={`${styles.studioImage} ${styles.reveal}`}
            >

              <img
                src="/motion.jpg"
                alt="BSN visual production"
                loading="lazy"
              />

              <span>
                BSN — Behind the vision
              </span>

            </div>

            <div
              className={`${styles.studioText} ${styles.reveal}`}
            >

              <span className={styles.smallLabel}>
                A different perspective.
              </span>

              <h3>
                La création comme
                moyen d&apos;expression.
              </h3>

              <p>
                BSN est un projet créatif indépendant
                consacré à la photographie, à la culture
                automobile et à la production audiovisuelle.
              </p>

              <p>
                Une attention particulière à la lumière,
                au mouvement et aux détails. Une approche
                personnelle de chaque image, de chaque
                histoire et de chaque projet.
              </p>

              <div className={styles.services}>

                <div>
                  <span>01</span>
                  Photography
                </div>

                <div>
                  <span>02</span>
                  Film & Motion
                </div>

                <div>
                  <span>03</span>
                  Automotive
                </div>

              </div>

            </div>

          </div>

        </section>

        {/* =====================================
            CONTACT
        ===================================== */}

        <section
          id="contact"
          className={styles.contact}
        >

          <div className={styles.sectionMeta}>
            <span>(03) — Prenons contact</span>
            <span>Ouvert aux collaborations</span>
          </div>

          <div
            className={`${styles.contactContent} ${styles.reveal}`}
          >

            <p>Vous avez une idée ?</p>

            <button
              type="button"
              onClick={openContact}
              aria-haspopup="dialog"
              aria-expanded={contactOpen}
            >
              Parlons-en<span>↗</span>
            </button>

            <p>
              Une idée, une collaboration, un projet.
              <br />
              Donnons-lui vie.
            </p>

          </div>

        </section>

      </main>

      {/* =====================================
          FOOTER
      ===================================== */}

      <footer className={styles.footer}>

        <div className={styles.footerBottom}>

          <a className={styles.footerBackToTop} href="#home">
            Back to top ↑
          </a>

          <div className={styles.footerInfo}>

            {/* SOCIAL NETWORKS */}

            <div className={styles.footerSocials}>

              {/* INSTAGRAM */}

              <a
                href={socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="BSN sur Instagram"
                title="Instagram"
              >

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >

                  <rect
                    x="2"
                    y="2"
                    width="20"
                    height="20"
                    rx="5"
                  />

                  <circle
                    cx="12"
                    cy="12"
                    r="4.5"
                  />

                  <circle
                    cx="18"
                    cy="6"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />

                </svg>

              </a>

              {/* TIKTOK */}

              <a
                href={socialLinks.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="BSN sur TikTok"
                title="TikTok"
              >

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >

                  <path d="M16.6 2c.4 2.5 1.8 4 4.4 4.2v3.4a8.6 8.6 0 0 1-4.4-1.4v6.9a6.6 6.6 0 1 1-6.6-6.6c.4 0 .7 0 1 .1v3.5a3.3 3.3 0 1 0 2.2 3.1V2z" />

                </svg>

              </a>

            </div>

            {/* COPYRIGHT */}

            <div className={styles.footerCredits}>

              <span>
                © {new Date().getFullYear()} BSN.
                All rights reserved.
              </span>

              <span>
                Independent visual production.
              </span>

              <span>
                Designed with intention.
              </span>

            </div>

          </div>

          <img
            className={styles.footerLogo}
            src="/animation/BSN%20New%20Logo%20White.png"
            alt="BSN."
            loading="lazy"
          />

        </div>

      </footer>

      {/* =====================================
          CONTACT MODAL
      ===================================== */}

      {contactOpen &&
        createPortal(

          <div
            className={styles.contactModalBackdrop}
            onClick={() => setContactOpen(false)}
          >

            <section
              className={styles.contactModal}
              role="dialog"
              aria-modal="true"
              aria-labelledby="contact-modal-title"
              onClick={(event) => event.stopPropagation()}
            >

              <div className={styles.contactModalHeader}>

                <div>

                  <span
                    className={styles.contactModalEyebrow}
                  >
                    BSN — CONTACT
                  </span>

                  <h2 id="contact-modal-title">
                    Parlons de votre projet.
                  </h2>

                </div>

                <button
                  className={styles.contactModalClose}
                  type="button"
                  onClick={() => setContactOpen(false)}
                  aria-label="Fermer le formulaire"
                >
                  ×
                </button>

              </div>

              <p className={styles.contactModalIntro}>
                Décrivez-moi votre idée, je vous
                répondrai au plus vite.
              </p>

              {/* CONTACT STATUS */}

              {contactStatus && (

                <p
                  className={`${styles.contactFormStatus} ${
                    contactStatus.type === 'success'
                      ? styles.contactFormSuccess
                      : styles.contactFormError
                  }`}
                  role={
                    contactStatus.type === 'error'
                      ? 'alert'
                      : 'status'
                  }
                >
                  {contactStatus.message}
                </p>

              )}

              {/* CONTACT FORM */}

              <form
                className={styles.contactForm}
                onSubmit={submitContact}
              >

                <label
                  className={styles.contactHoneypot}
                  aria-hidden="true"
                >
                  Société

                  <input
                    type="text"
                    name="company"
                    tabIndex={-1}
                    autoComplete="off"
                  />

                </label>

                <label>

                  Votre nom

                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    maxLength={100}
                    required
                    autoFocus
                  />

                </label>

                <label>

                  Votre adresse e-mail

                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                  />

                </label>

                <label>

                  Votre message

                  <textarea
                    name="message"
                    rows={4}
                    minLength={10}
                    maxLength={5000}
                    required
                  />

                </label>

                <button
                  type="submit"
                  disabled={isSending}
                >
                  {isSending
                    ? 'Envoi en cours…'
                    : 'Envoyer le message'}

                  <span aria-hidden="true">
                    ↗
                  </span>

                </button>

              </form>

              <p className={styles.contactModalNote}>
                Votre message sera envoyé directement à
                {' '}corybesson14@icloud.com.
              </p>

            </section>

          </div>,

          document.body

        )}

    </div>
  );
}
