import { auth } from "../../../auth";
import { getSupabase } from "../../../lib/supabase";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import styles from "./social.module.css";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// =========================================
// BSN — SOCIAL PUBLISHER
// =========================================

const STATUSES = [
  "queued",
  "published",
  "needs_review",
  "failed",
  "paused",
  "deleted",
] as const;

const FILTERS = [
  { value: "all", label: "All publications" },
  { value: "queued", label: "In queue" },
  { value: "published", label: "Published" },
  { value: "needs_review", label: "Review" },
  { value: "failed", label: "Failed" },
  { value: "paused", label: "Paused" },
  { value: "deleted", label: "Deleted" },
] as const;

const STATUS_LABELS: Record<string, string> = {
  queued: "In queue",
  published: "Published",
  needs_review: "Needs review",
  failed: "Failed",
  paused: "Paused",
  deleted: "Deleted",
  preparing: "Preparing",
  publishing: "Publishing",
};

const NOTICES: Record<string, string> = {
  paused: "Publication paused.",
  queued: "Publication returned to the queue.",
  deleted: "Publication removed from the queue. You can restore it from Deleted.",
  restored: "Publication restored to Paused. Resume it when ready.",
  confirmation_required: "Please confirm the action before continuing.",
  invalid_action: "Invalid publication action.",
  update_failed: "Unable to update this publication. Check the database configuration.",
  status_changed: "This publication has changed status or no longer exists. No changes were made.",
};

type PageProps = {
  searchParams: Promise<{
    status?: string;
    page?: string;
    notice?: string;
  }>;
};

type Publication = {
  id: string | number;
  title: string | null;
  status: string;
  paths: string[] | null;
  caption: string | null;
  captured_at: string | null;
  updated_at?: string | null;
  instagram_id?: string | null;
  container_id?: string | null;
  error?: string | null;
};

const PAGE_SIZE = 12;

// =========================================
// ADMIN AUTHENTICATION
// =========================================

async function requireAdmin() {
  const session = await auth();
  const adminEmail = process.env.ADMIN_EMAIL;

  if (
    !adminEmail ||
    !session?.user?.email ||
    session.user.email.trim().toLowerCase() !==
      adminEmail.trim().toLowerCase()
  ) {
    redirect("/login");
  }
}

async function admin() {
  await requireAdmin();
  return getSupabase();
}

// =========================================
// CHANGE PUBLICATION MODE
// =========================================

async function changeMode(form: FormData) {
  "use server";

  const db = await admin();
  const mode = String(form.get("mode") || "");

  if (!["paused", "preview", "live"].includes(mode)) {
    throw new Error("Invalid publication mode");
  }

  if (
    mode === "live" &&
    form.get("confirm") !== "yes"
  ) {
    redirect("/admin/social?notice=confirmation_required");
  }

  const { error } = await db
    .from("bsn_publisher_settings")
    .update({ mode })
    .eq("id", 1)
    .select("id")
    .single();

  if (error) {
    console.error("[BSN SOCIAL MODE]", error.message);
    throw new Error("Unable to update publication mode");
  }

  revalidatePath("/admin/social");
}

// =========================================
// CHANGE PUBLICATION HOURS
// =========================================

async function changeHours(form: FormData) {
  "use server";

  const db = await admin();

  const first = form.get("first");
  const second = form.get("second");

  if (
    typeof first !== "string" ||
    typeof second !== "string" ||
    !first.trim() ||
    !second.trim()
  ) {
    throw new Error("Missing publication hours");
  }

  const a = Number(first);
  const b = Number(second);

  if (
    !Number.isInteger(a) ||
    !Number.isInteger(b) ||
    a < 0 ||
    a > 23 ||
    b < 0 ||
    b > 23 ||
    b - a < 2
  ) {
    throw new Error(
      "Choose two hours at least 2 hours apart"
    );
  }

  const { error } = await db
    .from("bsn_publisher_settings")
    .update({
      hours: [a, b],
    })
    .eq("id", 1)
    .select("id")
    .single();

  if (error) {
    console.error("[BSN SOCIAL HOURS]", error.message);
    throw new Error("Unable to update schedule");
  }

  revalidatePath("/admin/social");
}

