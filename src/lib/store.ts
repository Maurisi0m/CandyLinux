import fs from "fs/promises";
import path from "path";
import type { DesktopId, DownloadKind } from "@/data/content";

export interface DownloadLinksConfig {
  direct: string;
  sourceforge: string;
  magnet: string;
  torrent: string;
  checksum: string;
  signature: string;
  version: string;
  sizeLabel: string;
  sha256: string;
}

export interface DailyBucket {
  views: number;
  uniques: string[];
  downloads: number;
  clicks: number;
}

export interface AnalyticsEvent {
  id: string;
  ts: string;
  type: "pageview" | "download" | "desktop" | "click";
  label: string;
  detail?: string;
  device: "desktop" | "mobile";
  country: string;
  referrer: string;
}

export interface AnalyticsState {
  totalPageviews: number;
  uniqueVisitorIds: string[];
  totalDownloads: number;
  totalClicks: number;
  downloadsByKind: Record<DownloadKind, number>;
  desktopClicks: Record<DesktopId, number>;
  sectionClicks: Record<string, number>;
  devices: { desktop: number; mobile: number };
  referrers: Record<string, number>;
  countries: Record<string, number>;
  daily: Record<string, DailyBucket>;
  recentEvents: AnalyticsEvent[];
  links: DownloadLinksConfig;
}

const REDIS_KEY = "candylinux:analytics:v1";
const LOCAL_FILE = path.join(process.cwd(), "data", "analytics.json");

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  if (url && token) return { url: url.replace(/\/+$/, ""), token };
  return null;
}

export function getStorageMode(): "upstash" | "local" {
  return getRedisConfig() ? "upstash" : "local";
}

export function createEmptyState(existingLinks?: DownloadLinksConfig): AnalyticsState {
  return {
    totalPageviews: 0,
    uniqueVisitorIds: [],
    totalDownloads: 0,
    totalClicks: 0,
    downloadsByKind: {
      direct: 0,
      sourceforge: 0,
      magnet: 0,
      torrent: 0,
      checksum: 0,
      signature: 0,
    },
    desktopClicks: {
      kde: 0,
      hyprland: 0,
      gnome: 0,
      xfce: 0,
      cosmic: 0,
    },
    sectionClicks: {},
    devices: { desktop: 0, mobile: 0 },
    referrers: {},
    countries: {},
    daily: {},
    recentEvents: [],
    links: existingLinks ?? {
      direct: "",
      sourceforge: "",
      magnet: "",
      torrent: "",
      checksum: "",
      signature: "",
      version: "2026.12.27",
      sizeLabel: "1.43 GB",
      sha256:
        "03c254fe7bc33bcc8bdfaff8eb5eea2a7917cc95f7f69637a97b611604a06b4b",
    },
  };
}

// Memory fallback if running on read-only filesystem without Redis configured
let memoryFallback: AnalyticsState | null = null;

async function readState(): Promise<AnalyticsState> {
  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(`${redis.url}/get/${encodeURIComponent(REDIS_KEY)}`, {
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const json = (await res.json()) as { result?: string | null };
        if (json.result) {
          return mergeWithDefaults(JSON.parse(json.result));
        }
      }
    } catch {
      // fall through
    }
    return createEmptyState();
  }

  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf8");
    return mergeWithDefaults(JSON.parse(raw));
  } catch {
    if (memoryFallback) return memoryFallback;
    return createEmptyState();
  }
}

