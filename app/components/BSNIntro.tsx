
'use client';

import { useEffect, useState } from 'react';
import styles from './BSNIntro.module.css';

const BASE = '/animation/';

type LogoPart = {
  src: string;
  width: number;
  height: number;
};

type Logo = {
  symbol: LogoPart;
  band: LogoPart;
  wordmark: LogoPart;
};

async function loadImage(name: string): Promise<HTMLImageElement> {
  const img = new Image();

  img.src = BASE + encodeURIComponent(name);

  await img.decode();

  return img;
}

function cropImage(
  img: HTMLImageElement,
  removeBand = false
): LogoPart {
  const canvas = document.createElement('canvas');

  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;

  const ctx = canvas.getContext('2d')!;

  ctx.drawImage(img, 0, 0);

  const { width, height } = canvas;

  const pixels = ctx.getImageData(
    0, 0, width, height
  ).data;

  let left = width;
  let right = -1;
  let top = height;
  let bottom = -1;

  const columns = new Uint32Array(width);

  // Detection des pixels visibles

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = pixels[
        (y * width + x) * 4 + 3
      ];

      if (alpha > 20) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);

        columns[x]++;
      }
    }
  }

  if (right < left || bottom < top) {
    throw new Error('Logo vide');
  }

  // Retire la barre situee avant BSN

  if (removeBand) {
    let x = left;

    while (x <= right && columns[x] > 0) {
      x++;
    }

    while (x <= right && columns[x] === 0) {
      x++;
    }

    if (x <= right) {
      left = x;
    }
  }

  const cropped = document.createElement('canvas');

  cropped.width = right - left + 1;
  cropped.height = bottom - top + 1;

  const croppedCtx = cropped.getContext('2d')!;

  croppedCtx.drawImage(
    canvas,
    left,
    top,
    cropped.width,
    cropped.height,
    0,
    0,
    cropped.width,
    cropped.height
  );

  return {
    src: cropped.toDataURL('image/png'),
    width: cropped.width,
    height: cropped.height,
  };
}

export default function BSNIntro() {
  const [visible, setVisible] = useState(true);
  const [logo, setLogo] = useState<Logo | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function prepareLogo() {
      try {
        const [symbol, band, wordmark] =
          await Promise.all([
            loadImage('BSN New Logo only.png'),
            loadImage('BSN New Logo White band.png'),
            loadImage('BSN New Logo White Big.png'),
          ]);

        if (cancelled) return;

        setLogo({
          symbol: cropImage(symbol),
          band: cropImage(band),
          wordmark: cropImage(wordmark, true),
        });

        console.log('[BSN] Logo ready');
      } catch (error) {
        console.error('[BSN] Logo error:', error);

        if (!cancelled) {
          setVisible(false);
        }
      }
    }

    prepareLogo();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!logo) return;

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 3600);

    return () => window.clearTimeout(timer);
  }, [logo]);

  if (!visible) return null;

  return (
    <div
      className={`${styles.intro} ${
        logo ? styles.ready : ''
      }`}
      aria-hidden="true"
    >
      {logo && (
        <div className={styles.logo}>

          <img
            className={styles.symbol}
            src={logo.symbol.src}
            alt=""
          />

          <img
            className={styles.band}
            src={logo.band.src}
            alt=""
          />

          <div
            className={styles.reveal}
            style={{
              '--word-ratio':
                logo.wordmark.width /
                logo.wordmark.height,
            } as React.CSSProperties}
          >
            <img
              className={styles.wordmark}
              src={logo.wordmark.src}
              alt=""
            />
          </div>

        </div>
      )}
    </div>
  );
}
