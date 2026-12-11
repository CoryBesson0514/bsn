import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import exifr from "exifr";
import { createClient } from "@supabase/supabase-js";

// =========================================
// BSN — SOCIAL MEDIA IMPORTER
// =========================================

const ROOT = path.join(process.cwd(), "public", "events");

const SUPABASE_URL =
  "https://zjnwxebojwclwslarshj.supabase.co";

const FUNCTION_URL =
  `${SUPABASE_URL}/functions/v1/bsn-publisher`;

const INGEST_SECRET =
  process.env.BSN_INGEST_SECRET;

const DATABASE_KEY =
  process.env.BSN_DATABASE_SECRET ||
  process.env.SUPABASE_SERVICE_ROLE_KEY;

const ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const PHOTOS_PER_POST = 5;

const EXECUTE = process.argv.includes("--execute");

// =========================================
// BSN — EVENTS
// =========================================

const EVENTS = [
  {
    folder: "carburacoeur",
    title: "Carburacoeur",
    fallbackDate: null,
  },
  {
    folder: "orange/rasso",
    title: "Orange — Automotive Meeting",
    fallbackDate: null,
  },
  {
    folder: "orange/veraison",
    title: "Orange — Fête de la Véraison",
    fallbackDate: null,
  },
  {
    folder: "swiss",
    title: "Swiss Automotive Meeting",
    fallbackDate: null,
  },
];

// =========================================
// CONFIGURATION
// =========================================

if (!DATABASE_KEY || !INGEST_SECRET) {
  throw new Error(
    "Missing BSN_DATABASE_SECRET or BSN_INGEST_SECRET"
  );
}

const db = createClient(SUPABASE_URL, DATABASE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

// =========================================
// FIND PHOTOS
// =========================================

async function scanDirectory(directory) {
  const entries = await fs.readdir(directory, {
    withFileTypes: true,
  });

  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...await scanDirectory(fullPath));
      continue;
    }

    if (
      entry.isFile() &&
      /\.(jpg|jpeg)$/i.test(entry.name)
    ) {
      files.push(fullPath);
    }
  }

  return files.sort();
}

// =========================================
// READ PHOTO DATE
// =========================================

async function getCaptureDate(file, fallbackDate) {
  try {
    // Read the file without leaving a FileHandle open.
    const buffer = await fs.readFile(file);

    const metadata = await exifr.parse(buffer, [
      "DateTimeOriginal",
      "CreateDate",
      "ModifyDate",
    ]);

    const date =
      metadata?.DateTimeOriginal ||
      metadata?.CreateDate ||
      metadata?.ModifyDate;

    if (
      date instanceof Date &&
      Number.isFinite(date.getTime())
    ) {
      return date.toISOString();
    }
  } catch {
    // Continue if EXIF metadata is unavailable.
  }

  // Try the original Sony RAW file.

  const directory = path.dirname(file);
  const filename = path.parse(file).name;

  const candidates = [
    path.join(directory, `${filename}.ARW`),
    path.join(directory, `${filename}.arw`),
    path.join(directory, `${filename}.ARW_`),
    path.join(directory, "..", `${filename}.ARW`),
    path.join(directory, "..", `${filename}.arw`),
  ];

  for (const rawFile of candidates) {
    try {
      const buffer = await fs.readFile(rawFile);

      const metadata = await exifr.parse(buffer, [
        "DateTimeOriginal",
        "CreateDate",
      ]);

      const date =
        metadata?.DateTimeOriginal ||
        metadata?.CreateDate;

      if (
        date instanceof Date &&
        Number.isFinite(date.getTime())
      ) {
        return date.toISOString();
      }
    } catch {
      // Try the next candidate.
    }
  }

  // Use the event date if configured.

  if (fallbackDate) {
    const date = new Date(fallbackDate);

    if (Number.isFinite(date.getTime())) {
      return date.toISOString();
    }
  }

  return null;
}

// =========================================
// PREPARE INSTAGRAM JPEG
// =========================================

async function prepareImage(file) {
  for (const quality of [92, 85, 75, 65]) {
    const buffer = await sharp(file)
      .rotate()
      .resize({
        width: 1440,
        height: 1800,
        fit: "inside",
        withoutEnlargement: true,
      })
      .toColourspace("srgb")
      .jpeg({
        quality,
        mozjpeg: true,
      })
      .toBuffer();

    if (buffer.length <= 5 * 1024 * 1024) {
      return buffer;
    }
  }

  throw new Error(
    `Unable to prepare image: ${file}`
  );
}

function sha256(buffer) {
  return crypto
    .createHash("sha256")
    .update(buffer)
    .digest("hex");
}

// =========================================
// EDGE FUNCTION REQUEST
// =========================================

async function callPublisher(
  action,
  body,
  contentType,
  extraParams = {}
) {
  const url = new URL(FUNCTION_URL);

  url.searchParams.set("action", action);

  for (const [key, value] of Object.entries(extraParams)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "X-BSN-Key": INGEST_SECRET,
      "Content-Type": contentType,
      ...(ANON_KEY
        ? { apikey: ANON_KEY }
        : {}),
    },
    body,
    signal: AbortSignal.timeout(60000),
  });

  const result = await response
    .json()
    .catch(() => null);

  if (!response.ok || !result || result.error) {
    throw new Error(
      result?.error ||
      `Publisher HTTP ${response.status}`
    );
  }

  return result;
}

