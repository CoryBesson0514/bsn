import { execFile } from "node:child_process";
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { exiftoolPath } from "exiftool-vendored";
import sharp from "sharp";

// =========================================
// BSN — RAW PHOTOGRAPHY PROCESSOR
// =========================================

const ROOT = path.join(
  process.cwd(),
  "public",
  "events"
);

const TAGS = [
  "PreviewImage",
  "JpgFromRaw",
  "OtherImage",
  "ThumbnailImage",
];

const IGNORED_FOLDERS = [
  "converted",
  "cache",
  "thumbnails",
  ".bsn-cache",
];

const run = promisify(execFile);

let converted = 0;
let skipped = 0;
let failed = 0;

// =========================================
// EXIF ORIENTATION
// =========================================

function orient(image, orientation) {
  switch (orientation) {
    case 2:
      return image.flop();

    case 3:
      return image.rotate(180);

    case 4:
      return image.flip();

    case 5:
      return image.flip().rotate(90);

    case 6:
      return image.rotate(90);

    case 7:
      return image.flop().rotate(90);

    case 8:
      return image.rotate(270);

    default:
      return image;
  }
}

// =========================================
// EXTRACT SONY RAW PREVIEW
// =========================================

async function buildPreview(source, executable) {
  const options = {
    encoding: "buffer",
    maxBuffer: 32 * 1024 * 1024,
    timeout: 30000,
    windowsHide: true,
  };

  const { stdout } = await run(
    executable,
    [
      "-j",
      "-n",
      "-G1",
      "-IFD0:Orientation",
      "-ExifIFD:ColorSpace",
      ...TAGS.map((tag) => "-" + tag),
      source,
    ],
    options
  );

  const [tags] = JSON.parse(
    stdout.toString("utf8")
  );

  const available = new Set(
    Object.keys(tags).map(
      (key) => key.split(":").pop()
    )
  );

  const rawOrientation = Number(
    tags["IFD0:Orientation"]
  );

  const rawColor = Number(
    tags["ExifIFD:ColorSpace"]
  );

  let best;

  for (const tag of TAGS) {
    if (!available.has(tag)) continue;

    const { stdout: bytes } = await run(
      executable,
      ["-b", "-" + tag, source],
      options
    );

    if (bytes.length === 0) continue;

    const metadata = await sharp(bytes)
      .metadata()
      .catch(() => undefined);

    if (
      metadata?.format !== "jpeg" ||
      !metadata.width ||
      !metadata.height
    ) {
      continue;
    }

    const pixels =
      metadata.width * metadata.height;

    if (!best || pixels > best.pixels) {
      best = {
        bytes,
        metadata,
        pixels,
      };
    }
  }

  if (!best) {
    throw new Error(
      "No valid JPEG preview found."
    );
  }

  if (
    !best.metadata.hasProfile &&
    rawColor !== 1
  ) {
    throw new Error(
      "Unsupported color space without ICC profile."
    );
  }

  // =========================================
  // IMAGE CORRECTION
  // =========================================

  const image = sharp(best.bytes);

  if (best.metadata.orientation !== undefined) {
    image.autoOrient();
  } else if (
    Number.isInteger(rawOrientation) &&
    rawOrientation >= 1 &&
    rawOrientation <= 8
  ) {
    orient(image, rawOrientation);
  }

  return image
    .withIccProfile("srgb")
    .jpeg({
      quality: 92,
      chromaSubsampling: "4:4:4",
    })
    .toBuffer();
}

// =========================================
// RECURSIVE PHOTOGRAPHY SCANNER
// =========================================

async function scanDirectory(
  directory,
  executable
) {
  const entries = await readdir(directory, {
    withFileTypes: true,
  });

  // Preserve existing edited photographs.

  const existingImages = new Set(
    entries
      .filter(
        (entry) =>
          entry.isFile() &&
          /\.(jpg|jpeg|png|webp|avif)$/i.test(
            entry.name
          )
      )
      .map((entry) =>
        path.parse(entry.name).name.toLowerCase()
      )
  );

  for (const entry of entries) {
    const source = path.join(
      directory,
      entry.name
    );

    if (entry.name.startsWith(".")) {
      continue;
    }

    if (entry.isDirectory()) {
      if (
        IGNORED_FOLDERS.includes(
          entry.name.toLowerCase()
        )
      ) {
        continue;
      }

      await scanDirectory(
        source,
        executable
      );

      continue;
    }

    if (
      !entry.isFile() ||
      !/\.arw$/i.test(entry.name)
    ) {
      continue;
    }

    const basename = path.parse(
      entry.name
    ).name;

    const output = path.join(
      directory,
      basename + ".jpg"
    );

    if (
      existingImages.has(
        basename.toLowerCase()
      )
    ) {
      skipped++;

      console.log(
        "[SKIP]",
        entry.name,
        "— existing image"
      );

      continue;
    }

    try {
      console.log(
        "[PROCESSING]",
        entry.name
      );

      const jpeg = await buildPreview(
        source,
        executable
      );

      await writeFile(output, jpeg, {
        flag: "wx",
      });

      existingImages.add(
        basename.toLowerCase()
      );

      converted++;

      console.log(
        "[SUCCESS]",
        basename + ".jpg",
        `— ${(jpeg.length / 1024 / 1024).toFixed(2)} MB`
      );

    } catch (error) {
      failed++;

      console.error(
        "[ERROR]",
        entry.name,
        error.message
      );
    }
  }
}

// =========================================
// MAIN
// =========================================

async function main() {
  const start = Date.now();

  console.log("");
  console.log("====================================");
  console.log("BSN — RAW PHOTOGRAPHY PROCESSOR");
  console.log("====================================");
  console.log("");

  const executable = await exiftoolPath();

  await scanDirectory(
    ROOT,
    executable
  );

  console.log("");
  console.log("====================================");
  console.log("BSN — PROCESSING COMPLETE");
  console.log("====================================");
  console.log(`Converted: ${converted}`);
  console.log(`Skipped: ${skipped}`);
  console.log(`Failed: ${failed}`);

  console.log(
    `Duration: ${((Date.now() - start) / 1000).toFixed(2)}s`
  );

  console.log("====================================");

  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("[BSN] RAW processing failed:", error);
  process.exitCode = 1;
});