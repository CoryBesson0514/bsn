import { NextRequest, NextResponse } from "next/server";
import photoIndex from "../../../lib/generated/photos-index.json";

export const runtime = "nodejs";

// =========================================
// BSN — RAW COMPATIBILITY ROUTE
// =========================================

const collections: Record<string, string[]> =
  photoIndex;

export async function GET(request: NextRequest) {
  const folder =
    request.nextUrl.searchParams.get("folder");

  const file =
    request.nextUrl.searchParams.get("file");

  if (
    folder === null ||
    !file ||
    !/\.arw$/i.test(file) ||
    /[/\\]/.test(file)
  ) {
    return new NextResponse(
      "Fichier invalide",
      { status: 400 }
    );
  }

  const basename = file
    .replace(/\.arw$/i, "")
    .toLowerCase();

  const photos = Object.hasOwn(collections, folder)
    ? collections[folder]
    : [];

  const photo = photos.find((url) => {
    if (!url.startsWith("/events/")) {
      return false;
    }

    const filename = decodeURIComponent(
      url.split("/").pop() ?? ""
    );

    return filename
      .replace(/\.[^.]+$/, "")
      .toLowerCase() === basename;
  });

  if (!photo) {
    return new NextResponse(
      "Photographie introuvable",
      { status: 404 }
    );
  }

  return NextResponse.redirect(
    new URL(photo, request.url),
    307
  );
}