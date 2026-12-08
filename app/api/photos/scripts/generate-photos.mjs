import { readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

// =========================================
// BSN — PHOTOGRAPHIC ARCHIVES GENERATOR
// =========================================

const ROOT = path.join(
  process.cwd(),
  "public",
  "events"
);

const OUTPUT = path.join(
  process.cwd(),
  "lib",
  "generated",
  "photos-index.json"
);

const SUPPORTED_FORMATS =
  /\.(jpg|jpeg|png|webp|avif|arw)$/i;

const IGNORED_FOLDERS = [
  "converted",
  "cache",
  "thumbnails",
  ".bsn-cache",
];

// =========================================
// PHOTO URL
// =========================================

function createPhotoUrl(folder, filename) {
  if (/\.arw$/i.test(filename)) {
    return (
      `/api/raw?folder=${encodeURIComponent(folder)}` +
      `&file=${encodeURIComponent(filename)}&v=7`
    );
  }

  const encodedFolder = folder
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .join("/");

  return [
    "/events",
    encodedFolder,
    encodeURIComponent(filename),
  ]
    .filter(Boolean)
    .join("/");
}

// =========================================
// FORMAT PRIORITY
// =========================================

function getPriority(filename) {
  const extension = path
    .extname(filename)
    .toLowerCase();

  switch (extension) {
    case ".png":
      return 1;

    case ".jpg":
    case ".jpeg":
      return 2;

    case ".webp":
    case ".avif":
      return 3;

    case ".arw":
      return 4;

    default:
      return 99;
  }
}

// =========================================
// COLLECTION SCANNER
// =========================================

async function scanDirectory(
  directory,
  relative,
  collections
) {
  const entries = await readdir(directory, {
    withFileTypes: true,
  });

  entries.sort((a, b) =>
    a.name.localeCompare(b.name, "fr", {
      numeric: true,
      sensitivity: "base",
    })
  );

  const files = entries.filter(
    (entry) =>
      entry.isFile() &&
      !entry.name.startsWith(".") &&
      SUPPORTED_FORMATS.test(entry.name)
  );

  // REMOVE DUPLICATES

  const uniquePhotos = new Map();

  for (const file of files) {
    const basename = path
      .parse(file.name)
      .name
      .toLowerCase();

    const existing = uniquePhotos.get(basename);

    if (
      !existing ||
      getPriority(file.name) < getPriority(existing)
    ) {
      uniquePhotos.set(basename, file.name);
    }
  }

  // SORT PHOTOGRAPHS

  const sortedPhotos = Array
    .from(uniquePhotos.values())
    .sort((a, b) => {
      const aCover = /^cover\./i.test(a);
      const bCover = /^cover\./i.test(b);

      if (aCover && !bCover) return -1;
      if (!aCover && bCover) return 1;

      return a.localeCompare(b, "fr", {
        numeric: true,
        sensitivity: "base",
      });
    });

  // CREATE COLLECTION

  if (sortedPhotos.length > 0) {
    collections[relative] = sortedPhotos.map(
      (filename) =>
        createPhotoUrl(relative, filename)
    );

    console.log(
      "[BSN] Collection:",
      relative || "Automotive",
      `— ${sortedPhotos.length} photographs`
    );
  }

  // SCAN SUBDIRECTORIES

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith(".")) continue;

    if (
      IGNORED_FOLDERS.includes(
        entry.name.toLowerCase()
      )
    ) {
      continue;
    }

    const nextDirectory = path.join(
      directory,
      entry.name
    );

    const nextRelative = relative
      ? `${relative}/${entry.name}`
      : entry.name;

    await scanDirectory(
      nextDirectory,
      nextRelative,
      collections
    );
  }
}

// =========================================
// GENERATE PHOTO INDEX
// =========================================

async function main() {
  const start = Date.now();

  const collections = Object.create(null);

  console.log("");
  console.log("====================================");
  console.log("BSN — GENERATING PHOTO ARCHIVES");
  console.log("====================================");
  console.log("");

  await scanDirectory(
    ROOT,
    "",
    collections
  );

  await mkdir(path.dirname(OUTPUT), {
    recursive: true,
  });

  await writeFile(
    OUTPUT,
    JSON.stringify(collections, null, 2),
    "utf8"
  );

  const totalCollections =
    Object.keys(collections).length;

  const totalPhotos = Object.values(
    collections
  ).reduce(
    (total, photos) => total + photos.length,
    0
  );

  const size = Buffer.byteLength(
    JSON.stringify(collections),
    "utf8"
  );

  console.log("");
  console.log("====================================");
  console.log("[BSN] Index generated successfully.");
  console.log(`[BSN] Collections: ${totalCollections}`);
  console.log(`[BSN] Photographs: ${totalPhotos}`);
  console.log(`[BSN] Index size: ${(size / 1024).toFixed(2)} KB`);
  console.log(`[BSN] Duration: ${Date.now() - start} ms`);
  console.log(`[BSN] Output: ${OUTPUT}`);
  console.log("====================================");
}

main().catch((error) => {
  console.error("[BSN] Photo index generation failed:", error);
  process.exitCode = 1;
});