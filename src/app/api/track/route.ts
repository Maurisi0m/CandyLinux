import { NextRequest, NextResponse } from "next/server";
import type { DesktopId } from "@/data/content";
import {
  detectDevice,
  normalizeReferrer,
  recordDesktopClick,
  recordGenericClick,
  recordPageview,
} from "@/lib/store";

const VALID_DESKTOPS = new Set<DesktopId>([
  "kde",
  "hyprland",
  "gnome",
  "xfce",
  "cosmic",
]);

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      type?: "pageview" | "desktop" | "click";
      visitorId?: string;
      desktop?: string;
      target?: string;
      referrer?: string;
    };

    const ua = req.headers.get("user-agent");
    const device = detectDevice(ua);
    const country = req.headers.get("x-vercel-ip-country") || "LOCAL";
    const referrer = normalizeReferrer(
      body.referrer || req.headers.get("referer")
    );

    if (body.type === "pageview") {
      await recordPageview({
        visitorId: typeof body.visitorId === "string" ? body.visitorId.slice(0, 64) : "",
        device,
        country,
        referrer,
      });
    } else if (
      body.type === "desktop" &&
      typeof body.desktop === "string" &&
      VALID_DESKTOPS.has(body.desktop as DesktopId)
    ) {
      await recordDesktopClick({
        desktop: body.desktop as DesktopId,
        device,
        country,
        referrer,
      });
    } else if (body.type === "click" && typeof body.target === "string") {
      await recordGenericClick({
        target: body.target.slice(0, 80),
        device,
        country,
        referrer,
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