// =========================================
// EXISTING PUBLICATIONS
// =========================================

async function getExistingPaths() {
  const existing = new Set();

  let offset = 0;

  while (true) {
    const { data, error } = await db
      .from("bsn_publications")
      .select("paths")
      .order("id", { ascending: true })
      .range(offset, offset + 499);

    if (error) {
      throw new Error(error.message);
    }

    for (const publication of data || []) {
      for (const imagePath of publication.paths || []) {
        existing.add(imagePath);
      }
    }

    if (!data || data.length < 500) {
      break;
    }

    offset += 500;
  }

  return existing;
}

// =========================================
// UPLOAD PHOTO
// =========================================

async function uploadPhoto(photo) {
  const result = await callPublisher(
    "upload",
    photo.buffer,
    "image/jpeg",
    { sha: photo.hash }
  );

  return result.path;
}

// =========================================
// CREATE PUBLICATION
// =========================================

async function enqueuePublication(
  title,
  capturedAt,
  paths
) {
  return await callPublisher(
    "enqueue",
    JSON.stringify({
      title,
      captured_at: capturedAt,
      paths,
    }),
    "application/json"
  );
}

// =========================================
// MAIN IMPORTER
// =========================================

async function main() {
  console.log("");
  console.log("====================================");
  console.log(" BSN — SOCIAL MEDIA IMPORTER");
  console.log("====================================");
  console.log(
    EXECUTE ? "Mode: IMPORT" : "Mode: DRY RUN"
  );
  console.log("");

  const existing = await getExistingPaths();
  const detected = new Set();

  const publications = [];

  let scanned = 0;
  let duplicates = 0;
  let missingDates = 0;
  let failed = 0;

  for (const event of EVENTS) {
    const directory = path.join(
      ROOT,
      event.folder
    );

    let files;

    try {
      files = await scanDirectory(directory);
    } catch (error) {
      console.warn(
        `Cannot scan ${event.folder}:`,
        error.message
      );
      continue;
    }

    console.log(
      `[EVENT] ${event.title}: ${files.length} JPEG`
    );

    const photos = [];

    for (const file of files) {
      scanned++;

      try {
        const capturedAt = await getCaptureDate(
          file,
          event.fallbackDate
        );

        if (!capturedAt) {
          missingDates++;

          console.warn(
            "[NO DATE]",
            path.basename(file)
          );

          continue;
        }

        const buffer = await prepareImage(file);
        const hash = sha256(buffer);
        const storagePath = `${hash}.jpg`;

        if (
          existing.has(storagePath) ||
          detected.has(storagePath)
        ) {
          duplicates++;
          continue;
        }

        detected.add(storagePath);

        photos.push({
          file,
          buffer,
          hash,
          capturedAt,
        });
      } catch (error) {
        failed++;

        console.warn(
          "[PHOTO ERROR]",
          path.basename(file),
          error.message
        );
      }
    }

    photos.sort(
      (a, b) =>
        a.capturedAt.localeCompare(b.capturedAt) ||
        a.file.localeCompare(b.file)
    );

    for (
      let i = 0;
      i < photos.length;
      i += PHOTOS_PER_POST
    ) {
      const group = photos.slice(
        i,
        i + PHOTOS_PER_POST
      );

      publications.push({
        title: event.title,
        capturedAt: group[0].capturedAt,
        photos: group,
      });
    }
  }

  // Oldest publications first.

  publications.sort((a, b) =>
    a.capturedAt.localeCompare(b.capturedAt)
  );

  console.log("");
  console.log("========== SCAN RESULTS ==========");
  console.log("JPEG scanned:", scanned);
  console.log("Duplicates skipped:", duplicates);
  console.log("Missing capture dates:", missingDates);
  console.log("Image errors:", failed);
  console.log("New photos:", detected.size);
  console.log("New publications:", publications.length);
  console.log("==================================");
  console.log("");

  for (const publication of publications) {
    console.log(
      "[QUEUE]",
      publication.capturedAt,
      publication.title,
      `${publication.photos.length} image(s)`
    );
  }

  // No database write during dry run.

  if (!EXECUTE) {
    console.log("");
    console.log("Dry run complete.");
    console.log("No photos have been uploaded.");
    return;
  }

  // Require paused mode before importing.

  const { data: settings, error: settingsError } =
    await db
      .from("bsn_publisher_settings")
      .select("mode")
      .eq("id", 1)
      .single();

  if (settingsError || settings?.mode !== "paused") {
    throw new Error(
      "Set Social Publisher to PAUSED before importing."
    );
  }

  let imported = 0;

  for (const publication of publications) {
    console.log("");
    console.log(
      "[IMPORT]",
      publication.title,
      publication.capturedAt
    );

    const paths = [];

    for (const photo of publication.photos) {
      const storagePath = await uploadPhoto(photo);

      paths.push(storagePath);

      console.log(
        "[UPLOADED]",
        path.basename(photo.file)
      );
    }

    const result = await enqueuePublication(
      publication.title,
      publication.capturedAt,
      paths
    );

    imported++;

    console.log(
      "[PUBLICATION CREATED]",
      result.id
    );
  }

  console.log("");
  console.log("====================================");
  console.log(" IMPORT COMPLETE");
  console.log(" Publications imported:", imported);
  console.log("====================================");
}

main().catch((error) => {
  console.error("[BSN IMPORT ERROR]", error.message);
  process.exitCode = 1;
});