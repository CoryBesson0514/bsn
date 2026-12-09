
import Image from "next/image";
import styles from "./coming-soon.module.css";

export default function ComingSoon() {
  return (
    <main className={styles.page}>
      <section className={styles.content}>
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

        <h1 className={styles.title}>
          Website under construction
        </h1>
      </section>
    </main>
  );
}
