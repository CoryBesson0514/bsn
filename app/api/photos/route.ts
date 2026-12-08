import { NextResponse } from "next/server";

import photoIndex from "../../../lib/generated/photos-index.json";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// =========================================
// BSN — PHOTOGRAPHIC ARCHIVES API
// =========================================

type Collections = Record<string, string[]>;

// =========================================
// API GET
// =========================================

export async function GET() {
  try {
    const collections: Collections = photoIndex;

    const totalCollections =
      Object.keys(collections).length;

    const totalPhotos = Object.values(
      collections
    ).reduce(
      (total, photos) => total + photos.length,
      0
    );

    console.log(
      "[BSN] Archives disponibles :",
      `${totalCollections} collections`,
      `${totalPhotos} photographies`
    );

    return NextResponse.json(collections, {
      status: 200,

      headers: {
        "Cache-Control": "no-store",
      },
    });

  } catch (error) {
    console.error(
      "[BSN] Gallery API Error:",
      error
    );

    return NextResponse.json(
      {
        error: "Impossible de charger les collections",
      },
      {
        status: 500,
      }
    );
  }
}