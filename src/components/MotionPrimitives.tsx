"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from "framer-motion";
import { Film, Image as ImageIcon } from "lucide-react";

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return <motion.div className="scroll-progress" style={{ scaleX }} />;
}

interface RevealProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  delay?: number;
  y?: number;
}

export function Reveal({
  children,
  delay = 0,
  y = 26,
  className,
  ...rest
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.58, delay, ease: SMOOTH_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface InteractiveCardProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function InteractiveCard({
  children,
  delay = 0,
  className = "",
}: InteractiveCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 24, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.52, delay, ease: SMOOTH_EASE }}
      className={`candy-card ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface ParallaxFrameProps {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}

export function ParallaxFrame({
  children,
  offset = 18,
  className = "",
}: ParallaxFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y, willChange: "transform" }}>{children}</motion.div>
    </div>
  );
}

interface MediaSlotProps {
  type: "image" | "video";
  src: string;
  poster?: string;
  alt: string;
  label: string;
  videoRef?: (el: HTMLVideoElement | null) => void;
}

export function MediaSlot({
  type,
  src,
  poster,
  alt,
  label,
  videoRef,
}: MediaSlotProps) {
  const [failed, setFailed] = useState(false);
  const fileName = src.replace(/^\//, "");

  if (failed) {
    return (
      <div className="media-frame">
        <div className="media-placeholder">
          <div className="media-placeholder-icon">
            {type === "video" ? <Film size={24} /> : <ImageIcon size={24} />}
          </div>
          <div className="media-placeholder-title">{label}</div>
          <div className="media-placeholder-hint">
            Coloca <code>public/{fileName}</code> para mostrarlo aquí
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="media-frame">
      {type === "video" ? (
        <video
          ref={videoRef}
          controls
          preload="metadata"
          playsInline
          poster={poster}
          src={src}
          aria-label={alt}
          onError={() => setFailed(true)}
        />
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
