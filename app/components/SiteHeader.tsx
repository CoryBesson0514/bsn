'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './SiteHeader.module.css';

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  return (
    <header className={styles.header}>
      <Link
        href="/#home"
        className={styles.brand}
        aria-label="BSN — Accueil"
        onClick={() => setMenuOpen(false)}
      >
        <img src="/hero.jpg" alt="BSN." />
      </Link>

      <nav
        id="main-navigation"
        className={`${styles.navigation} ${
          menuOpen ? styles.navigationOpen : ''
        }`}
      >
        <Link href="/#home" onClick={() => setMenuOpen(false)}>
          Studio
        </Link>
        <Link href="/automotive" onClick={() => setMenuOpen(false)}>
          automotive
        </Link>
        <Link href="/motion" onClick={() => setMenuOpen(false)}>
          Motion
        </Link>
        <Link href="/qui-suis-je" onClick={() => setMenuOpen(false)}>
          About
        </Link>
        <Link href="/#contact" onClick={() => setMenuOpen(false)}>
          Contact ↗
        </Link>
      </nav>

      <button
        type="button"
        className={styles.menuButton}
        onClick={() => setMenuOpen(open => !open)}
        aria-expanded={menuOpen}
        aria-controls="main-navigation"
      >
        {menuOpen ? 'Close −' : 'Menu +'}
      </button>
    </header>
  );
}