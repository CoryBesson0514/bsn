
import Link from 'next/link';
import styles from './motion.module.css';

export default function MotionPage() {
  return (
    <main className={styles.page} id="top">

      {/* NAVIGATION */}

      <header className={styles.header}>
        <Link href="/" className={styles.brand}>
          <img
            src="/animation/BSN%20New%20Logo%20White.png"
            alt="BSN"
          />
        </Link>

        <nav className={styles.navigation}>
          <Link href="/#work">Work</Link>
          <Link href="/#studio">Studio</Link>
          <Link href="/#contact">Contact ↗</Link>
        </nav>
      </header>

      {/* CINEMATIC VIDEO HERO */}

      <section className={styles.hero}>

        <div className={styles.heroMedia}>
          <video
            className={styles.heroVideo}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
          >
            <source
              src="/loop_video_crew.mp4"
              type="video/mp4"
            />
          </video>
        </div>

        <div className={styles.heroGradient} />

        {/* VIDEO COPYRIGHT */}

        <a
          className={styles.videoCredit}
          href="https://www.instagram.com/reveredcinema"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Crédit vidéo : Revered Cinema Inc. sur Instagram"
        >
          © Revered Cinema Inc.
        </a>

        {/* HERO CONTENT */}

        <div className={styles.heroContent}>

          <div className={styles.heroEyebrow}>
            <span className={styles.liveDot} />
            BSN — Behind the scenes
          </div>

          <h1>
            Beyond
            <br />
            the frame<span>.</span>
          </h1>

          <div className={styles.heroBottom}>
            <span>
              Film / Motion / Backstage
            </span>

            <a href="#backstage">
              Scroll to explore ↓
            </a>
          </div>

        </div>

      </section>

      {/* BACKSTAGE */}

      <section
        id="backstage"
        className={styles.backstage}
      >

        <div className={styles.sectionMeta}>
          <span>(01) — Behind the scenes</span>
          <span>BSN / 2026</span>
        </div>

        <div className={styles.sectionHeading}>

          <h2>
            The unseen side
            <br />
            of creation<span>.</span>
          </h2>

          <p>
            Avant l’image finale, il y a une intention,
            des essais, des rencontres et des moments
            que l’on ne voit jamais.
          </p>

        </div>

        <div className={styles.backstageGrid}>

          <article className={styles.backstageCard}>

            <div className={styles.imageContainer}>
              <img
                src="/motion/backstage-01.jpg"
                alt="Les coulisses d'un tournage BSN"
                loading="lazy"
              />
            </div>

            <div className={styles.cardMeta}>
              <span>01 — On location</span>
              <span>Production</span>
            </div>

            <h3>Behind the camera.</h3>

          </article>

          <article className={styles.backstageCard}>

            <div className={styles.imageContainer}>
              <img
                src="/motion/backstage-02.jpg"
                alt="Post-production audiovisuelle BSN"
                loading="lazy"
              />
            </div>

            <div className={styles.cardMeta}>
              <span>02 — In the studio</span>
              <span>Post-production</span>
            </div>

            <h3>Beyond the edit.</h3>

          </article>

        </div>

      </section>

      {/* CREATIVE PROCESS */}

      <section className={styles.process}>

        <div className={styles.sectionMeta}>
          <span>(02) — The process</span>
          <span>From idea to image</span>
        </div>

        <h2>
          From vision
          <br />
          to motion<span>.</span>
        </h2>

        <div className={styles.processList}>

          <div className={styles.processItem}>
            <span>01</span>
            <h3>Creative direction</h3>
            <p>Imaginer avant de capturer.</p>
          </div>

          <div className={styles.processItem}>
            <span>02</span>
            <h3>Production</h3>
            <p>Donner vie à une intention.</p>
          </div>

          <div className={styles.processItem}>
            <span>03</span>
            <h3>Editing & color grading</h3>
            <p>Construire une identité visuelle.</p>
          </div>

          <div className={styles.processItem}>
            <span>04</span>
            <h3>Final delivery</h3>
            <p>Une vision devenue réalité.</p>
          </div>

        </div>

      </section>

      {/* CONTACT */}

      <section className={styles.contact}>

        <span>Have something in mind?</span>

        <Link href="/#contact">
          Let&apos;s create<span>↗</span>
        </Link>

        <p>
          Independent by nature.
          <br />
          Creative by intention.
        </p>

      </section>

      {/* FOOTER */}

      <footer className={styles.footer}>

        <div className={styles.footerInfo}>

          <a href="#top">Back to top ↑</a>

          <Link href="/#work">
            ← Retour aux projets
          </Link>

          <p>
            © {new Date().getFullYear()} BSN.
            All rights reserved.
          </p>

          <p>Independent visual production.</p>

        </div>

        <img
          className={styles.footerLogo}
          src="/animation/BSN%20New%20Logo%20White.png"
          alt="BSN"
          loading="lazy"
        />

      </footer>

    </main>
  );
}