async function writeState(state: AnalyticsState): Promise<void> {
  const redis = getRedisConfig();
  if (redis) {
    await fetch(`${redis.url}/set/${encodeURIComponent(REDIS_KEY)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redis.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(state),
      cache: "no-store",
    });
    return;
  }

  memoryFallback = state;
  try {
    await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
    await fs.writeFile(LOCAL_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch {
    // On Vercel serverless without Redis, filesystem is read-only; keep memoryFallback
  }
}

function mergeWithDefaults(parsed: Partial<AnalyticsState>): AnalyticsState {
  const base = createEmptyState();
  return {
    ...base,
    ...parsed,
    downloadsByKind: { ...base.downloadsByKind, ...(parsed.downloadsByKind ?? {}) },
    desktopClicks: { ...base.desktopClicks, ...(parsed.desktopClicks ?? {}) },
    sectionClicks: { ...(parsed.sectionClicks ?? {}) },
    devices: { ...base.devices, ...(parsed.devices ?? {}) },
    referrers: { ...(parsed.referrers ?? {}) },
    countries: { ...(parsed.countries ?? {}) },
    daily: { ...(parsed.daily ?? {}) },
    uniqueVisitorIds: Array.isArray(parsed.uniqueVisitorIds)
      ? parsed.uniqueVisitorIds
      : [],
    recentEvents: Array.isArray(parsed.recentEvents) ? parsed.recentEvents : [],
    links: { ...base.links, ...(parsed.links ?? {}) },
  };
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function ensureDaily(state: AnalyticsState, day: string): DailyBucket {
  if (!state.daily[day]) {
    state.daily[day] = { views: 0, uniques: [], downloads: 0, clicks: 0 };
  }
  // Prune older than 45 days
  const keys = Object.keys(state.daily).sort();
  while (keys.length > 45) {
    const oldest = keys.shift();
    if (oldest) delete state.daily[oldest];
  }
  return state.daily[day];
}

function pushEvent(state: AnalyticsState, evt: Omit<AnalyticsEvent, "id" | "ts">) {
  state.recentEvents.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ts: new Date().toISOString(),
    ...evt,
  });
  if (state.recentEvents.length > 60) {
    state.recentEvents = state.recentEvents.slice(0, 60);
  }
}

export function normalizeReferrer(raw: string | null): string {
  if (!raw) return "Directo";
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\./, "");
    if (!host || host === "localhost" || host === "127.0.0.1") return "Directo";
    return host;
  } catch {
    return "Directo";
  }
}

export function detectDevice(ua: string | null): "desktop" | "mobile" {
  if (!ua) return "desktop";
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua)
    ? "mobile"
    : "desktop";
}

export async function recordPageview(params: {
  visitorId: string;
  device: "desktop" | "mobile";
  country: string;
  referrer: string;
}): Promise<void> {
  const state = await readState();
  const day = getTodayKey();
  const bucket = ensureDaily(state, day);

  state.totalPageviews += 1;
  bucket.views += 1;

  if (params.visitorId) {
    if (!state.uniqueVisitorIds.includes(params.visitorId)) {
      state.uniqueVisitorIds.push(params.visitorId);
      if (state.uniqueVisitorIds.length > 50000) {
        state.uniqueVisitorIds = state.uniqueVisitorIds.slice(-50000);
      }
    }
    if (!bucket.uniques.includes(params.visitorId)) {
      bucket.uniques.push(params.visitorId);
    }
  }

  state.devices[params.device] = (state.devices[params.device] || 0) + 1;
  state.referrers[params.referrer] = (state.referrers[params.referrer] || 0) + 1;
  state.countries[params.country] = (state.countries[params.country] || 0) + 1;

  pushEvent(state, {
    type: "pageview",
    label: "Visita a la web",
    device: params.device,
    country: params.country,
    referrer: params.referrer,
  });

  await writeState(state);
}

export async function recordDesktopClick(params: {
  desktop: DesktopId;
  device: "desktop" | "mobile";
  country: string;
  referrer: string;
}): Promise<void> {
  const state = await readState();
  const day = getTodayKey();
  const bucket = ensureDaily(state, day);

  state.totalClicks += 1;
  bucket.clicks += 1;
  state.desktopClicks[params.desktop] =
    (state.desktopClicks[params.desktop] || 0) + 1;

  pushEvent(state, {
    type: "desktop",
    label: `Escritorio: ${params.desktop.toUpperCase()}`,
    device: params.device,
    country: params.country,
    referrer: params.referrer,
  });

  await writeState(state);
}

export async function recordGenericClick(params: {
  target: string;
  device: "desktop" | "mobile";
  country: string;
  referrer: string;
}): Promise<void> {
  const state = await readState();
  const day = getTodayKey();
  const bucket = ensureDaily(state, day);

  state.totalClicks += 1;
  bucket.clicks += 1;
  state.sectionClicks[params.target] =
    (state.sectionClicks[params.target] || 0) + 1;

  pushEvent(state, {
    type: "click",
    label: params.target,
    device: params.device,
    country: params.country,
    referrer: params.referrer,
  });

  await writeState(state);
}

export async function recordDownload(params: {
  kind: DownloadKind;
  device: "desktop" | "mobile";
  country: string;
  referrer: string;
}): Promise<string> {
  const state = await readState();
  const day = getTodayKey();
  const bucket = ensureDaily(state, day);

  state.totalDownloads += 1;
  state.totalClicks += 1;
  bucket.downloads += 1;
  bucket.clicks += 1;
  state.downloadsByKind[params.kind] =
    (state.downloadsByKind[params.kind] || 0) + 1;

  pushEvent(state, {
    type: "download",
    label: `Descarga (${params.kind})`,
    detail: state.links[params.kind] ? "Enlace activo" : "Aún sin enlace",
    device: params.device,
    country: params.country,
    referrer: params.referrer,
  });

  await writeState(state);
  return state.links[params.kind] || "";
}

export async function getLinks(): Promise<DownloadLinksConfig> {
  const state = await readState();
  return state.links;
}

export async function updateLinks(
  partial: Partial<DownloadLinksConfig>
): Promise<DownloadLinksConfig> {
  const state = await readState();
  state.links = {
    ...state.links,
    direct: (partial.direct ?? state.links.direct).trim(),
    sourceforge: (partial.sourceforge ?? state.links.sourceforge).trim(),
    magnet: (partial.magnet ?? state.links.magnet).trim(),
    torrent: (partial.torrent ?? state.links.torrent).trim(),
    checksum: (partial.checksum ?? state.links.checksum).trim(),
    signature: (partial.signature ?? state.links.signature).trim(),
    version: (partial.version ?? state.links.version).trim() || "1.0",
    sizeLabel: (partial.sizeLabel ?? state.links.sizeLabel).trim() || "1.4 GB",
    sha256: (partial.sha256 ?? state.links.sha256).trim(),
  };
  await writeState(state);
  return state.links;
}

export async function resetAnalyticsOnly(): Promise<void> {
  const state = await readState();
  const fresh = createEmptyState(state.links);
  await writeState(fresh);
}

export async function getStatsSummary() {
  const state = await readState();

  // Build continuous 14-day series
  const series: Array<{
    date: string;
    label: string;
    views: number;
    uniques: number;
    downloads: number;
    clicks: number;
  }> = [];

  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const b = state.daily[key];
    series.push({
      date: key,
      label: `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`,
      views: b?.views ?? 0,
      uniques: b?.uniques.length ?? 0,
      downloads: b?.downloads ?? 0,
      clicks: b?.clicks ?? 0,
    });
  }

  return {
    storageMode: getStorageMode(),
    totalPageviews: state.totalPageviews,
    uniqueVisitors: state.uniqueVisitorIds.length,
    totalDownloads: state.totalDownloads,
    totalClicks: state.totalClicks,
    downloadsByKind: state.downloadsByKind,
    desktopClicks: state.desktopClicks,
    sectionClicks: state.sectionClicks,
    devices: state.devices,
    referrers: state.referrers,
    countries: state.countries,
    series,
    recentEvents: state.recentEvents,
    links: state.links,
  };
}
