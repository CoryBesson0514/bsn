
import Image from "next/image";
import Link from "next/link";
import styles from "./maintenance.module.css";

export default function MaintenancePage() {
  return (
    <main className={styles.page}>

      <Link href="/login" className={styles.login}>
        Log in ↗
      </Link>

      <section className={styles.content}>

        <div className={styles.status}>
          <span className={styles.dot} />
          TEMPORARILY OFFLINE
        </div>

        <Image
          src="/hero.jpg"
          alt="BSN."
          width={2172}
          height={724}
          priority
          unoptimized
          className={styles.logo}
        />

        <div className={styles.line} />

        <h1>Website under maintenance.</h1>

        <p>
          We are currently working on improving
          your experience.
          <br />
          We'll be back soon.
        </p>

        <div className={styles.loader}>
          <span />
        </div>

      </section>

      <footer className={styles.footer}>
        <p>© 2026 BSN. — All rights reserved.</p>
        <p>Independent Visual Production.</p>
      </footer>

    </main>
  );
}
