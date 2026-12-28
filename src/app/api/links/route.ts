import { NextRequest, NextResponse } from "next/server";
import { isPanelAuthenticated } from "@/lib/auth";
import { getLinks, updateLinks, type DownloadLinksConfig } from "@/lib/store";

export async function GET() {
  const links = await getLinks();
  const isAdmin = await isPanelAuthenticated();

  if (isAdmin) {
    return NextResponse.json({ links });
  }

  return NextResponse.json({
    available: {
      direct: Boolean(links.direct),
      sourceforge: Boolean(links.sourceforge),
      magnet: Boolean(links.magnet),
      torrent: Boolean(links.torrent),
      checksum: Boolean(links.checksum),
      signature: Boolean(links.signature),
    },
    version: links.version,
    sizeLabel: links.sizeLabel,
    sha256: links.sha256,
  });
}

export async function PUT(req: NextRequest) {
  if (!(await isPanelAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<DownloadLinksConfig>;
    const updated = await updateLinks(body);
    return NextResponse.json({ ok: true, links: updated });
  } catch {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }
}
