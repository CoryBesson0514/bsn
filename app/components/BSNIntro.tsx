

'use client';

import { useEffect, useState } from 'react';
import styles from './BSNIntro.module.css';

export default function BSNIntro() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const key = 'bsn-intro-played';

    if (sessionStorage.getItem(key)) return;

    sessionStorage.setItem(key, 'true');
    setVisible(true);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      setVisible(false);
      document.body.style.overflow = previousOverflow;
    }, 2800);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={styles.intro} aria-hidden="true">
      <div className={styles.lockup}>

        <div className={styles.symbol}>
          <img
            src="/branding/bsn-symbol.svg"
            alt=""
          />
        </div>

        <div className={styles.reveal}>
          <img
            className={styles.wordmark}
            src="/branding/bsn-wordmark.svg"
            alt=""
          />
        </div>

      </div>
    </div>
  );
}
