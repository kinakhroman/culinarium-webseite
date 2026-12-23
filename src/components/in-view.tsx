"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

interface Props {
  as?: "div" | "ul";
  /** true: bleibt nach dem ersten Erscheinen sichtbar. false: schaltet beim Verlassen wieder ab (für Schleifen). */
  once?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * Meldet per data-inview="true|false", ob das Element im Bild ist. Die Bewegung
 * selbst steht im CSS. Ohne JavaScript fehlt das Attribut und alles bleibt sichtbar.
 */
export function InView({ as = "div", once = true, className, style, children }: Props) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    // Was beim Laden schon im Bild steht, wird nicht erst versteckt.
    const rect = el.getBoundingClientRect();
    const visibleNow = rect.top < window.innerHeight && rect.bottom > 0;
    el.dataset.inview = visibleNow ? "true" : "false";
    if (visibleNow && once) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset.inview = "true";
            if (once) observer.disconnect();
          } else if (!once) {
            el.dataset.inview = "false";
          }
        }
      },
      { rootMargin: once ? "0px 0px -12% 0px" : "0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [once]);

  const Tag = as;
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={className} style={style}>
      {children}
    </Tag>
  );
}
