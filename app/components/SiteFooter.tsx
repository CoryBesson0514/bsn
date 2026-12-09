import Link from 'next/link';
import styles from '../home.module.css';

const socialLinks = {
  instagram: 'https://www.instagram.com/bsn.visuals/',
  tiktok: 'https://www.tiktok.com/@VOTRE_PSEUDO',
  youtube: 'https://www.youtube.com/@bsn.visuals',
};

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerBottom}>
        <a className={styles.footerBackToTop} href="#">
          Back to top ↑
        </a>

        <div className={styles.footerInfo}>
          <div className={styles.footerSocials}>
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
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4.5" />
                <circle
                  cx="18"
                  cy="6"
                  r="1"
                  fill="currentColor"
                  stroke="none"
                />
              </svg>
            </a>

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

            <a
              href={socialLinks.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
              aria-label="BSN sur YouTube"
              title="YouTube"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z" />
              </svg>
            </a>
          </div>

          <div className={styles.footerCredits}>
            <span>
              © {new Date().getFullYear()} BSN. All rights reserved.
            </span>
            <Link href="/politique-de-confidentialite">
              Politique de confidentialité
            </Link>
            <span>Independent visual production.</span>
            <span>Designed with intention.</span>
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
  );
}
