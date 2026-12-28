"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Cpu,
  Download,
  Gamepad2,
  HardDrive,
  Info,
  Keyboard,
  Layers,
  Monitor,
  Moon,
  Package,
  Palette,
  RefreshCw,
  Search,
  Shield,
  Terminal,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import {
  WIKI_CATEGORIES,
  WIKI_ITEMS,
  type WikiCategoryId,
  type WikiEntry,
} from "@/data/content";
import { Reveal } from "./MotionPrimitives";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const QUICK_CHIPS = ["NVIDIA", "Windows", "candy-update", "Hyprland", "Xfce"];

function WikiIcon({ name, size = 18 }: { name: WikiEntry["icon"]; size?: number }) {
  switch (name) {
    case "info":
      return <Info size={size} />;
    case "download":
      return <Download size={size} />;
    case "layers":
      return <Layers size={size} />;
    case "cpu":
      return <Cpu size={size} />;
    case "monitor":
      return <Monitor size={size} />;
    case "package":
      return <Package size={size} />;
    case "gamepad":
      return <Gamepad2 size={size} />;
    case "zap":
      return <Zap size={size} />;
    case "terminal":
      return <Terminal size={size} />;
    case "keyboard":
      return <Keyboard size={size} />;
    case "shield":
      return <Shield size={size} />;
    case "palette":
      return <Palette size={size} />;
    case "wrench":
      return <Wrench size={size} />;
    case "harddrive":
      return <HardDrive size={size} />;
    case "refresh":
      return <RefreshCw size={size} />;
    case "activity":
      return <Activity size={size} />;
    case "moon":
      return <Moon size={size} />;
    default:
      return <BookOpen size={size} />;
  }
}

function entryMatchesQuery(entry: WikiEntry, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (entry.summary.toLowerCase().includes(q)) return true;
  if (entry.subtitle.toLowerCase().includes(q)) return true;
  for (const b of entry.blocks) {
    if (b.text?.toLowerCase().includes(q)) return true;
    if (b.code?.toLowerCase().includes(q)) return true;
    if (b.items) {
      for (const item of b.items) {
        const text =
          typeof item === "string"
            ? item
            : `${item.bold ?? ""} ${item.code ?? ""} ${item.rest}`;
        if (text.toLowerCase().includes(q)) return true;
      }
    }
  }
  return false;
}

function CopyableCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="wiki-code-wrap">
      <div className="wiki-code-bar">
        <span className="wiki-code-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <button type="button" className="wiki-copy-btn" onClick={handleCopy}>
          {copied ? (
            <>
              <Check size={13} /> Copiado
            </>
          ) : (
            <>
              <Copy size={13} /> Copiar
            </>
          )}
        </button>
      </div>
      <pre>{code}</pre>
    </div>
  );
}

