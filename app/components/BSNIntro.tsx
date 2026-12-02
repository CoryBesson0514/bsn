
'use client';

import { useEffect, useState } from 'react';
import styles from './BSNIntro.module.css';

export default function BSNIntro() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    console.log('[BSN] Animation started');

    const timer = window.setTimeout(() => {
      setVisible(false);
      console.log('[BSN] Animation finished');
    }, 3500);

    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className={styles.intro}>
      <div className={styles.logo}>

        <div className={styles.symbol}>
          <img
            src="/animaiton/BSN%20New%20Logo%20only.png"
            alt=""
            loading="eager"
          />
        </div>

        <div className={styles.band}>
          <img
            src="/animaiton/BSN%20New%20Logo%20White%20band.png"
            alt=""
            loading="eager"
          />
        </div>

        <div className={styles.reveal}>
          <img
            className={styles.wordmark}
            src="/animaiton/BSN%20New%20Logo%20White%20Big.png"
            alt="BSN."
            loading="eager"
          />
        </div>

      </div>
    </div>
  );
}
