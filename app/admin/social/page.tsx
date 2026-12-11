import { auth } from "../../../auth";
import { getSupabase } from "../../../lib/supabase";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import styles from "./social.module.css";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// =========================================
// BSN — CONFIGURATION
// =========================================

const STATUSES = [
  "queued",
  "published",
  "needs_review",
  "failed",
] as const;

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
    throw new Error("Confirmation required");
  }

  const { error } = await db
    .from("bsn_publisher_settings")
    .update({ mode })
    .eq("id", 1)
    .select("id")
    .single();

  if (error) {
    throw new Error(error.message);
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
    throw new Error(error.message);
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
    .eq("status", "queued")
    .select("id")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/social");
}

// =========================================
// REFRESH PAGE
// =========================================

async function refreshSocial() {
  "use server";

  await requireAdmin();

  revalidatePath("/admin/social");
  redirect("/admin/social");
}

// =========================================
// DATABASE ERROR COMPONENT
// =========================================

function DatabaseUnavailable() {
  return (
    <main className={styles.page}>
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
        <h2>Database unavailable</h2>

        <p className={styles.error}>
          Unable to connect to the BSN Publisher
          database.
        </p>

        <p>
          Check the database configuration and
          Supabase service status.
        </p>

        <form
          action={refreshSocial}
          className={styles.controls}
        >
          <button type="submit">
            Retry connection
          </button>
        </form>
      </section>
    </main>
  );
}

// =========================================
// SOCIAL PUBLISHER PAGE
// =========================================

export default async function SocialPage() {
  await requireAdmin();

  try {
    const db = getSupabase();

    const [settings, jobs, ...counts] =
      await Promise.all([
        db
          .from("bsn_publisher_settings")
          .select("*")
          .eq("id", 1)
          .single(),

        db
          .from("bsn_publications")
          .select("*")
          .order("captured_at", {
            ascending: true,
          })
          .limit(100),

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

    // DATABASE DIAGNOSTICS

    if (
      settings.error ||
      !settings.data ||
      jobs.error ||
      counts.some((count) => count.error)
    ) {
      console.error("[BSN SOCIAL V3]", {
        settings: {
          status: settings.status,
          code: settings.error?.code,
          message: settings.error?.message?.slice(
            0,
            500
          ),
        },

        publications: {
          status: jobs.status,
          code: jobs.error?.code,
          message: jobs.error?.message?.slice(
            0,
            500
          ),
        },

        counts: counts.map((count, i) => ({
          name: STATUSES[i],
          status: count.status,
          code: count.error?.code,
          message: count.error?.message?.slice(
            0,
            500
          ),
        })),
      });

      return <DatabaseUnavailable />;
    }

    const cfg = settings.data;

    const mode = String(
      cfg.mode || "unknown"
    ).toUpperCase();

    const hours =
      Array.isArray(cfg.hours)
        ? cfg.hours
        : [];

    // =========================================
    // GENERATE PUBLICATION PREVIEWS
    // =========================================

    const items = await Promise.all(
      (jobs.data || []).map(async (job) => {
        const paths = Array.isArray(job.paths)
          ? job.paths
          : [];

        let preview: string | null = null;

        if (
          typeof paths[0] === "string" &&
          paths[0]
        ) {
          try {
            const { data, error } = await db.storage
              .from("bsn-instagram")
              .createSignedUrl(paths[0], 900);

            if (error) {
              console.warn(
                "[BSN SOCIAL] Preview unavailable:",
                job.id,
                error.message
              );
            }

            preview = data?.signedUrl || null;
          } catch {
            console.warn(
              "[BSN SOCIAL] Preview failed:",
              job.id
            );
          }
        }

        return {
          ...job,
          paths,
          preview,
        };
      })
    );

    // =========================================
    // PAGE RENDERING
    // =========================================

    return (
      <main className={styles.page}>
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

        <p>
          Instagram automation · Europe/Paris · {mode}
        </p>

        {/* METRICS */}

        <section className={styles.metrics}>
          {[
            "Queued",
            "Published",
            "Review",
            "Failed",
          ].map((name, i) => (
            <div key={name}>
              <small>{name}</small>
              <strong>
                {counts[i].count ?? "—"}
              </strong>
            </div>
          ))}
        </section>

        {/* PUBLICATION CONTROL */}

        <section className={styles.panel}>
          <h2>Publication control</h2>

          <p>
            Preview generates captions only.
            Live sends real Instagram posts.
            Pause does not cancel a request
            already sent to Meta.
          </p>

          <form
            action={changeMode}
            className={styles.controls}
          >
            <button name="mode" value="paused">
              Pause
            </button>

            <button name="mode" value="preview">
              Generate previews
            </button>

            <label>
              <input
                type="checkbox"
                name="confirm"
                value="yes"
              />

              {" "}
              I authorize real Instagram publications
            </label>

            <button name="mode" value="live">
              Go live
            </button>
          </form>

          <form
            action={changeHours}
            className={styles.controls}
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
        </section>

        {/* PUBLICATION QUEUE */}

        <section>
          <h2>Publication queue</h2>

          <p>
            Showing up to 100 entries.
            Refresh to see new uploads.
          </p>

          <form
            action={refreshSocial}
            className={styles.controls}
          >
            <button type="submit">
              Refresh queue
            </button>
          </form>

          {items.length === 0 && (
            <p>No publications in the queue.</p>
          )}

          {items.map((job) => (
            <article
              key={job.id}
              className={styles.job}
            >
              {job.preview && (
                <img
                  src={job.preview}
                  alt="Publication preview"
                  loading="lazy"
                />
              )}

              <div>
                <small>
                  {String(
                    job.status || "unknown"
                  ).toUpperCase()}
                  {" · "}
                  {job.paths.length} image(s)
                </small>

                <h3>{job.title}</h3>

                <p>
                  {job.captured_at
                    ? new Date(
                        job.captured_at
                      ).toLocaleString("fr-FR", {
                        timeZone: "Europe/Paris",
                      })
                    : "Unknown capture date"}
                </p>

                {job.status === "queued" ? (
                  <form action={changeCaption}>
                    <input
                      type="hidden"
                      name="id"
                      value={job.id}
                    />

                    <textarea
                      name="caption"
                      rows={4}
                      maxLength={2200}
                      defaultValue={
                        job.caption || ""
                      }
                      placeholder="Awaiting AI preview…"
                    />

                    <button type="submit">
                      Save caption
                    </button>
                  </form>
                ) : (
                  <p>{job.caption}</p>
                )}

                {job.error && (
                  <p className={styles.error}>
                    {job.error}
                  </p>
                )}

                {job.instagram_id && (
                  <small>
                    Instagram ID: {job.instagram_id}
                  </small>
                )}

                {job.container_id && (
                  <small>
                    {" · "}
                    Container: {job.container_id}
                  </small>
                )}
              </div>
            </article>
          ))}
        </section>
      </main>
    );
  } catch (error) {
    console.error(
      "[BSN SOCIAL] Connection failed:",
      error instanceof Error
        ? error.message
        : "Unknown database error"
    );

    return <DatabaseUnavailable />;
  }
}