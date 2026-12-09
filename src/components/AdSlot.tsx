import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { ADSENSE_CLIENT, AD_SLOTS } from "@/lib/ads";

declare global {
  interface Window {
    adsbygoogle?: object[];
  }
}

const UNITS = {
  "in-article": { adSlot: AD_SLOTS.inArticle, adLayout: "in-article", adFormat: "fluid" },
  multiplex: { adSlot: AD_SLOTS.multiplex, adFormat: "autorelaxed" },
};

/**
 * Manual AdSense unit. React renders only an empty, height-reserved frame (nothing ad-related in the
 * prerendered HTML text); the <ins> is created when the frame nears the viewport and recreated on
 * client-side navigation so every pageview requests a fresh ad.
 */
export function AdSlot({ unit }: { unit: keyof typeof UNITS }) {
  const box = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const ins = document.createElement("ins");
        ins.className = "adsbygoogle";
        ins.style.display = "block";
        ins.style.textAlign = "center";
        Object.assign(ins.dataset, { adClient: ADSENSE_CLIENT, ...UNITS[unit] });
        if (location.hostname !== "pourcanvas.com") ins.dataset.adtest = "on";
        el.replaceChildren(ins);
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      el.replaceChildren();
    };
  }, [pathname, unit]);

  return (
    <aside className={`ad-slot ad-slot--${unit}`} aria-label="Advertisement">
      <div ref={box} className="ad-slot__box" />
    </aside>
  );
}