export default function WikiSection({
  onSelectTopic,
}: {
  onSelectTopic?: (title: string) => void;
}) {
  const [category, setCategory] = useState<WikiCategoryId>("inicio");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(WIKI_ITEMS[0].id);

  const filtered = useMemo(() => {
    const q = query.trim();
    return WIKI_ITEMS.filter((item) => {
      const catOk = q ? true : category === "all" || item.category === category;
      return catOk && entryMatchesQuery(item, q);
    });
  }, [category, query]);

  const activeEntry = useMemo(() => {
    return (
      filtered.find((e) => e.id === selectedId) ||
      filtered[0] ||
      WIKI_ITEMS[0]
    );
  }, [filtered, selectedId]);

  const activeIndex = filtered.findIndex((e) => e.id === activeEntry.id);
  const prevEntry = activeIndex > 0 ? filtered[activeIndex - 1] : null;
  const nextEntry =
    activeIndex >= 0 && activeIndex < filtered.length - 1
      ? filtered[activeIndex + 1]
      : null;

  const categoryLabel =
    WIKI_CATEGORIES.find((c) => c.id === activeEntry.category)?.label ?? "Wiki";

  const handleSelect = (entry: WikiEntry) => {
    setSelectedId(entry.id);
    onSelectTopic?.(entry.summary);
  };

  const handleCategoryChange = (cat: WikiCategoryId) => {
    setCategory(cat);
    setQuery("");
    const firstInCat =
      cat === "all"
        ? WIKI_ITEMS[0]
        : WIKI_ITEMS.find((i) => i.category === cat);
    if (firstInCat) setSelectedId(firstInCat.id);
  };

  return (
    <section id="wiki" className="site-section">
      <Reveal>
        <div className="wiki-header-row">
          <div>
            <h2 style={{ marginBottom: 4 }}>Wiki</h2>
            <p style={{ margin: 0, fontSize: 15 }}>
              Explora por categoría o busca cualquier comando, atajo o paso de
              instalación.
            </p>
          </div>
          <div className="wiki-search-box">
            <Search size={16} className="wiki-search-icon" />
            <input
              type="text"
              className="wiki-search-input"
              placeholder="Buscar comando, NVIDIA, Windows..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Buscar en la Wiki"
            />
            {query && (
              <button
                type="button"
                className="wiki-search-clear"
                onClick={() => setQuery("")}
                aria-label="Limpiar búsqueda"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>
      </Reveal>

      {/* Quick chips + Category pills */}
      <Reveal delay={0.05}>
        <div className="wiki-controls-row">
          <div className="wiki-cats" role="tablist" aria-label="Categorías de Wiki">
            {WIKI_CATEGORIES.map((cat) => {
              const isActive = !query.trim() && category === cat.id;
              const count =
                cat.id === "all"
                  ? WIKI_ITEMS.length
                  : WIKI_ITEMS.filter((i) => i.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`tab-btn wiki-cat-btn ${isActive ? "active" : ""}`}
                  onClick={() => handleCategoryChange(cat.id)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="wiki-cat-pill"
                      className="tab-pill-bg"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="tab-btn-label">
                    {cat.label}
                    <span className="wiki-cat-count">{count}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="wiki-quick-chips">
            <span className="wiki-quick-label">Rápido:</span>
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                className={`wiki-chip ${
                  query.toLowerCase() === chip.toLowerCase() ? "active" : ""
                }`}
                onClick={() =>
                  setQuery((prev) =>
                    prev.toLowerCase() === chip.toLowerCase() ? "" : chip
                  )
                }
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Interactive 2-Column Docs Explorer */}
      <Reveal delay={0.09}>
        {filtered.length === 0 ? (
          <div className="wiki-empty">
            <p style={{ margin: "0 0 10px" }}>
              No se encontró ningún tema con <strong>«{query}»</strong>.
            </p>
            <button
              type="button"
              className="b o"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
            >
              Ver toda la Wiki
            </button>
          </div>
        ) : (
          <div className="wiki-explorer">
            {/* Sidebar Topic Index */}
            <aside className="wiki-sidebar" aria-label="Temas de la Wiki">
              {filtered.map((entry) => {
                const isSelected = entry.id === activeEntry.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    className={`wiki-topic-btn ${isSelected ? "selected" : ""}`}
                    onClick={() => handleSelect(entry)}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="wiki-active-bar"
                        className="wiki-topic-indicator"
                        transition={{ type: "spring", stiffness: 450, damping: 34 }}
                      />
                    )}
                    <span className="wiki-topic-icon">
                      <WikiIcon name={entry.icon} size={17} />
                    </span>
                    <span className="wiki-topic-text">
                      <strong>{entry.summary}</strong>
                      <small>{entry.subtitle}</small>
                    </span>
                  </button>
                );
              })}
            </aside>

            {/* Always-Visible Reading Pane */}
            <article className="wiki-reader">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeEntry.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: EASE }}
                  className="wiki-reader-inner"
                >
                  <div className="wiki-reader-head">
                    <span className="wiki-reader-badge">
                      <WikiIcon name={activeEntry.icon} size={14} />
                      {categoryLabel}
                    </span>
                    <span className="wiki-reader-step">
                      {activeIndex + 1} / {filtered.length}
                    </span>
                  </div>

                  <h3 className="wiki-reader-title">{activeEntry.summary}</h3>
                  <p className="wiki-reader-sub">{activeEntry.subtitle}</p>

                  <div className="wiki-reader-body">
                    {activeEntry.blocks.map((block, bIdx) => {
                      if (block.type === "p") {
                        return <p key={bIdx}>{block.text}</p>;
                      }
                      if (block.type === "note") {
                        return (
                          <div key={bIdx} className="wiki-note">
                            <AlertTriangle size={17} />
                            <span>{block.text}</span>
                          </div>
                        );
                      }
                      if (block.type === "pre" && block.code) {
                        return <CopyableCode key={bIdx} code={block.code} />;
                      }
                      return (
                        <ul key={bIdx} className="wiki-bullet-list">
                          {block.items?.map((item, iIdx) => {
                            if (typeof item === "string") {
                              return <li key={iIdx}>{item}</li>;
                            }
                            return (
                              <li key={iIdx}>
                                {item.bold && <b>{item.bold}</b>}
                                {item.code && <code>{item.code}</code>}
                                {item.rest}
                              </li>
                            );
                          })}
                        </ul>
                      );
                    })}
                  </div>

                  {/* Next / Prev topic bar */}
                  <div className="wiki-reader-nav">
                    {prevEntry ? (
                      <button
                        type="button"
                        className="wiki-nav-btn"
                        onClick={() => handleSelect(prevEntry)}
                      >
                        <ArrowLeft size={15} />
                        <span>
                          <small>Anterior</small>
                          <b>{prevEntry.summary}</b>
                        </span>
                      </button>
                    ) : (
                      <span />
                    )}

                    {nextEntry && (
                      <button
                        type="button"
                        className="wiki-nav-btn next"
                        onClick={() => handleSelect(nextEntry)}
                      >
                        <span>
                          <small>Siguiente</small>
                          <b>{nextEntry.summary}</b>
                        </span>
                        <ArrowRight size={15} />
                      </button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </article>
          </div>
        )}
      </Reveal>
    </section>
  );
}
