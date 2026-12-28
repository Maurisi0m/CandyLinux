import { NextRequest, NextResponse } from "next/server";
import type { DownloadKind } from "@/data/content";
import {
  detectDevice,
  normalizeReferrer,
  recordDownload,
} from "@/lib/store";

const VALID_KINDS = new Set<DownloadKind>([
  "direct",
  "sourceforge",
  "magnet",
  "torrent",
  "checksum",
  "signature",
]);

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ kind: string }> }
) {
  const { kind } = await context.params;
  if (!VALID_KINDS.has(kind as DownloadKind)) {
    return NextResponse.json({ error: "Opción inválida" }, { status: 400 });
  }

  const ua = req.headers.get("user-agent");
  const device = detectDevice(ua);
  const country = req.headers.get("x-vercel-ip-country") || "LOCAL";
  const referrer = normalizeReferrer(req.headers.get("referer"));

  const url = await recordDownload({
    kind: kind as DownloadKind,
    device,
    country,
    referrer,
  });

  const wantsJson =
    req.nextUrl.searchParams.get("mode") === "json" ||
    req.headers.get("accept")?.includes("application/json");

  if (!url) {
    if (wantsJson) {
      return NextResponse.json({ available: false, url: "" });
    }
    return NextResponse.redirect(new URL("/#descargar", req.url));
  }

  if (wantsJson || url.startsWith("magnet:")) {
    return NextResponse.json({ available: true, url });
  }

  return NextResponse.redirect(url, { status: 302 });
}
