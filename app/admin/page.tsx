import { auth } from "../../auth";
import { redirect } from "next/navigation";
import { getSiteSettings } from "../../lib/supabase";
import { getPopupSettings } from "../../lib/popup-db";
import { getAnalytics } from "../../lib/analytics";
import { setWebsiteMode, logout } from "./actions";
import LiveAnalytics from "./LiveAnalytics";

import AnalyticsDashboard from "./AnalyticsDashboard";
import PopupManager from "./PopupManager";

import Link from "next/link";
import styles from "./admin.module.css";

export const dynamic = "force-dynamic";

// =========================================
// BSN — CONTROL CENTER V.03
// =========================================

export default async function AdminPage() {
  const session = await auth();
  const adminEmail = process.env.ADMIN_EMAIL;

  // =========================================
  // AUTHENTICATION
  // =========================================

  if (
    !adminEmail ||
    !session?.user?.email ||
    session.user.email.trim().toLowerCase() !==
      adminEmail.trim().toLowerCase()
  ) {
    redirect("/login");
  }

  // =========================================
  // DATABASE SETTINGS
  // =========================================

  let popupError = "";

  const [settings, popupSettings, analytics] =
    await Promise.all([
      getSiteSettings().catch((error) => {
        console.error("[BSN Admin] Database error:", error);
        return null;
      }),

      getPopupSettings().catch((error) => {
        console.error("[BSN Popup] Database error:", error);

        popupError =
          error instanceof Error
            ? error.message
            : JSON.stringify(error);

        return null;
      }),

      getAnalytics().catch((error) => {
        console.error("[BSN Admin Analytics]", error);
        return null;
      }),
    ]);

  // =========================================
  // WEBSITE STATUS
  // =========================================

  const maintenance =
    settings?.maintenance_mode ?? false;

  const comingSoon =
    settings?.coming_soon_mode ?? false;

  const popupEnabled =
    popupSettings?.enabled ?? false;

  const isOnline = Boolean(
    settings && !maintenance && !comingSoon
  );

  const websiteStatus = !settings
    ? "Unavailable"
    : maintenance
      ? "Maintenance"
      : comingSoon
        ? "Coming Soon"
        : "Online";

  const popupStatus = !popupSettings
    ? "Unavailable"
    : popupEnabled
      ? "Enabled"
      : "Disabled";

  // =========================================
  // DATE FORMATTING
  // =========================================

  const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  });

  const lastUpdate = settings?.updated_at
    ? dateFormatter.format(new Date(settings.updated_at))
    : "Unavailable";

  const popupLastUpdate = popupSettings?.updated_at
    ? dateFormatter.format(
        new Date(popupSettings.updated_at)
      )
    : "Unavailable";

  // =========================================
  // WEBSITE PAGES
  // =========================================

  const pages = [
    {
      number: "01",
      name: "Homepage",
      description: "Main website and creative identity.",
      href: "/",
    },
    {
      number: "02",
      name: "Automotive",
      description: "Automotive culture and photography.",
      href: "/automotive",
    },
    {
      number: "03",
      name: "Motion",
      description: "Audiovisual production and backstage.",
      href: "/motion",
    },
    {
      number: "04",
      name: "Coming Soon",
      description: "Pre-launch landing page.",
      href: "/coming-soon",
    },
    {
      number: "05",
      name: "Maintenance",
      description: "Temporary maintenance landing page.",
      href: "/maintenance",
    },
  ];

  // =========================================
  // WEBSITE CONTROLS
  // =========================================

  const controls = [
    {
      id: "coming-soon",
      icon: "◎",
      title: "Coming Soon mode",
      description:
        "Restrict public access before the official launch.",

      enabled: comingSoon,

      href: "/coming-soon",
      preview: "Preview Coming Soon",

      enabledMessage:
        "Visitors are redirected to the Coming Soon page. Administrator access remains available.",

      disabledMessage:
        "The Coming Soon restriction is currently disabled.",
    },

    {
      id: "maintenance",
      icon: "⚙",
      title: "Maintenance mode",
      description:
        "Temporarily suspend public access during updates.",

      enabled: maintenance,

      href: "/maintenance",
      preview: "Preview Maintenance",

      enabledMessage:
        "Visitors are redirected to the Maintenance page. Administrator access remains available.",

      disabledMessage:
        "The maintenance restriction is currently disabled.",
    },
  ] as const;

  // =========================================
  // DASHBOARD
  // =========================================

  return (
    <main className={styles.dashboard}>

      {/* =====================================
          SIDEBAR
      ===================================== */}

      <aside className={styles.sidebar}>

        {/* BRAND */}

        <div className={styles.brand}>

          <img
            className={styles.logo}
            src="/hero.jpg"
            alt="BSN."
          />

          <span className={styles.brandSubtitle}>
            CONTROL CENTER
          </span>

        </div>

        {/* =====================================
            NAVIGATION
        ===================================== */}

        <nav className={styles.navigation}>

          <span className={styles.navLabel}>
            WORKSPACE
          </span>

          <a
            href="#overview"
            className={styles.active}
          >
            <span>▦</span>
            Overview
          </a>

          <a href="#live">
            <span>◉</span>
            Live visitors
          </a>

          <a href="#analytics">
            <span>↗</span>
             Analytics
          </a>

          <a href="#website">
            <span>◎</span>
            Website control
          </a>

          <a href="#popup">
            <span>◫</span>
            Popup Manager
          </a>

          <a href="#pages">
            <span>▤</span>
            Website pages
          </a>

          <a href="#system">
            <span>⚙</span>
            System information
          </a>

          {/* EXTERNAL LINKS */}

          <span className={styles.navLabel}>
            EXTERNAL
          </span>

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>↗</span>
            View website
          </Link>

          <a
            href="https://vercel.com/dashboard"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>△</span>
            Vercel
          </a>

          <a
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>◇</span>
            Supabase
          </a>

          <a
            href="https://github.com/CoryBesson0514/bsn"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>↗</span>
            Repository
          </a>

        </nav>

        {/* =====================================
            SIDEBAR ACCOUNT
        ===================================== */}

        <div className={styles.sidebarBottom}>

          <div className={styles.account}>

            <span className={styles.accountDot} />

            <div>
              <strong>Administrator</strong>

              <small>
                Authenticated session
              </small>
            </div>

          </div>

          <form action={logout}>

            <button
              type="submit"
              className={styles.logout}
            >
              Sign out
              <span>↗</span>
            </button>

          </form>

        </div>

      </aside>

      {/* =====================================
          MAIN CONTENT
      ===================================== */}

      <div className={styles.main}>

        {/* TOPBAR */}

        <header className={styles.topbar}>

          <span>
            Workspace / Administration
          </span>

          <div className={styles.privateBadge}>
            <span />
            Private access
          </div>

        </header>

        <div className={styles.content}>

          {/* =================================
              OVERVIEW
          ================================= */}

          <section
            id="overview"
            className={styles.hero}
          >

            <div className={styles.eyebrow}>
              BSN — INDEPENDENT CREATIVE STUDIO
            </div>

            <h1>Overview.</h1>

            <p>
              Manage your website, control public access,
              publish announcements and monitor your
              creative workspace.
            </p>

          </section>

          {/* =================================
              DATABASE ERROR
          ================================= */}

          {!settings && (
            <div
              className={styles.error}
              role="alert"
            >
              Database connection unavailable.
              Check your Supabase configuration.
              Website controls are temporarily disabled.
            </div>
          )}

          {/* =================================
              OVERVIEW STATISTICS
          ================================= */}

          <div className={styles.stats}>

            {/* WEBSITE STATUS */}

            <article className={styles.stat}>

              <span>
                01 / WEBSITE STATUS
              </span>

              <strong
                className={
                  isOnline
                    ? styles.greenText
                    : styles.orangeText
                }
              >
                {websiteStatus}
              </strong>

              <small>
                {!settings
                  ? "Unable to verify website status"
                  : isOnline
                    ? "Website publicly accessible"
                    : "Public access restricted"}
              </small>

            </article>

            {/* DATABASE STATUS */}

            <article className={styles.stat}>

              <span>
                02 / DATABASE
              </span>

              <strong
                className={
                  settings && popupSettings
                    ? styles.greenText
                    : styles.orangeText
                }
              >
                {settings && popupSettings
                  ? "Connected"
                  : settings || popupSettings
                    ? "Partial"
                    : "Unavailable"}
              </strong>

              <small>
                Supabase infrastructure
              </small>

            </article>

            {/* SESSION STATUS */}

            <article className={styles.stat}>

              <span>
                03 / SESSION
              </span>

              <strong className={styles.greenText}>
                Authenticated
              </strong>

              <small>
                Administrator access
              </small>

            </article>

            {/* ENVIRONMENT */}

            <article className={styles.stat}>

              <span>
                04 / ENVIRONMENT
              </span>

              <strong>
                BSN Studio
              </strong>

              <small>
                {process.env.NODE_ENV === "production"
                  ? "Production build"
                  : "Development environment"}
              </small>

            </article>

          </div>

          {/* =================================
              BSN ANALYTICS
          ================================= */}

          {/* =================================
              BSN LIVE ANALYTICS
          ================================= */}

          <section
            id="live"
            className={styles.section}
>
            <div className={styles.sectionHeading}>

             <div>
                <span>00 — REALTIME MONITORING</span>
               <h2>Live visitors.</h2>
             </div>

             <small>
               Automatic refresh
              </small>

           </div>

            <LiveAnalytics />

      </section>

          <section
            id="analytics"
            className={styles.section}
          >

            <div className={styles.sectionHeading}>

              <div>

                <span>
                  01 — ANALYTICS
                </span>

                <h2>
                  Website traffic.
                </h2>

              </div>

              <small
                className={
                  analytics
                    ? styles.greenText
                    : styles.orangeText
                }
              >
                ● {analytics
                  ? "Analytics connected"
                  : "Unavailable"}
              </small>

            </div>

            {analytics ? (

              <AnalyticsDashboard
                data={analytics}
              />

            ) : (

              <div
                className={styles.error}
                role="alert"
              >

                <strong>
                  Analytics — Database error
                </strong>

                <p>
                  Unable to retrieve website statistics.
                </p>

              </div>

            )}

          </section>

          {/* =================================
              WEBSITE CONTROL
          ================================= */}

          <section
            id="website"
            className={styles.section}
          >

            <div className={styles.sectionHeading}>

              <div>

                <span>
                  02 — MANAGEMENT
                </span>

                <h2>
                  Website control.
                </h2>

              </div>

              <small>
                {settings
                  ? `Current status: ${websiteStatus}`
                  : "Connection unavailable"}
              </small>

            </div>

            <div className={styles.controlsGrid}>

              {controls.map((control) => (

                <article
                  key={control.id}
                  className={styles.controlCard}
                >

                  <div className={styles.controlTop}>

                    <div className={styles.controlIcon}>
                      {control.icon}
                    </div>

                    <div className={styles.controlInfo}>

                      <h3>
                        {control.title}
                      </h3>

                      <p>
                        {control.description}
                      </p>

                    </div>

                    <form action={setWebsiteMode}>

                      <input
                        type="hidden"
                        name="mode"
                        value={
                          control.enabled
                            ? "online"
                            : control.id
                        }
                      />

                      <button
                        type="submit"
                        role="switch"
                        aria-checked={control.enabled}
                        aria-label={control.title}
                        disabled={!settings}
                        className={`${styles.switch} ${
                          control.enabled
                            ? styles.switchOn
                            : ""
                        }`}
                      >
                        <span />
                      </button>

                    </form>

                  </div>

                  {/* CONTROL STATUS */}

                  <div className={styles.controlStatus}>

                    <span
                      className={
                        !settings || control.enabled
                          ? styles.orangeText
                          : styles.greenText
                      }
                    >
                      ● {!settings
                        ? "UNAVAILABLE"
                        : control.enabled
                          ? "ENABLED"
                          : "DISABLED"}
                    </span>

                    <span>
                      Changes apply without redeployment.
                    </span>

                  </div>

                  {/* CONTROL NOTICE */}

                  <div className={styles.notice}>

                    {!settings
                      ? "Unable to retrieve website settings."
                      : control.enabled
                        ? control.enabledMessage
                        : control.disabledMessage}

                  </div>

                  {/* CONTROL FOOTER */}

                  <div className={styles.controlFooter}>

                    <span>
                      Last update: {lastUpdate}
                    </span>

                    <Link
                      href={control.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {control.preview} ↗
                    </Link>

                  </div>

                </article>

              ))}

            </div>

            {/* WEBSITE ACCESS INFORMATION */}

            <div className={styles.notice}>

              {!settings ? (

                <>
                  <strong>
                    Website status unavailable.
                  </strong>

                  {" "}

                  Public access status could not be verified.
                  Check your Supabase configuration.
                </>

              ) : isOnline ? (

                <>
                  <strong>
                    Website is online.
                  </strong>

                  {" "}

                  All public pages are accessible to visitors.
                </>

              ) : (

                <>
                  <strong>
                    Public access restricted.
                  </strong>

                  {" "}

                  Visitors currently see the{" "}

                  {maintenance
                    ? "Maintenance"
                    : "Coming Soon"}

                  {" "}

                  page. Your administrator session retains
                  full website access.
                </>

              )}

            </div>

          </section>

          {/* =================================
              POPUP MANAGER
          ================================= */}

          <section
            id="popup"
            className={styles.section}
          >

            <div className={styles.sectionHeading}>

              <div>

                <span>
                  03 — COMMUNICATION
                </span>

                <h2>
                  Popup Manager.
                </h2>

              </div>

              <small
                className={
                  popupSettings && popupEnabled
                    ? styles.greenText
                    : styles.orangeText
                }
              >
                ● {!popupSettings
                  ? "Unavailable"
                  : popupEnabled
                    ? "Currently active"
                    : "Currently disabled"}
              </small>

            </div>

            {popupSettings ? (

              <>

                {/* POPUP EDITOR */}

                <PopupManager
                  initial={popupSettings}
                />

                {/* POPUP INFORMATION */}

                <div className={styles.notice}>

                  <strong>

                    {!popupEnabled
                      ? "Website popup is disabled."
                      : "Website popup is enabled."}

                  </strong>

                  {" "}

                  {popupEnabled
                    ? "The published announcement can be displayed to visitors on public website pages."
                    : "No announcement is currently displayed to visitors."}

                  {" "}

                  Changes can be published directly
                  from the editor without redeployment.

                </div>

                {/* RESTRICTED WEBSITE WARNING */}

                {popupEnabled &&
                  (maintenance || comingSoon) && (

                    <div className={styles.notice}>

                      <strong>
                        Public access is currently restricted.
                      </strong>

                      {" "}

                      The popup will not appear on the
                      Coming Soon or Maintenance pages.

                    </div>

                  )}

              </>

            ) : (

              <div
                className={styles.error}
                role="alert"
              >

                <strong>
                  Popup Manager — Database error
                </strong>

                <p>
                  {popupError || "Unknown database error."}
                </p>

              </div>

            )}

          </section>

          {/* =================================
              WEBSITE PAGES
          ================================= */}

          <section
            id="pages"
            className={styles.section}
          >

            <div className={styles.sectionHeading}>

              <div>

                <span>
                  04 — NAVIGATION
                </span>

                <h2>
                  Website pages.
                </h2>

              </div>

              <small>
                {pages.length} shortcuts
              </small>

            </div>

            <div className={styles.pageList}>

              {pages.map((page) => (

                <Link
                  key={page.href}
                  href={page.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.pageRow}
                >

                  <span className={styles.pageNumber}>
                    {page.number}
                  </span>

                  <div className={styles.pageInfo}>

                    <strong>
                      {page.name}
                    </strong>

                    <small>
                      {page.description}
                    </small>

                  </div>

                  <code>
                    {page.href}
                  </code>

                  <span className={styles.pageArrow}>
                    ↗
                  </span>

                </Link>

              ))}

            </div>

          </section>

          {/* =================================
              SYSTEM INFORMATION
          ================================= */}

          <section
            id="system"
            className={styles.section}
          >

            <div className={styles.sectionHeading}>

              <div>

                <span>
                  05 — INFRASTRUCTURE
                </span>

                <h2>
                  System information.
                </h2>

              </div>

            </div>

            <div className={styles.system}>

              {/* FRAMEWORK */}

              <div>

                <span>
                  Framework
                </span>

                <strong>
                  Next.js / App Router
                </strong>

              </div>

              {/* HOSTING */}

              <div>

                <span>
                  Hosting platform
                </span>

                <strong>
                  Vercel
                </strong>

              </div>

              {/* DATABASE PROVIDER */}

              <div>

                <span>
                  Database provider
                </span>

                <strong>
                  Supabase
                </strong>

              </div>

              {/* DATABASE STATUS */}

              <div>

                <span>
                  Database status
                </span>

                <strong
                  className={
                    settings && popupSettings
                      ? styles.greenText
                      : styles.orangeText
                  }
                >

                  {settings && popupSettings
                    ? "Connected"
                    : settings || popupSettings
                      ? "Partial connection"
                      : "Unavailable"}

                </strong>

              </div>

              {/* ANALYTICS STATUS */}

              <div>

                <span>
                  Analytics database
                </span>

                <strong
                  className={
                    analytics
                      ? styles.greenText
                      : styles.orangeText
                  }
                >

                  {analytics
                    ? "Connected"
                    : "Unavailable"}

                </strong>

              </div>

              {/* ANALYTICS SYSTEM */}

              <div>

                <span>
                  Analytics system
                </span>

                <strong>
                  BSN Analytics / V.01
                </strong>

              </div>

              <div>

                <span>
                  Analytics measurement
                </span>

                <strong>
                  Cookie-free event tracking
                </strong>

              </div>

              <div>

                <span>
                  Analytics reporting period
                </span>

                <strong>
                  Up to 90 days
                </strong>

              </div>

              {/* AUTHENTICATION */}

              <div>

                <span>
                  Authentication
                </span>

                <strong>
                  Auth.js
                </strong>

              </div>

              {/* CURRENT ACCOUNT */}

              <div>

                <span>
                  Current account
                </span>

                <strong>
                  {session.user.email}
                </strong>

              </div>

              {/* PERMISSIONS */}

              <div>

                <span>
                  Account permissions
                </span>

                <strong>
                  Administrator
                </strong>

              </div>

              {/* WEBSITE STATUS */}

              <div>

                <span>
                  Website status
                </span>

                <strong
                  className={
                    isOnline
                      ? styles.greenText
                      : styles.orangeText
                  }
                >

                  {websiteStatus}

                </strong>

              </div>

              {/* COMING SOON */}

              <div>

                <span>
                  Coming Soon mode
                </span>

                <strong>

                  {!settings
                    ? "Unavailable"
                    : comingSoon
                      ? "Enabled"
                      : "Disabled"}

                </strong>

              </div>

              {/* MAINTENANCE */}

              <div>

                <span>
                  Maintenance mode
                </span>

                <strong>

                  {!settings
                    ? "Unavailable"
                    : maintenance
                      ? "Enabled"
                      : "Disabled"}

                </strong>

              </div>

              {/* =================================
                  POPUP SYSTEM INFORMATION
              ================================= */}

              <div>

                <span>
                  Website popup
                </span>

                <strong
                  className={
                    popupSettings && popupEnabled
                      ? styles.greenText
                      : styles.orangeText
                  }
                >

                  {popupStatus}

                </strong>

              </div>

              {/* POPUP DATABASE */}

              <div>

                <span>
                  Popup database
                </span>

                <strong
                  className={
                    popupSettings
                      ? styles.greenText
                      : styles.orangeText
                  }
                >

                  {popupSettings
                    ? "Connected"
                    : "Unavailable"}

                </strong>

              </div>

              {/* POPUP FREQUENCY */}

              <div>

                <span>
                  Popup frequency
                </span>

                <strong>

                  {!popupSettings
                    ? "Unavailable"
                    : popupSettings.frequency === "always"
                      ? "Every page load"
                      : popupSettings.frequency === "session"
                        ? "Once per session"
                        : "Once per browser"}

                </strong>

              </div>

              {/* POPUP DELAY */}

              <div>

                <span>
                  Popup display delay
                </span>

                <strong>

                  {popupSettings
                    ? `${popupSettings.delay} seconds`
                    : "Unavailable"}

                </strong>

              </div>

              {/* POPUP LAST UPDATE */}

              <div>

                <span>
                  Last popup update
                </span>

                <strong>
                  {popupLastUpdate}
                </strong>

              </div>

              {/* WEBSITE LAST UPDATE */}

              <div>

                <span>
                  Last website settings update
                </span>

                <strong>
                  {lastUpdate}
                </strong>

              </div>

            </div>

          </section>

          {/* =================================
              FOOTER
          ================================= */}

          <footer className={styles.footer}>

            <span>
              © {new Date().getFullYear()} BSN.
              — All rights reserved.
            </span>

            <span>
              PRIVATE CONTROL CENTER / V.03
            </span>

          </footer>

        </div>

      </div>

    </main>
  );
}