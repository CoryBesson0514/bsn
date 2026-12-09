import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import SiteHeader from "../components/SiteHeader";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "Behind the Vision — BSN",
  description:
    "Meet Cory, the founder and creative mind behind BSN Visual Studio.",
};

export default function AboutPage() {
  return (
    <div className={styles.page}>

      <SiteHeader />

      <main className={styles.main}>

        <div className={styles.container}>

          {/* =================================
              PAGE INTRODUCTION
          ================================= */}

          <div className={styles.topbar}>

            <Link href="/" className={styles.back}>
              <span aria-hidden="true">←</span>
              Back to homepage
            </Link>

            <span className={styles.reference}>
              BSN / ABOUT / CORY
            </span>

          </div>

          <div className={styles.intro}>

            <span className={styles.eyebrow}>
              <span className={styles.dot} />
              THE PERSON BEHIND BSN
            </span>

            <h1>Behind the vision.</h1>

            <p>
              An independent creative journey.
            </p>

          </div>

          {/* =================================
              PORTRAIT & BIOGRAPHY
          ================================= */}

          <div className={styles.profile}>

            {/* PORTRAIT */}

            <figure className={styles.portrait}>

              <div className={styles.imageWrapper}>

                <Image
                  src="/about/portrait.jpg"
                  alt="Cory, founder of BSN Visual Studio"
                  fill
                  priority
                  sizes="(max-width: 800px) 100vw, 45vw"
                  className={styles.image}
                />

              </div>

              <figcaption className={styles.imageCaption}>

                <div>
                  <strong>CORY</strong>
                  <span>Founder & Creative Director</span>
                </div>

                <span>01 / PORTRAIT</span>

              </figcaption>

            </figure>

            {/* BIOGRAPHY */}

            <article
              className={styles.biography}
              lang="en"
            >

              <span className={styles.bioLabel}>
                01 — THE STORY
              </span>

              <h2>
                More than a name.
                <br />
                <em>A personal vision.</em>
              </h2>

              <p className={styles.lead}>
                I&apos;m Cory, the creative mind behind BSN.
              </p>

              <p>
                Driven by a passion for automotive culture,
                photography and filmmaking, I created BSN
                as a space where creativity could exist
                without boundaries. A place to turn ideas
                into images, emotions into stories, and
                ambition into something real.
              </p>

              <p>
                What began as a shared vision has become
                a deeply personal journey. Things didn&apos;t
                unfold the way I imagined, and somewhere
                along the way, I had to learn how to move
                forward on my own.
              </p>

              <p className={styles.highlight}>
                But the circumstances changing never
                meant the dream had to disappear.
              </p>

              <p>
                Today, BSN represents more than a creative
                studio. It reflects my independence, my
                determination and my desire to build
                something that truly means something
                to me.
              </p>

              <p>
                I&apos;m still learning, still experimenting
                and constantly pushing myself to create
                something better. Every photograph,
                every film and every project is another
                step towards the vision I believe in.
              </p>

              <p>
                The future is unwritten, and that&apos;s
                what makes it worth pursuing.
              </p>

              {/* FINAL QUOTE */}

              <blockquote className={styles.quote}>
                The vision remains.
                <br />
                The story continues.
              </blockquote>

              {/* SIGNATURE */}

              <div className={styles.signature}>

                <Image
                  src="/about/signature.png"
                  alt="Signature de Cory"
                  width={320}
                  height={110}
                  className={styles.signatureImage}
                />

                <span>
                  FOUNDER & CREATIVE DIRECTOR
                </span>

                <small>
                  BSN — Independent Visual Studio
                </small>

              </div>

            </article>

          </div>

          {/* =================================
              CREATIVE DIRECTION
          ================================= */}

          <section className={styles.direction}>

            <span className={styles.eyebrow}>
              02 — CREATIVE DIRECTION
            </span>

            <h2>
              Independent by choice.
              <br />
              <em>Creative by nature.</em>
            </h2>

            <div className={styles.links}>

              <Link href="/automotive">
                <div>
                  <small>01 / PHOTOGRAPHY</small>
                  <strong>Automotive.</strong>
                </div>

                <span aria-hidden="true">↗</span>
              </Link>

              <Link href="/motion">
                <div>
                  <small>02 / FILMMAKING</small>
                  <strong>Motion.</strong>
                </div>

                <span aria-hidden="true">↗</span>
              </Link>

            </div>

          </section>

          {/* =================================
              CLOSING
          ================================= */}

          <div className={styles.closing}>

            <span>
              BSN — INDEPENDENT VISUAL PRODUCTION
            </span>

            <span>
              EST. WITH A VISION.
            </span>

          </div>

        </div>

      </main>

    </div>
  );
}