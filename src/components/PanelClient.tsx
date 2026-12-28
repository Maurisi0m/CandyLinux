"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Check,
  Database,
  Download,
  Eye,
  Globe,
  HardDrive,
  Link2,
  Lock,
  LogOut,
  Monitor,
  MousePointerClick,
  RefreshCw,
  Save,
  Smartphone,
  Trash2,
  Users,
} from "lucide-react";
import {
  DESKTOPS,
  DOWNLOAD_OPTIONS,
  type DesktopId,
  type DownloadKind,
} from "@/data/content";
import type { AnalyticsEvent, DownloadLinksConfig } from "@/lib/store";

interface StatsPayload {
  storageMode: "upstash" | "local";
  totalPageviews: number;
  uniqueVisitors: number;
  totalDownloads: number;
  totalClicks: number;
  downloadsByKind: Record<DownloadKind, number>;
  desktopClicks: Record<DesktopId, number>;
  sectionClicks: Record<string, number>;
  devices: { desktop: number; mobile: number };
  referrers: Record<string, number>;
  countries: Record<string, number>;
  series: Array<{
    date: string;
    label: string;
    views: number;
    uniques: number;
    downloads: number;
    clicks: number;
  }>;
  recentEvents: AnalyticsEvent[];
  links: DownloadLinksConfig;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function PanelClient({
  initialAuth,
}: {
  initialAuth: boolean;
}) {
  const [authed, setAuthed] = useState(initialAuth);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [loggingIn, setLoggingIn] = useState(false);

  const [stats, setStats] = useState<StatsPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [linksForm, setLinksForm] = useState<DownloadLinksConfig>({
    direct: "",
    sourceforge: "",
    magnet: "",
    torrent: "",
    checksum: "",
    signature: "",
    version: "1.0",
    sizeLabel: "1.4 GB",
    sha256: "",
  });
  const [savingLinks, setSavingLinks] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/stats", { cache: "no-store" });
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as StatsPayload;
        setStats(data);
        setLinksForm(data.links);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) {
      fetchStats();
    }
  }, [authed, fetchStats]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setAuthed(true);
        setPassword("");
      } else {
        const d = (await res.json()) as { error?: string };
        setAuthError(d.error || "Palabra de acceso incorrecta.");
        setShakeKey((k) => k + 1);
      }
    } catch {
      setAuthError("Error de conexión.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setAuthed(false);
    setStats(null);
  };

  const handleSaveLinks = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLinks(true);
    try {
      const res = await fetch("/api/links", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(linksForm),
      });
      if (res.ok) {
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 2500);
        fetchStats();
      }
    } finally {
      setSavingLinks(false);
    }
  };

  const handleResetStats = async () => {
    const confirmed = window.confirm(
      "¿Reiniciar todas las estadísticas (visitas, descargas y clics)? Los enlaces de la ISO se mantendrán intactos."
    );
    if (!confirmed) return;
    const res = await fetch("/api/stats", { method: "DELETE" });
    if (res.ok) {
      const data = (await res.json()) as { summary: StatsPayload };
      setStats(data.summary);
    }
  };

  if (!authed) {
    return (
      <div className="panel-gate">
        <motion.div
          key={shakeKey}
          className="panel-gate-card"
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={
            shakeKey > 0
              ? { opacity: 1, y: 0, scale: 1, x: [0, -10, 10, -7, 7, 0] }
              : { opacity: 1, y: 0, scale: 1 }
          }
          transition={{ duration: shakeKey > 0 ? 0.42 : 0.45, ease: EASE }}
        >
          <img
            src="/assets/logo-nav.svg"
            alt="Candy Linux"
            width={56}
            height={56}
            style={{ marginBottom: 10 }}
          />
          <h1 style={{ fontSize: 26, margin: "0 0 6px", color: "var(--t)" }}>
            Panel Candy Linux
          </h1>
          <p style={{ fontSize: 14, margin: "0 0 22px" }}>
            Acceso privado de estadísticas y enlaces de la ISO.
          </p>

          <form onSubmit={handleLogin} style={{ display: "grid", gap: 12 }}>
            <div style={{ position: "relative" }}>
              <input
                type="password"
                className="panel-input"
                placeholder="Palabra de acceso"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                required
              />
            </div>

            {authError && (
              <div style={{ color: "#fb7185", fontSize: 13 }}>{authError}</div>
            )}

            <button
              type="submit"
              className="panel-btn primary"
              style={{ justifyContent: "center", padding: "12px 16px" }}
              disabled={loggingIn}
            >
              <Lock size={16} />
              <span>{loggingIn ? "Verificando..." : "Entrar al panel"}</span>
            </button>
          </form>

          <div style={{ marginTop: 18 }}>
            <Link
              href="/"
              style={{
                fontSize: 13,
                color: "var(--m)",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <ArrowLeft size={14} /> Volver a Candy Linux
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const today = stats?.series[stats.series.length - 1];
  const conversion =
    stats && stats.totalPageviews > 0
      ? ((stats.totalDownloads / stats.totalPageviews) * 100).toFixed(1)
      : "0.0";

  const maxDayVal = Math.max(
    1,
    ...(stats?.series.map((s) => Math.max(s.views, s.downloads)) ?? [1])
  );
  const maxDlKind = Math.max(
    1,
    ...DOWNLOAD_OPTIONS.map((o) => stats?.downloadsByKind[o.key] ?? 0)
  );
  const maxDesktopVal = Math.max(
    1,
    ...DESKTOPS.map((d) => stats?.desktopClicks[d.id] ?? 0)
  );

  const totalDevices =
    (stats?.devices.desktop ?? 0) + (stats?.devices.mobile ?? 0);
  const desktopPct =
    totalDevices > 0
      ? Math.round(((stats?.devices.desktop ?? 0) / totalDevices) * 100)
      : 0;
  const mobilePct = totalDevices > 0 ? 100 - desktopPct : 0;

  const topReferrers = Object.entries(stats?.referrers ?? {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const topCountries = Object.entries(stats?.countries ?? {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <div className="panel-page">
      {/* Top bar */}
      <div className="panel-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img
            src="/assets/logo-nav.svg"
            alt="Candy Linux"
            width={40}
            height={40}
          />
          <div>
            <h1 style={{ fontSize: 22, margin: 0, lineHeight: 1.2 }}>
              Panel de Estadísticas
            </h1>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginTop: 4,
              }}
            >
              <span
                className={`panel-badge ${
                  stats?.storageMode === "upstash" ? "ok" : ""
                }`}
              >
                <Database size={12} />
                {stats?.storageMode === "upstash"
                  ? "Upstash Redis (Producción)"
                  : "Almacenamiento Local JSON"}
              </span>
            </div>
          </div>
        </div>

        <div className="panel-actions">
          <Link href="/" className="panel-btn">
            <ArrowLeft size={15} /> Ver web
          </Link>
          <button
            type="button"
            className="panel-btn"
            onClick={fetchStats}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? "spin" : ""} />
            Actualizar
          </button>
          <button
            type="button"
            className="panel-btn danger"
            onClick={handleResetStats}
          >
            <Trash2 size={15} /> Reiniciar stats
          </button>
          <button type="button" className="panel-btn" onClick={handleLogout}>
            <LogOut size={15} /> Salir
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="kpi-grid">
        <motion.div
          className="kpi-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          <div className="kpi-label">
            <span>Visitas totales</span>
            <Eye size={16} color="#ff4f9a" />
          </div>
          <div className="kpi-value">{stats?.totalPageviews ?? 0}</div>
          <div className="kpi-sub">Hoy: {today?.views ?? 0} visitas</div>
        </motion.div>

        <motion.div
          className="kpi-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05, ease: EASE }}
        >
          <div className="kpi-label">
            <span>Visitantes únicos</span>
            <Users size={16} color="#ff4f9a" />
          </div>
          <div className="kpi-value">{stats?.uniqueVisitors ?? 0}</div>
          <div className="kpi-sub">Hoy: {today?.uniques ?? 0} únicos</div>
        </motion.div>

        <motion.div
          className="kpi-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1, ease: EASE }}
        >
          <div className="kpi-label">
            <span>Descargas totales</span>
            <Download size={16} color="#ff4f9a" />
          </div>
          <div className="kpi-value">{stats?.totalDownloads ?? 0}</div>
          <div className="kpi-sub">
            Hoy: {today?.downloads ?? 0} • Conversión: {conversion}%
          </div>
        </motion.div>

        <motion.div
          className="kpi-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15, ease: EASE }}
        >
          <div className="kpi-label">
            <span>Clics / Interacciones</span>
            <MousePointerClick size={16} color="#ff4f9a" />
          </div>
          <div className="kpi-value">{stats?.totalClicks ?? 0}</div>
          <div className="kpi-sub">Hoy: {today?.clicks ?? 0} clics</div>
        </motion.div>
      </div>

      {/* 14-day chart */}
      <div className="panel-card" style={{ marginBottom: 18 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          <h3 style={{ margin: 0 }}>
            <BarChart3 size={18} /> Últimos 14 días (Visitas vs Descargas)
          </h3>
          <div style={{ display: "flex", gap: 14, fontSize: 13, color: "var(--m)" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  background: "rgba(255, 79, 154, 0.45)",
                }}
              />
              Visitas
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  background: "#ff4f9a",
                }}
              />
              Descargas
            </span>
          </div>
        </div>

        <div className="chart-bars">
          {(stats?.series ?? []).map((day) => {
            const vPct = Math.round((day.views / maxDayVal) * 100);
            const dPct = Math.round((day.downloads / maxDayVal) * 100);
            return (
              <div
                key={day.date}
                className="chart-col"
                title={`${day.date}: ${day.views} visitas, ${day.downloads} descargas, ${day.clicks} clics`}
              >
                <div className="chart-pair">
                  <motion.div
                    className="chart-bar-views"
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(vPct, day.views > 0 ? 6 : 2)}%` }}
                    transition={{ duration: 0.5, ease: EASE }}
                  />
                  <motion.div
                    className="chart-bar-dl"
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(dPct, day.downloads > 0 ? 6 : 2)}%` }}
                    transition={{ duration: 0.5, delay: 0.05, ease: EASE }}
                  />
                </div>
                <span className="chart-day">{day.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Downloads by kind + Desktop interest */}
      <div className="panel-grid-2">
        <div className="panel-card">
          <h3>
            <Download size={18} /> Descargas por opción
          </h3>
          <div className="meter-list">
            {DOWNLOAD_OPTIONS.map((opt) => {
              const count = stats?.downloadsByKind[opt.key] ?? 0;
              const pct = Math.round((count / maxDlKind) * 100);
              return (
                <div key={opt.key}>
                  <div className="meter-row-head">
                    <span>{opt.label}</span>
                    <strong>{count}</strong>
                  </div>
                  <div className="meter-track">
                    <motion.div
                      className="meter-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${count > 0 ? Math.max(pct, 4) : 0}%` }}
                      transition={{ duration: 0.5, ease: EASE }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel-card">
          <h3>
            <Monitor size={18} /> Escritorios más explorados
          </h3>
          <div className="meter-list">
            {DESKTOPS.map((de) => {
              const count = stats?.desktopClicks[de.id] ?? 0;
              const pct = Math.round((count / maxDesktopVal) * 100);
              return (
                <div key={de.id}>
                  <div className="meter-row-head">
                    <span>{de.label}</span>
                    <strong>{count}</strong>
                  </div>
                  <div className="meter-track">
                    <motion.div
                      className="meter-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${count > 0 ? Math.max(pct, 4) : 0}%` }}
                      transition={{ duration: 0.5, ease: EASE }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Devices + Referrers + Countries */}
      <div className="panel-grid-2">
        <div className="panel-card">
          <h3>
            <Smartphone size={18} /> Dispositivos y Países
          </h3>
          <div style={{ display: "grid", gap: 12, marginBottom: 18 }}>
            <div>
              <div className="meter-row-head">
                <span>Escritorio (PC)</span>
                <strong>
                  {stats?.devices.desktop ?? 0} ({desktopPct}%)
                </strong>
              </div>
              <div className="meter-track">
                <div className="meter-fill" style={{ width: `${desktopPct}%` }} />
              </div>
            </div>
            <div>
              <div className="meter-row-head">
                <span>Móvil</span>
                <strong>
                  {stats?.devices.mobile ?? 0} ({mobilePct}%)
                </strong>
              </div>
              <div className="meter-track">
                <div className="meter-fill" style={{ width: `${mobilePct}%` }} />
              </div>
            </div>
          </div>

          <div style={{ fontSize: 13, color: "var(--m)", marginBottom: 8 }}>
            Países (en Vercel se detecta automáticamente):
          </div>
          {topCountries.length === 0 ? (
            <p style={{ fontSize: 14, margin: 0 }}>Sin datos todavía.</p>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {topCountries.map(([country, count]) => (
                <span key={country} className="panel-badge">
                  <Globe size={12} /> {country}: {count}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="panel-card">
          <h3>
            <Globe size={18} /> De dónde llega la gente (Referrers)
          </h3>
          {topReferrers.length === 0 ? (
            <p style={{ fontSize: 14, margin: 0 }}>
              Aún no hay visitas registradas.
            </p>
          ) : (
            <div className="meter-list">
              {topReferrers.map(([ref, count]) => {
                const maxRef = topReferrers[0][1] || 1;
                return (
                  <div key={ref}>
                    <div className="meter-row-head">
                      <span>{ref}</span>
                      <strong>{count}</strong>
                    </div>
                    <div className="meter-track">
                      <div
                        className="meter-fill"
                        style={{ width: `${Math.round((count / maxRef) * 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ISO Links Manager */}
      <div className="panel-card" style={{ marginBottom: 18 }}>
        <h3>
          <Link2 size={18} /> Enlaces de la ISO ({linksForm.sizeLabel})
        </h3>
        <p style={{ fontSize: 14, marginTop: 0 }}>
          Pega aquí las URLs externas de tu ISO de 1.4 GB (por ejemplo desde{" "}
          <strong>GitHub Releases</strong>, <strong>Cloudflare R2</strong> o{" "}
          <strong>SourceForge</strong>). Cada clic en la web pasará por{" "}
          <code>/api/dl/...</code> para contarlo y redirigir sin gastar ancho de
          banda en Vercel.
        </p>

        <form onSubmit={handleSaveLinks}>
          <div className="links-form-grid">
            <div>
              <label className="field-label">Direct (GitHub Releases / R2)</label>
              <input
                className="panel-input"
                placeholder="https://github.com/.../releases/download/v1.0/candylinux.iso"
                value={linksForm.direct}
                onChange={(e) =>
                  setLinksForm({ ...linksForm, direct: e.target.value })
                }
              />
            </div>
            <div>
              <label className="field-label">SourceForge</label>
              <input
                className="panel-input"
                placeholder="https://sourceforge.net/projects/..."
                value={linksForm.sourceforge}
                onChange={(e) =>
                  setLinksForm({ ...linksForm, sourceforge: e.target.value })
                }
              />
            </div>
            <div>
              <label className="field-label">Magnet</label>
              <input
                className="panel-input"
                placeholder="magnet:?xt=urn:btih:..."
                value={linksForm.magnet}
                onChange={(e) =>
                  setLinksForm({ ...linksForm, magnet: e.target.value })
                }
              />
            </div>
            <div>
              <label className="field-label">Torrent (.torrent URL)</label>
              <input
                className="panel-input"
                placeholder="https://.../candylinux.iso.torrent"
                value={linksForm.torrent}
                onChange={(e) =>
                  setLinksForm({ ...linksForm, torrent: e.target.value })
                }
              />
            </div>
            <div>
              <label className="field-label">Checksum (.sha256 URL)</label>
              <input
                className="panel-input"
                placeholder="https://.../candylinux.iso.sha256"
                value={linksForm.checksum}
                onChange={(e) =>
                  setLinksForm({ ...linksForm, checksum: e.target.value })
                }
              />
            </div>
            <div>
              <label className="field-label">Signature (.sig URL)</label>
              <input
                className="panel-input"
                placeholder="https://.../candylinux.iso.sig"
                value={linksForm.signature}
                onChange={(e) =>
                  setLinksForm({ ...linksForm, signature: e.target.value })
                }
              />
            </div>
            <div>
              <label className="field-label">Versión mostrada</label>
              <input
                className="panel-input"
                placeholder="1.0"
                value={linksForm.version}
                onChange={(e) =>
                  setLinksForm({ ...linksForm, version: e.target.value })
                }
              />
            </div>
            <div>
              <label className="field-label">Tamaño mostrado</label>
              <input
                className="panel-input"
                placeholder="1.4 GB"
                value={linksForm.sizeLabel}
                onChange={(e) =>
                  setLinksForm({ ...linksForm, sizeLabel: e.target.value })
                }
              />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label className="field-label">
                SHA-256 de la ISO (opcional — se muestra con botón copiar en Descargar)
              </label>
              <input
                className="panel-input"
                placeholder="Pega el hash generado con: Get-FileHash .\candylinux.iso -Algorithm SHA256"
                value={linksForm.sha256}
                onChange={(e) =>
                  setLinksForm({ ...linksForm, sha256: e.target.value })
                }
              />
            </div>
          </div>

          <div
            style={{
              marginTop: 16,
              display: "flex",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <button
              type="submit"
              className="panel-btn primary"
              disabled={savingLinks}
            >
              {savedToast ? <Check size={15} /> : <Save size={15} />}
              {savingLinks
                ? "Guardando..."
                : savedToast
                ? "¡Enlaces guardados!"
                : "Guardar enlaces"}
            </button>
            {stats?.storageMode === "local" && (
              <span style={{ fontSize: 13, color: "var(--m)" }}>
                <HardDrive
                  size={13}
                  style={{ verticalAlign: "middle", marginRight: 4 }}
                />
                En Vercel recuerda conectar <strong>Upstash Redis</strong>{" "}
                (gratis en Marketplace) para persistir stats y enlaces.
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Recent Activity */}
      <div className="panel-card">
        <h3>
          <Activity size={18} /> Actividad reciente
        </h3>
        {!stats || stats.recentEvents.length === 0 ? (
          <p style={{ fontSize: 14, margin: 0 }}>
            Todavía no hay eventos registrados. Abre la página principal y haz
            clic en los escritorios o botones de descarga para verlo aquí en
            vivo.
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="events-table">
              <thead>
                <tr>
                  <th>Hora</th>
                  <th>Tipo</th>
                  <th>Detalle</th>
                  <th>Disp.</th>
                  <th>País</th>
                  <th>Origen</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentEvents.slice(0, 25).map((ev) => (
                  <tr key={ev.id}>
                    <td style={{ whiteSpace: "nowrap", color: "var(--m)" }}>
                      {new Date(ev.ts).toLocaleString("es-ES", {
                        day: "2-digit",
                        month: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td>
                      <span
                        className={`panel-badge ${
                          ev.type === "download" ? "ok" : ""
                        }`}
                      >
                        {ev.type}
                      </span>
                    </td>
                    <td>
                      {ev.label}
                      {ev.detail ? ` — ${ev.detail}` : ""}
                    </td>
                    <td style={{ color: "var(--m)" }}>{ev.device}</td>
                    <td style={{ color: "var(--m)" }}>{ev.country}</td>
                    <td style={{ color: "var(--m)" }}>{ev.referrer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
