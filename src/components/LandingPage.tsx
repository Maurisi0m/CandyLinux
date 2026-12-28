"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import { Check, Copy } from "lucide-react";
import {
  DESKTOPS,
  DOWNLOAD_OPTIONS,
  FEATURES,
  HOW_TO_DOWNLOAD,
  PERFORMANCE_ITEMS,
  type DesktopId,
  type DownloadKind,
} from "@/data/content";
import {
  InteractiveCard,
  MediaSlot,
  ParallaxFrame,
  Reveal,
  ScrollProgressBar,
} from "./MotionPrimitives";
import WikiSection from "./WikiSection";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface PublicLinksInfo {
  available: Record<DownloadKind, boolean>;
  version: string;
  sizeLabel: string;
  sha256: string;
}

function getOrCreateVisitorId(): string {
  try {
    const key = "candy_vid_v1";
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const generated =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(key, generated);
    return generated;
  } catch {
    return "";
  }
}

function sendTrack(payload: Record<string, string>) {
  try {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ignore tracking failures
  }
}

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [activeDesktop, setActiveDesktop] = useState<DesktopId>("kde");
  const [dlOpen, setDlOpen] = useState(false);
  const [dlStatus, setDlStatus] = useState("");
  const [copiedSha, setCopiedSha] = useState(false);
  const [linksInfo, setLinksInfo] = useState<PublicLinksInfo>({
    available: {
      direct: false,
      sourceforge: false,
      magnet: false,
      torrent: false,
      checksum: false,
      signature: false,
    },
    version: "2026.12.27",
    sizeLabel: "1.43 GB",
    sha256:
      "03c254fe7bc33bcc8bdfaff8eb5eea2a7917cc95f7f69637a97b611604a06b4b",
  });

  const heroRef = useRef<HTMLElement>(null);
  const dlWrapRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  // Multi-layer 60fps hero scroll parallax
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const glowY = useTransform(heroScroll, [0, 1], [0, 120]);
  const glowOpacity = useTransform(heroScroll, [0, 1], [1, 0.25]);
  const orb1Y = useTransform(heroScroll, [0, 1], [0, -70]);
  const orb2Y = useTransform(heroScroll, [0, 1], [0, 90]);
  const logoY = useTransform(heroScroll, [0, 1], [0, 48]);
  const logoScale = useTransform(heroScroll, [0, 1], [1, 0.92]);
  const titleY = useTransform(heroScroll, [0, 1], [0, 32]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dlWrapRef.current && !dlWrapRef.current.contains(e.target as Node)) {
        setDlOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // Track pageview once per mount & fetch current download links availability
  useEffect(() => {
    const visitorId = getOrCreateVisitorId();
    sendTrack({
      type: "pageview",
      visitorId,
      referrer: document.referrer || "",
    });

    fetch("/api/links")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.available) {
          setLinksInfo({
            available: data.available,
            version: data.version || "1.0",
            sizeLabel: data.sizeLabel || "1.4 GB",
            sha256: data.sha256 || "",
          });
        } else if (data.links) {
          setLinksInfo({
            available: {
              direct: Boolean(data.links.direct),
              sourceforge: Boolean(data.links.sourceforge),
              magnet: Boolean(data.links.magnet),
              torrent: Boolean(data.links.torrent),
              checksum: Boolean(data.links.checksum),
              signature: Boolean(data.links.signature),
            },
            version: data.links.version || "1.0",
            sizeLabel: data.links.sizeLabel || "1.4 GB",
            sha256: data.links.sha256 || "",
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleDesktopSelect = (id: DesktopId) => {
    Object.values(videoRefs.current).forEach((v) => {
      if (v && !v.paused) v.pause();
    });
    setActiveDesktop(id);
    sendTrack({ type: "desktop", desktop: id });
  };

  const handleDownloadOption = async (kind: DownloadKind, label: string) => {
    setDlOpen(false);
    setDlStatus(`Preparando ${label}...`);
    try {
      const res = await fetch(`/api/dl/${kind}?mode=json`, {
        headers: { Accept: "application/json" },
      });
      const data = (await res.json()) as { available?: boolean; url?: string };
      if (data.available && data.url) {
        setDlStatus(`Iniciando descarga desde ${label}...`);
        if (data.url.startsWith("magnet:")) {
          window.location.href = data.url;
        } else {
          window.open(data.url, "_blank", "noopener,noreferrer");
        }
      } else {
        setDlStatus(`${label}: todavía no está disponible.`);
      }
    } catch {
      setDlStatus(`${label}: todavía no está disponible.`);
    }
  };

  const handleCopySha = async () => {
    if (!linksInfo.sha256) return;
    try {
      await navigator.clipboard.writeText(linksInfo.sha256);
      setCopiedSha(true);
      setTimeout(() => setCopiedSha(false), 2000);
    } catch {
      // ignore
    }
  };

  const currentDesktop =
    DESKTOPS.find((d) => d.id === activeDesktop) || DESKTOPS[0];

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgressBar />

      {/* Navbar */}
      <div className={`site-nav-wrap ${scrolled ? "scrolled" : ""}`}>
        <nav className="site-nav">
          <a href="#" className="site-nav-brand">
            <motion.img
              src="/assets/logo-nav.svg"
              alt="Logo de Candy Linux"
              width={48}
              height={48}
              whileHover={{ rotate: [0, -10, 10, 0] }}
              transition={{ duration: 0.45 }}
            />
            <span>Candy Linux</span>
          </a>
          <div className="site-nav-links">
            <a
              href="#funciones"
              className="site-nav-link"
              onClick={() => sendTrack({ type: "click", target: "Nav: Funciones" })}
            >
              Funciones
            </a>
            <a
              href="#escritorios"
              className="site-nav-link"
              onClick={() => sendTrack({ type: "click", target: "Nav: Escritorios" })}
            >
              Escritorios
            </a>
            <a
              href="#wiki"
              className="site-nav-link"
              onClick={() => sendTrack({ type: "click", target: "Nav: Wiki" })}
            >
              Wiki
            </a>
            <a
              href="#descargar"
              className="site-nav-link"
              onClick={() => sendTrack({ type: "click", target: "Nav: Descargar" })}
            >
              Descargar
            </a>
          </div>
        </nav>
      </div>

      {/* Hero with 60fps Multi-Layer Parallax */}
      <header ref={heroRef} className="hero-header">
        <motion.div
          className="hero-glow"
          style={{ y: glowY, opacity: glowOpacity }}
        />
        <motion.div className="hero-orb hero-orb-1" style={{ y: orb1Y }} />
        <motion.div className="hero-orb hero-orb-2" style={{ y: orb2Y }} />

        <motion.div
          className="hero-logo-wrap"
          style={{ y: logoY, scale: logoScale }}
          initial={{ opacity: 0, scale: 0.85, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <motion.img
            src="/assets/logo-hero.webp"
            alt="Logo de Candy Linux"
            className="hero-logo"
            animate={{ y: [0, -8, 0] }}
            transition={{
              duration: 4.8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            whileHover={{ scale: 1.06, rotate: -3 }}
          />
        </motion.div>

        <motion.div style={{ y: titleY }}>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: EASE }}
          >
            Candy Linux
          </motion.h1>

          <motion.p
            className="hero-tagline"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: EASE }}
          >
            Linux basado en Arch, rolling release, dulce por fuera y preparado
            para jugar.
          </motion.p>
        </motion.div>

        <motion.div
          className="hero-intro"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28, ease: EASE }}
        >
          <p>
            Candy Linux es una distribución independiente que busca que usar
            Arch sea fácil. Un instalador gráfico en español te guía paso a paso
            y tú eliges entre KDE Plasma, Hyprland, GNOME, Xfce o COSMIC.
          </p>
          <p>
            Incluye ajustes para aprovechar mejor la memoria, controladores para
            tu tarjeta de video, la tienda Bazaar para instalar aplicaciones y
            un paquete Gaming opcional con Steam y Lutris. Si te interesa la
            ciberseguridad, la edición con Xfce suma herramientas para
            auditorías autorizadas.
          </p>
          <p>
            Al ser rolling release, recibes las novedades con actualizaciones
            continuas, sin tener que reinstalar para cambiar de versión.
          </p>
        </motion.div>

        <motion.div
          className="hero-cta-row"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.38, ease: EASE }}
        >
          <a
            href="#descargar"
            className="b"
            onClick={() => sendTrack({ type: "click", target: "Hero CTA: Descargar" })}
          >
            Descargar ISO ({linksInfo.sizeLabel})
          </a>
          <a
            href="#escritorios"
            className="b o"
            onClick={() => sendTrack({ type: "click", target: "Hero CTA: Escritorios" })}
          >
            Ver escritorios
          </a>
        </motion.div>
      </header>

      {/* Cómo descargar & La interfaz gráfica */}
      <section className="site-section">
        <Reveal>
          <h2>Cómo descargar</h2>
        </Reveal>
        <div className="g">
          {HOW_TO_DOWNLOAD.map((step, i) => (
            <InteractiveCard key={step.title} delay={i * 0.08}>
              <h3>{step.title}</h3>
              <p>
                {"linkText" in step ? (
                  <>
                    {step.descriptionPrefix}
                    <a href="#descargar">
                      <u>{step.linkText}</u>
                    </a>
                    {step.descriptionSuffix}
                  </>
                ) : (
                  step.description
                )}
              </p>
            </InteractiveCard>
          ))}
        </div>

        <Reveal delay={0.05}>
          <h2>La interfaz gráfica</h2>
        </Reveal>
        <div className="g-2">
          <Reveal delay={0.06}>
            <ParallaxFrame offset={12}>
              <figure className="media-figure">
                <MediaSlot
                  type="image"
                  src="/p1.jpg"
                  alt="Candy Linux con KDE Plasma"
                  label="Captura KDE Plasma"
                />
                <figcaption>KDE Plasma</figcaption>
              </figure>
            </ParallaxFrame>
          </Reveal>

          <Reveal delay={0.14}>
            <ParallaxFrame offset={18}>
              <figure className="media-figure">
                <MediaSlot
                  type="image"
                  src="/p2.jpg"
                  alt="Escritorio GNOME"
                  label="Captura GNOME"
                />
                <figcaption>GNOME</figcaption>
              </figure>
            </ParallaxFrame>
          </Reveal>
        </div>
      </section>

      {/* Qué trae */}
      <section id="funciones" className="site-section">
        <Reveal>
          <h2>Qué trae</h2>
        </Reveal>
        <div className="g">
          {FEATURES.map((feat, i) => (
            <InteractiveCard key={feat.title} delay={(i % 3) * 0.07}>
              <h3>{feat.title}</h3>
              <p>{feat.description}</p>
            </InteractiveCard>
          ))}
        </div>
      </section>

      {/* Elige tu escritorio al instalar */}
      <section id="escritorios" className="site-section">
        <Reveal>
          <h2>Elige tu escritorio al instalar</h2>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="tabs-bar" role="tablist" aria-label="Escritorios">
            {DESKTOPS.map((de) => {
              const isActive = de.id === activeDesktop;
              return (
                <button
                  key={de.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`tab-btn ${isActive ? "active" : ""}`}
                  onClick={() => handleDesktopSelect(de.id)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-tab-pill"
                      className="tab-pill-bg"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="tab-btn-label">{de.label}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <AnimatePresence mode="wait">
          <motion.figure
            key={currentDesktop.id}
            className="media-figure"
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.99 }}
            transition={{ duration: 0.32, ease: EASE }}
          >
            <MediaSlot
              type={currentDesktop.mediaType}
              src={currentDesktop.src}
              poster={currentDesktop.poster}
              alt={currentDesktop.alt}
              label={`Vista previa de ${currentDesktop.label}`}
              videoRef={(el) => {
                videoRefs.current[currentDesktop.id] = el;
              }}
            />
            <figcaption>{currentDesktop.caption}</figcaption>
          </motion.figure>
        </AnimatePresence>
      </section>

      {/* Ajustes de rendimiento */}
      <section className="site-section">
        <Reveal>
          <h2>Ajustes de rendimiento incluidos</h2>
        </Reveal>
        <div className="g">
          {PERFORMANCE_ITEMS.map((item, i) => (
            <InteractiveCard key={item.title} delay={i * 0.08}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </InteractiveCard>
          ))}
        </div>
      </section>

      {/* Hazlo tuyo */}
      <section className="site-section">
        <Reveal>
          <h2>Hazlo tuyo</h2>
        </Reveal>
        <Reveal delay={0.08}>
          <ParallaxFrame offset={16}>
            <figure className="media-figure">
              <MediaSlot
                type="video"
                src="/v3.mp4"
                poster="/p3.jpg"
                alt="Video de escritorio personalizado"
                label="Video: Escritorio personalizado"
                videoRef={(el) => {
                  videoRefs.current["custom"] = el;
                }}
              />
              <figcaption>
                Un escritorio personalizado con widgets y fondo propio.
              </figcaption>
            </figure>
          </ParallaxFrame>
        </Reveal>
      </section>

      {/* Wiki Interactiva */}
      <WikiSection
        onSelectTopic={(title) =>
          sendTrack({ type: "click", target: `Wiki: ${title}` })
        }
      />

      {/* Descargar */}
      <section id="descargar" className="site-section dl-section">
        <Reveal>
          <h2>Descargar</h2>
          <div className="dl-meta">
            <span>
              Versión <strong>{linksInfo.version}</strong>
            </span>
            <span>•</span>
            <span>
              ISO x86_64 <strong>{linksInfo.sizeLabel}</strong>
            </span>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="dl-wrap" ref={dlWrapRef}>
            <button
              type="button"
              className="dl-trigger"
              aria-expanded={dlOpen}
              onClick={() => {
                setDlOpen((o) => !o);
                sendTrack({ type: "click", target: "Botón Descargar" });
              }}
            >
              <span>Descargar edición de escritorio</span>
              <span
                className={`dl-arrow ${dlOpen ? "open" : ""}`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {dlOpen && (
                <motion.div
                  className="dl-menu"
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: EASE }}
                >
                  {DOWNLOAD_OPTIONS.map((opt) => {
                    const ready = linksInfo.available[opt.key];
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => handleDownloadOption(opt.key, opt.label)}
                      >
                        <span>{opt.label}</span>
                        <span
                          className={`dl-dot ${ready ? "ready" : ""}`}
                          title={ready ? "Disponible" : "Pendiente"}
                        />
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <p className="dl-status" role="status">
            {dlStatus}
          </p>

          {linksInfo.sha256 && (
            <div className="sha-box">
              <span>SHA-256:</span>
              <code>{linksInfo.sha256}</code>
              <button
                type="button"
                className="sha-copy"
                onClick={handleCopySha}
              >
                {copiedSha ? (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <Check size={13} /> Copiado
                  </span>
                ) : (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <Copy size={13} /> Copiar
                  </span>
                )}
              </button>
            </div>
          )}
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <span>Candy Linux. Proyecto independiente basado en Arch Linux.</span>
        <Link href="/panel" className="footer-panel-link">
          Panel
        </Link>
      </footer>
    </MotionConfig>
  );
}