// =========================================
// CHANGE PUBLICATION CAPTION
// =========================================

async function changeCaption(form: FormData) {
  "use server";

  const db = await admin();

  const id = String(form.get("id") || "");
  const caption = String(
    form.get("caption") || ""
  ).trim();

  const tags =
    caption.match(/#[\p{L}\p{N}_]+/gu) || [];

  if (
    !id ||
    !caption ||
    caption.length > 2200 ||
    tags.length !== 5 ||
    new Set(
      tags.map((tag) => tag.toLowerCase())
    ).size !== 5 ||
    !tags.some(
      (tag) => tag.toLowerCase() === "#bsn"
    )
  ) {
    throw new Error(
      "Caption must have 5 unique hashtags including #BSN"
    );
  }

  const { error } = await db
    .from("bsn_publications")
    .update({
      caption,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .in("status", ["queued", "paused"])
    .select("id")
    .single();

  if (error) {
    console.error("[BSN SOCIAL CAPTION]", error.message);
    throw new Error("Unable to update caption");
  }

  revalidatePath("/admin/social");
}

// =========================================
// INDIVIDUAL PUBLICATION MANAGEMENT
// =========================================

async function changePublicationStatus(form: FormData) {
  "use server";

  const db = await admin();
  const id = String(form.get("id") || "").trim();
  const action = String(form.get("intent") || "");
  const requestedFilter = String(form.get("status") || "all");
  const filter = FILTERS.some((item) => item.value === requestedFilter)
    ? requestedFilter
    : "all";

  const finish = (notice: string): never => {
    revalidatePath("/admin/social");
    // Reset pagination after removing an item from a filter.
    redirect(`/admin/social?status=${filter}&notice=${notice}`);
  };

  let from: string[];
  let to: string;
  let notice: string;

  if (!id || id.length > 128) {
    return finish("invalid_action");
  }

  switch (action) {
    case "pause":
      from = ["queued"];
      to = "paused";
      notice = "paused";
      break;
    case "resume":
      from = ["paused"];
      to = "queued";
      notice = "queued";
      break;
    case "delete":
      if (form.get("confirm_delete") !== "yes") {
        return finish("confirmation_required");
      }
      from = ["queued", "paused"];
      to = "deleted";
      notice = "deleted";
      break;
    case "restore":
      from = ["deleted"];
      // Restore to Paused; a separate Resume action is required.
      to = "paused";
      notice = "restored";
      break;
    default:
      return finish("invalid_action");
  }

  // Atomic status guard: never modify a job already claimed or published.
  const { data, error } = await db
    .from("bsn_publications")
    .update({ status: to, updated_at: new Date().toISOString() })
    .eq("id", id)
    .in("status", from)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("[BSN SOCIAL STATUS]", error.code, error.message);
    return finish("update_failed");
  }

  if (!data) {
    return finish("status_changed");
  }

  return finish(notice);
}

// =========================================
// REFRESH PAGE
// =========================================

async function refreshSocial(form: FormData) {
  "use server";

  await requireAdmin();

  const status = String(form.get("status") || "all");
  const rawPage = Number(form.get("page") || 1);

  const safeStatus = FILTERS.some(
    (filter) => filter.value === status
  )
    ? status
    : "all";

  const safePage =
    Number.isSafeInteger(rawPage) && rawPage > 0
      ? Math.min(rawPage, 100000)
      : 1;

  revalidatePath("/admin/social");

  redirect(
    `/admin/social?status=${safeStatus}&page=${safePage}`
  );
}

// =========================================
// DATE FORMATTER
// =========================================

function formatDate(value?: string | null) {
  if (!value) {
    return "Unknown date";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  }).format(date);
}

function formatHour(value: unknown) {
  const hour = Number(value);

  if (
    !Number.isInteger(hour) ||
    hour < 0 ||
    hour > 23
  ) {
    return "--:--";
  }

  return `${String(hour).padStart(2, "0")}:00`;
}

// =========================================
// DATABASE ERROR COMPONENT
// =========================================

function DatabaseUnavailable() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <Link
          href="/admin"
          className={styles.back}
        >
          ← Back to dashboard
        </Link>

        <p className={styles.kicker}>
          BSN / MANAGEMENT / SOCIAL
        </p>

        <h1>
          Social Publisher<span>.</span>
        </h1>

        <section className={styles.panel}>
          <div className={styles.sectionLabel}>
            CONNECTION ERROR
          </div>

          <h2>Database unavailable</h2>

          <p className={styles.error}>
            Unable to connect to the BSN Publisher
            database.
          </p>

          <p>
            Check the Supabase connection and
            environment configuration.
          </p>

          <form action={refreshSocial}>
            <button type="submit">
              Retry connection
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

// =========================================
// SOCIAL PUBLISHER PAGE
// =========================================

export default async function SocialPage({
  searchParams,
}: PageProps) {
  await requireAdmin();

  const params = await searchParams;

  const filter = FILTERS.some(
    (item) => item.value === params.status
  )
    ? params.status!
    : "all";

  const requestedPage = Number(params.page || 1);

  const currentPage =
    Number.isSafeInteger(requestedPage) &&
    requestedPage > 0
      ? Math.min(requestedPage, 100000)
      : 1;

  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  try {
    const db = getSupabase();

    // =========================================
    // PUBLICATION QUERY
    // =========================================

    let publicationsQuery = db
      .from("bsn_publications")
      .select("*", { count: "exact" });

    if (filter !== "all") {
      publicationsQuery =
        publicationsQuery.eq("status", filter);
    } else {
      publicationsQuery = publicationsQuery.neq("status", "deleted");
    }

    publicationsQuery = publicationsQuery
      .order("captured_at", {
        ascending: filter !== "published",
        nullsFirst: false,
      })
      .order("id", {
        ascending: true,
      })
      .range(from, to);

    // =========================================
    // LOAD DATABASE
    // =========================================

    const [settings, jobs, ...counts] =
      await Promise.all([
        db
          .from("bsn_publisher_settings")
          .select("*")
          .eq("id", 1)
          .single(),

        publicationsQuery,

        ...STATUSES.map((status) =>
          db
            .from("bsn_publications")
            .select("id", {
              count: "exact",
              head: true,
            })
            .eq("status", status)
        ),
      ]);

    if (
      settings.error ||
      !settings.data ||
      jobs.error ||
      counts.some((count) => count.error)
    ) {
      console.error("[BSN SOCIAL V4]", {
        settings: {
          status: settings.status,
          code: settings.error?.code,
          message:
            settings.error?.message?.slice(0, 500),
        },

        publications: {
          status: jobs.status,
          code: jobs.error?.code,
          message:
            jobs.error?.message?.slice(0, 500),
        },

        counts: counts.map((count, i) => ({
          name: STATUSES[i],
          status: count.status,
          message:
            count.error?.message?.slice(0, 500),
        })),
      });

      return <DatabaseUnavailable />;
    }

    // =========================================
    // SETTINGS
    // =========================================

    const cfg = settings.data;

    const mode = String(
      cfg.mode || "unknown"
    ).toLowerCase();

    const hours = Array.isArray(cfg.hours)
      ? cfg.hours
      : [];

    const total = jobs.count ?? 0;

    const totalPages = Math.max(
      1,
      Math.ceil(total / PAGE_SIZE)
    );

    const metrics = STATUSES.map((status, index) => ({
      label: STATUS_LABELS[status] || status,
      status,
      count: counts[index].count ?? 0,
    }));

    // =========================================
    // GENERATE ALL IMAGE PREVIEWS
    // =========================================

    const publications =
      (jobs.data || []) as Publication[];

    const allPaths = Array.from(
      new Set(
        publications.flatMap((job) =>
          Array.isArray(job.paths)
            ? job.paths.filter(
                (path): path is string =>
                  typeof path === "string" &&
                  path.length > 0
              )
            : []
        )
      )
    );

    const previewMap = new Map<string, string>();

    // Batch signed URLs to reduce requests.
    for (let i = 0; i < allPaths.length; i += 100) {
      const batch = allPaths.slice(i, i + 100);

      try {
        const { data, error } = await db.storage
          .from("bsn-instagram")
          .createSignedUrls(batch, 900);

        if (error) {
          console.warn(
            "[BSN SOCIAL PREVIEWS]",
            error.message
          );

          continue;
        }

        for (const image of data || []) {
          if (image.path && image.signedUrl) {
            previewMap.set(
              image.path,
              image.signedUrl
            );
          }
        }
      } catch (error) {
        console.warn(
          "[BSN SOCIAL PREVIEWS] Storage unavailable",
          error instanceof Error
            ? error.message
            : "Unknown error"
        );
      }
    }

    const items = publications.map((job) => {
      const paths = Array.isArray(job.paths)
        ? job.paths.filter(
            (path): path is string =>
              typeof path === "string" &&
              path.length > 0
          )
        : [];

      return {
        ...job,
        paths,
        previews: paths.map(
          (path) => previewMap.get(path) || null
        ),
      };
    });

    // =========================================
    // PAGE RENDERING
    // =========================================

    return (
      <main className={styles.page}>
        <div className={styles.container}>

          {/* TOP BAR */}

          <header className={styles.topbar}>
            <Link
              href="/admin"
              className={styles.back}
            >
              <span>←</span> Back to dashboard
            </Link>

            <span className={styles.reference}>
              BSN / SOCIAL / 01
            </span>
          </header>

          {/* HEADER */}

          <section className={styles.header}>
            <div>
              <p className={styles.kicker}>
                MANAGEMENT / INSTAGRAM
              </p>

              <h1>
                Social Publisher<span>.</span>
              </h1>

              <p className={styles.description}>
                Manage, preview and schedule your
                Instagram publications.
              </p>
            </div>

            <div
              className={`${styles.modeBadge} ${
                mode === "live"
                  ? styles.modeLive
                  : mode === "preview"
                    ? styles.modePreview
                    : styles.modePaused
              }`}
            >
              <span className={styles.statusDot} />

              {mode.toUpperCase()}
            </div>
          </section>

          {params.notice && Object.prototype.hasOwnProperty.call(NOTICES, params.notice) && (
            <div className={`${styles.notice} ${
              ["confirmation_required", "invalid_action", "update_failed", "status_changed"].includes(params.notice)
                ? styles.noticeError
                : ""
            }`} role="status">
              <span>{NOTICES[params.notice]}</span>
              <Link href={`/admin/social?status=${filter}`}>Dismiss ×</Link>
            </div>
          )}

          {/* METRICS */}

          <section className={styles.metrics}>
            {metrics.map((metric, index) => (
              <Link
                key={metric.status}
                href={`/admin/social?status=${metric.status}`}
                className={`${styles.metric} ${
                  filter === metric.status
                    ? styles.metricActive
                    : ""
                }`}
              >
                <div className={styles.metricTop}>
                  <span>{metric.label}</span>

                  <small>
                    0{index + 1}
                  </small>
                </div>

                <strong>
                  {String(metric.count).padStart(2, "0")}
                </strong>

                <span className={styles.metricArrow}>
                  ↗
                </span>
              </Link>
            ))}
          </section>

          {/* CONTROL PANELS */}

          <section className={styles.controlGrid}>

            {/* PUBLICATION MODE */}

            <div className={styles.panel}>
              <span className={styles.sectionLabel}>
                01 — AUTOMATION
              </span>

              <h2>Publication control</h2>

              <p>
                Manage the automatic Instagram
                publishing process.
              </p>

              <div className={styles.currentMode}>
                <span>Current mode</span>
                <strong>{mode.toUpperCase()}</strong>
              </div>

              <form action={changeMode}>
                <div className={styles.modeButtons}>
                  <button
                    name="mode"
                    value="paused"
                    className={
                      mode === "paused"
                        ? styles.selectedButton
                        : ""
                    }
                  >
                    Pause
                  </button>

                  <button
                    name="mode"
                    value="preview"
                    className={
                      mode === "preview"
                        ? styles.selectedButton
                        : ""
                    }
                  >
                    Generate previews
                  </button>
                </div>

                <label className={styles.confirmation}>
                  <input
                    type="checkbox"
                    name="confirm"
                    value="yes"
                  />

                  <span>
                    I authorize real Instagram
                    publications.
                  </span>
                </label>

                <button
                  name="mode"
                  value="live"
                  className={styles.liveButton}
                >
                  Go live <span>↗</span>
                </button>
              </form>

              <p className={styles.panelNote}>
                Preview mode generates captions
                without publishing. Pausing does not
                cancel requests already sent to Meta.
              </p>
            </div>

            {/* SCHEDULE */}

            <div className={styles.panel}>
              <span className={styles.sectionLabel}>
                02 — SCHEDULE
              </span>

              <h2>Daily schedule</h2>

              <p>
                Two daily publication slots.
                Timezone: Europe/Paris.
              </p>

              <div className={styles.schedulePreview}>
                <div>
                  <small>FIRST PUBLICATION</small>

                  <strong>
                    {formatHour(hours[0] ?? 12)}
                  </strong>
                </div>

                <div>
                  <small>SECOND PUBLICATION</small>

                  <strong>
                    {formatHour(hours[1] ?? 18)}
                  </strong>
                </div>
              </div>

              <form
                action={changeHours}
                className={styles.scheduleForm}
              >
                <label>
                  First hour

                  <input
                    type="number"
                    name="first"
                    min="0"
                    max="23"
                    required
                    defaultValue={hours[0] ?? 12}
                  />
                </label>

                <label>
                  Second hour

                  <input
                    type="number"
                    name="second"
                    min="0"
                    max="23"
                    required
                    defaultValue={hours[1] ?? 18}
                  />
                </label>

                <button type="submit">
                  Save schedule
                </button>
              </form>

              <p className={styles.panelNote}>
                These are configured publication
                slots. Actual publishing depends on
                the automation worker.
              </p>
            </div>
          </section>

          {/* PUBLICATION MANAGER */}

          <section className={styles.publications}>
            <div className={styles.publicationsHeader}>
              <div>
                <span className={styles.sectionLabel}>
                  03 — CONTENT MANAGER
                </span>

                <h2>Publications.</h2>

                <p>
                  Browse your scheduled and published
                  Instagram content.
                </p>
              </div>

              <form action={refreshSocial}>
                <input
                  type="hidden"
                  name="status"
                  value={filter}
                />

                <input
                  type="hidden"
                  name="page"
                  value={currentPage}
                />

                <button type="submit">
                  ↻ Refresh
                </button>
              </form>
            </div>

            {/* FILTERS */}

            <nav
              className={styles.tabs}
              aria-label="Publication filters"
            >
              {FILTERS.map((item) => (
                <Link
                  key={item.value}
                  href={`/admin/social?status=${item.value}`}
                  className={`${styles.tab} ${
                    filter === item.value
                      ? styles.tabActive
                      : ""
                  }`}
                  aria-current={
                    filter === item.value
                      ? "page"
                      : undefined
                  }
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className={styles.resultsBar}>
              <span>
                {total} publication{total !== 1 ? "s" : ""}
              </span>

              <span>
                {filter === "published"
                  ? "Newest capture first"
                  : "Oldest capture first"}
              </span>
            </div>

            {/* EMPTY STATE */}

            {items.length === 0 && (
              <div className={styles.empty}>
                <span className={styles.emptyIcon}>
                  ▧
                </span>

                <h3>No publications found.</h3>

                <p>
                  {filter === "all" ||
                  filter === "queued"
                    ? "Imported photos will appear here when they are added to the publication queue."
                    : "There are no publications on this page matching the selected status."}
                </p>

                {filter !== "all" && (
                  <Link href="/admin/social">
                    View all publications ↗
                  </Link>
                )}
              </div>
            )}

            {/* INSTAGRAM GRID */}

            <div className={styles.publicationGrid}>
              {items.map((job) => (
                <article
                  key={job.id}
                  className={styles.job}
                >

                  {/* INSTAGRAM HEADER */}

                  <header className={styles.postHeader}>
                    <div className={styles.avatar}>
                      B.
                    </div>

                    <div className={styles.postIdentity}>
                      <strong>BSN</strong>

                      <small>
                        Independent Creative Studio
                      </small>
                    </div>

                    <span className={styles.postMenu}>
                      •••
                    </span>
                  </header>

                  {/* IMAGE CAROUSEL */}

                  <div className={styles.media}>
                    <span
                      className={`${styles.postStatus} ${
                        job.status === "published"
                          ? styles.statusPublished
                          : job.status === "queued"
                            ? styles.statusQueued
                            : job.status === "failed"
                              ? styles.statusFailed
                              : job.status === "paused"
                                ? styles.statusPaused
                                : job.status === "deleted"
                                  ? styles.statusDeleted
                                  : styles.statusReview
                      }`}
                    >
                      {STATUS_LABELS[job.status] ||
                        job.status}
                    </span>

                    {job.paths.length > 1 && (
                      <span className={styles.imageCount}>
                        ▣ {job.paths.length}
                      </span>
                    )}

                    {job.previews.length > 0 ? (
                      <div
                        className={styles.carousel}
                        tabIndex={0}
                        aria-label="Publication images. Scroll horizontally to browse."
                      >
                        {job.previews.map(
                          (preview, index) => (
                            <div
                              key={`${job.id}-${index}`}
                              id={`photo-${job.id}-${index}`}
                              className={styles.slide}
                            >
                              {preview ? (
                                <img
                                  src={preview}
                                  alt={`${job.title || "Publication"} — ${index + 1}`}
                                  loading="lazy"
                                />
                              ) : (
                                <div
                                  className={
                                    styles.noImage
                                  }
                                >
                                  <span>▧</span>
                                  <small>
                                    Preview unavailable
                                  </small>
                                </div>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <div className={styles.noImage}>
                        <span>▧</span>
                        <small>No image available</small>
                      </div>
                    )}
                  </div>

                  {/* CAROUSEL NAVIGATION */}

                  {job.previews.length > 1 && (
                    <div className={styles.thumbnailBar}>
                      {job.previews.map(
                        (preview, index) => (
                          <a
                            key={index}
                            href={`#photo-${job.id}-${index}`}
                            className={styles.thumbnail}
                            aria-label={`View image ${index + 1}`}
                          >
                            {preview ? (
                              <img
                                src={preview}
                                alt={`Image ${index + 1}`}
                                loading="lazy"
                              />
                            ) : (
                              <span>{index + 1}</span>
                            )}
                          </a>
                        )
                      )}
                    </div>
                  )}

                  {/* INSTAGRAM PREVIEW */}

                  <div className={styles.postBody}>
                    <div className={styles.postActions}>
                      <span>♡</span>
                      <span>♧</span>
                      <span>➤</span>

                      <span
                        className={styles.bookmark}
                      >
                        ♧
                      </span>
                    </div>

                    <span className={styles.previewLabel}>
                      INSTAGRAM PREVIEW
                    </span>

                    <h3>
                      {job.title || "Untitled publication"}
                    </h3>

                    <p className={styles.caption}>
                      <strong>BSN </strong>

                      {job.caption ||
                        "Caption awaiting generation."}
                    </p>

                    <div className={styles.postMeta}>
                      <span>
                        {job.paths.length} image
                        {job.paths.length !== 1
                          ? "s"
                          : ""}
                      </span>

                      <span>·</span>

                      <span>
                        {job.paths.length > 1
                          ? "Carousel"
                          : "Photo"}
                      </span>
                    </div>

                    <div className={styles.date}>
                      Capture date:{" "}
                      {formatDate(job.captured_at)}
                    </div>

                    {/* INDIVIDUAL PUBLICATION CONTROLS */}

                    {(job.status === "queued" || job.status === "paused" || job.status === "deleted") && (
                      <div className={styles.jobControls}>
                        {job.status === "paused" && (
                          <p className={styles.jobNote}>This publication is suspended individually.</p>
                        )}
                        {job.status === "deleted" && (
                          <p className={styles.jobNote}>Removed from the queue. Original photos are preserved.</p>
                        )}
                        <form action={changePublicationStatus}>
                          <input type="hidden" name="id" value={job.id} />
                          <input type="hidden" name="status" value={filter} />
                          <button
                            type="submit"
                            name="intent"
                            value={job.status === "queued" ? "pause" : job.status === "paused" ? "resume" : "restore"}
                            className={job.status === "queued" ? styles.pauseJobButton : styles.resumeJobButton}
                          >
                            {job.status === "queued" ? "Ⅱ  Pause publication" : job.status === "paused" ? "▶  Resume publication" : "↶  Restore to paused"}
                          </button>
                        </form>
                        {job.status !== "deleted" && (
                          <details className={styles.deleteDetails}>
                            <summary>Remove publication</summary>
                            <form action={changePublicationStatus}>
                              <input type="hidden" name="id" value={job.id} />
                              <input type="hidden" name="status" value={filter} />
                              <label className={styles.confirmation}>
                                <input type="checkbox" name="confirm_delete" value="yes" required />
                                <span>Remove this publication from the queue. It can be restored later.</span>
                              </label>
                              <button type="submit" name="intent" value="delete" className={styles.deleteJobButton}>
                                Confirm deletion
                              </button>
                            </form>
                          </details>
                        )}
                      </div>
                    )}

                    {/* CAPTION EDITOR */}

                    {(job.status === "queued" || job.status === "paused") && (
                      <details className={styles.editor}>
                        <summary>
                          Edit caption
                          <span>+</span>
                        </summary>

                        <form action={changeCaption}>
                          <input
                            type="hidden"
                            name="id"
                            value={job.id}
                          />

                          <textarea
                            name="caption"
                            rows={6}
                            required
                            maxLength={2200}
                            defaultValue={
                              job.caption || ""
                            }
                            placeholder="Write an Instagram caption..."
                          />

                          <small>
                            5 unique hashtags required,
                            including #BSN.
                          </small>

                          <button type="submit">
                            Save caption
                          </button>
                        </form>
                      </details>
                    )}

                    {/* PUBLISHED INFORMATION */}

                    {job.status === "published" && (
                      <div className={styles.publishedInfo}>
                        <span>✓</span>

                        <div>
                          <strong>
                            Published on Instagram
                          </strong>

                          {job.instagram_id && (
                            <small>
                              ID: {job.instagram_id}
                            </small>
                          )}
                        </div>
                      </div>
                    )}

                    {/* PUBLICATION ERRORS */}

                    {job.error && (
                      <details className={styles.errorBox}>
                        <summary>
                          Publication error
                        </summary>

                        <p>{job.error}</p>
                      </details>
                    )}

                    {job.container_id && (
                      <details
                        className={styles.technicalInfo}
                      >
                        <summary>
                          Technical information
                        </summary>

                        <small>
                          Container: {job.container_id}
                        </small>
                      </details>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {/* PAGINATION */}

            {(totalPages > 1 ||
              currentPage > 1) && (
              <nav
                className={styles.pagination}
                aria-label="Publication pages"
              >
                {currentPage > 1 ? (
                  <Link
                    href={`/admin/social?status=${filter}&page=${currentPage - 1}`}
                  >
                    ← Previous
                  </Link>
                ) : (
                  <span
                    className={styles.disabledLink}
                  >
                    ← Previous
                  </span>
                )}

                <span>
                  Page {currentPage} / {totalPages}
                </span>

                {currentPage < totalPages ? (
                  <Link
                    href={`/admin/social?status=${filter}&page=${currentPage + 1}`}
                  >
                    Next →
                  </Link>
                ) : (
                  <span
                    className={styles.disabledLink}
                  >
                    Next →
                  </span>
                )}
              </nav>
            )}
          </section>

          {/* FOOTER */}

          <footer className={styles.footer}>
            <span>BSN — Independent Creative Studio</span>

            <span>
              Social Publisher / Management System
            </span>
          </footer>
        </div>
      </main>
    );
  } catch (error) {
    console.error(
      "[BSN SOCIAL V4] Connection failed:",
      error instanceof Error
        ? error.message
        : "Unknown error"
    );

    return <DatabaseUnavailable />;
  }
}