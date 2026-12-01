
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './home.module.css';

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

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenu(false);
    };

    window.addEventListener('keydown', close);

    return () =>
      window.removeEventListener('keydown', close);
  }, []);

  return (
    <div className={styles.site} id="home">

      {/* NAVIGATION */}

      <header className={styles.header}>
        <a href="#home" className={styles.brand}>
          <img src="/hero.jpg" alt="BSN." />
        </a>

        <nav
          id="main-navigation"
          className={`${styles.navigation} ${
            menu ? styles.navigationOpen : ''
          }`}
        >
          <a href="#work" onClick={() => setMenu(false)}>
            Work
          </a>

          <a href="#studio" onClick={() => setMenu(false)}>
            Studio
          </a>

          <a href="#contact" onClick={() => setMenu(false)}>
            Contact ↗
          </a>
        </nav>

        <button
          className={styles.menuButton}
          onClick={() => setMenu(!menu)}
          aria-expanded={menu}
          aria-controls="main-navigation"
        >
          {menu ? 'Close −' : 'Menu +'}
        </button>
      </header>

      <main>

        {/* HERO */}

        <section className={styles.hero}>

          <div className={styles.heroMeta}>
            <span>Independent visual studio</span>
            <span>France — Est. 2026</span>
          </div>

          <div className={styles.heroHeading}>
            <h1>
              Made to
              <br />
              be felt<span>.</span>
            </h1>

            <div className={styles.heroDescription}>
              <span className={styles.status}>
                <i />
                Available for projects
              </span>

              <p>
                Une vision indépendante.
                <br />
                Des images qui racontent,
                <br />
                des histoires qui restent.
              </p>

              <a href="#work" className={styles.discover}>
                Explore our work ↘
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
            <span>Photography / Film / Automotive</span>
            <a href="#work">Scroll to explore ↓</a>
          </div>

        </section>

        {/* SELECTED WORK */}

        <section id="work" className={styles.work}>

          <div className={styles.sectionMeta}>
            <span>(01) — Portfolio</span>
            <span>2026 / Ongoing</span>
          </div>

          <div className={`${styles.sectionHeading} ${styles.reveal}`}>
            <h2>Selected<br />work.</h2>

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

        {/* STUDIO */}

        <section id="studio" className={styles.studio}>

          <div className={styles.sectionMeta}>
            <span>(02) — The studio</span>
            <span>Independent by nature</span>
          </div>

          <div className={`${styles.studioHeading} ${styles.reveal}`}>
            <h2>
              More than
              <br />
              an image<span>.</span>
            </h2>
          </div>

          <div className={styles.studioGrid}>

            <div className={`${styles.studioImage} ${styles.reveal}`}>
              <img
                src="/motion.jpg"
                alt="BSN visual production"
                loading="lazy"
              />

              <span>BSN — Behind the vision</span>
            </div>

            <div className={`${styles.studioText} ${styles.reveal}`}>
              <span className={styles.smallLabel}>
                A different perspective.
              </span>

              <h3>
                La création comme
                moyen d'expression.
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

        {/* CONTACT */}

        <section id="contact" className={styles.contact}>

          <div className={styles.sectionMeta}>
            <span>(03) — Get in touch</span>
            <span>Open for collaborations</span>
          </div>

          <div className={`${styles.contactContent} ${styles.reveal}`}>
            <p>Have something in mind?</p>

            <a href="mailto:corybesson14@icloud.com">
              Let's talk<span>↗</span>
            </a>

            <p>
              Une idée, une collaboration, un projet.
              <br />
              Donnons-lui vie.
            </p>
          </div>

        </section>

      </main>

      {/* FOOTER */}

      <footer className={styles.footer}>

        <div className={styles.footerTop}>
          <div>
            <span>BSN — Independent Visual Studio</span>
            <span>Based in France.</span>
          </div>

          <a href="#home">Back to top ↑</a>
        </div>

        <img
          className={styles.footerLogo}
          src="/hero.jpg"
          alt="BSN."
          loading="lazy"
        />

        <div className={styles.footerBottom}>
          <span>
            © {new Date().getFullYear()} BSN.
            All rights reserved.
          </span>

          <span>Independent visual production.</span>

          <span>Designed with intention.</span>
        </div>

      </footer>

    </div>
  );
}
