import { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { portfolioData } from "../data/portfolioData";
import { setIntroPhase } from "../utils/intro";
import { HERO_PHOTO, heroGlowPoint } from "../utils/heroAnchor";

interface PreloaderProps {
  onComplete: () => void;
}

// What the page being opened needs before it can show (plus the fonts): the hero photo
// for the home page, the first row of tiles for the works archive, nothing extra for the lab
const assetsFor = (path: string) => {
  const p = path.replace(/\/$/, "") || "/";
  if (p === "/works") return ["/deepleaf.webp", "/bookswap.webp", "/project2.webp"];
  if (p === "/lab") return [];
  return [HERO_PHOTO];
};
const MIN_MS = 1300; // never flashes by faster than this, even from cache
const MAX_MS = 9000; // never holds the visitor longer than this, even on a bad connection

// The hero is one warm light in the dark, so the preloader is the moment the light comes on:
// a dark screen (the photo's own black) with a small spark, sitting exactly where the hero's
// galaxy will be. The spark never grows; it brightens with the count and twinkles. At 100 it
// flashes once, the dark fades to the hero, and the count gives way to the hero title.
const DARK = "#161419";
const FLASH_MS = 520; // the spark's last flash before the dark fades

export default function Preloader({ onComplete }: PreloaderProps) {
  // the count lives in a ref and is painted straight onto the elements each frame, so the
  // animation never waits on a React render
  const progressRef = useRef(0);
  const countRef = useRef<HTMLSpanElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [weatherTemp, setWeatherTemp] = useState<string>("--°");
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const doneRef = useRef(onComplete);
  useEffect(() => { doneRef.current = onComplete; }, [onComplete]);

  const paint = useCallback((progress: number) => {
    const k = progress / 100;
    const grow = 1 - Math.pow(1 - k, 2); // quick at first, settling as it nears full
    if (countRef.current) countRef.current.textContent = String(progress).padStart(2, "0");
    // the spark keeps its size; only its brightness follows the count
    if (coreRef.current) coreRef.current.style.opacity = String(0.4 + 0.6 * grow);
    if (haloRef.current) haloRef.current.style.opacity = String(0.2 + 0.8 * grow);
    if (barRef.current) barRef.current.style.transform = `scaleX(${k})`;
  }, []);
  useLayoutEffect(() => paint(progressRef.current), [point, paint]);

  // the light sits where the hero's galaxy lands on this screen
  useLayoutEffect(() => {
    const place = () => setPoint(heroGlowPoint(window.innerWidth, window.innerHeight));
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, []);

  // Progress follows the real loading: each asset is a step, and while one is in flight the
  // counter creeps toward it without reaching it. A time curve keeps the count from racing ahead,
  // and the shown number eases after its target so it climbs smoothly instead of jumping.
  useEffect(() => {
    const ASSETS = assetsFor(window.location.pathname);
    const total = ASSETS.length + 1;
    let loaded = 0;
    let lastAt = performance.now();
    const tick = () => { loaded++; lastAt = performance.now(); };
    const imgs = ASSETS.map((src) => {
      const img = new Image();
      img.onload = img.onerror = tick;
      img.src = src;
      return img;
    });
    (document.fonts?.ready ?? Promise.resolve()).then(tick, tick);

    const start = performance.now();
    let shown = 0;
    let prev = start;
    let held = false;
    let holdUntil = 0;
    let raf = 0;
    let finishTimer: number | undefined;
    const step = (now: number) => {
      const t = Math.max(0, now - start);
      const dt = Math.max(0, now - prev);
      prev = now;
      const timeCap = 1 - Math.pow(1 - Math.min(1, t / MIN_MS), 2.2);
      const creep = loaded < total ? 0.6 * (1 - Math.exp(-(now - lastAt) / 900)) : 0;
      const loadCap = t > MAX_MS ? 1 : (loaded + creep) / total;
      const target = 100 * Math.min(timeCap, loadCap);
      // eased by elapsed time, not per frame, so a busy frame doesn't slow the count
      shown += (target - shown) * (1 - Math.exp(-dt / 110));
      if (target >= 100 && shown > 99.4) shown = 100;
      // a brief breath at 97 before the last few percent
      if (!held && shown >= 97) { held = true; holdUntil = now + 650; setIntroPhase("quiet"); }
      if (now < holdUntil) shown = 97;
      const pct = Math.max(0, Math.floor(shown));
      if (pct !== progressRef.current) {
        progressRef.current = pct;
        paint(pct);
      }
      if (shown >= 100) {
        // hold on 100 for a beat, then the spark flashes once and the dark fades to the hero
        finishTimer = window.setTimeout(() => {
          setLeaving(true);
          finishTimer = window.setTimeout(() => {
            setIntroPhase("done");
            setIsComplete(true);
            doneRef.current();
          }, FLASH_MS);
        }, 220);
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(finishTimer);
      imgs.forEach((img) => { img.onload = img.onerror = null; });
    };
  }, [paint]);

  // Fetch live weather for Makati City with fallback to "--°"
  useEffect(() => {
    async function fetchMakatiWeather() {
      try {
        const res = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=14.5547&longitude=121.0244&current_weather=true"
        );
        if (res.ok) {
          const data = await res.json();
          if (data?.current_weather?.temperature !== undefined) {
            setWeatherTemp(`${Math.round(data.current_weather.temperature)}°`);
          }
        }
      } catch {
        // Fallback to initial "--°"
      }
    }
    fetchMakatiWeather();
  }, []);

  // Lock and unlock scrolling on main content during loading
  useEffect(() => {
    document.body.style.overflow = isComplete ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isComplete]);

  const halo = "0 0 22px rgba(30,14,8,0.55), 0 0 6px rgba(30,14,8,0.4)";

  return (
    <AnimatePresence>
      {!isComplete && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: [0.4, 0, 0.2, 1] }}
          className="fixed inset-0 z-[200] overflow-hidden pointer-events-auto select-none"
          style={{ backgroundColor: DARK }}
          role="img"
          aria-label={`${portfolioData.name}, loading`}
        >
          {/* The spark, on the galaxy's spot: a small warm glow, an ivory point and four fine rays
              that twinkle. It stays the same size; at 100 it flashes once (brighter, not bigger). */}
          {point && (
            <motion.div
              className="absolute pointer-events-none"
              style={{ left: point.x, top: point.y, width: 0, height: 0 }}
              animate={leaving ? { filter: ["brightness(1)", "brightness(2.2)", "brightness(1)"] } : { filter: "brightness(1)" }}
              transition={{ duration: FLASH_MS / 1000, ease: "easeOut" }}
            >
              <div
                ref={haloRef}
                className="absolute rounded-full"
                style={{
                  left: -70,
                  top: -70,
                  width: 140,
                  height: 140,
                  background: "radial-gradient(circle, rgba(255,196,140,0.32) 0%, rgba(230,150,95,0.12) 35%, transparent 70%)",
                  opacity: 0.2,
                }}
              />
              <div ref={coreRef} className="absolute spark" style={{ left: 0, top: 0, opacity: 0.4 }}>
                <span className="spark-ray" style={{ width: 92, height: 1.5, left: -46, top: -0.75 }} />
                <span className="spark-ray spark-ray-v" style={{ width: 1.5, height: 92, left: -0.75, top: -46 }} />
                <span className="spark-ray spark-ray-diag" style={{ width: 38, height: 1, left: -19, top: -0.5, transform: "rotate(45deg)" }} />
                <span className="spark-ray spark-ray-diag" style={{ width: 38, height: 1, left: -19, top: -0.5, transform: "rotate(-45deg)" }} />
                <span
                  className="absolute rounded-full"
                  style={{
                    left: -7,
                    top: -7,
                    width: 14,
                    height: 14,
                    background: "radial-gradient(circle, #ffffff 0%, #fff4ea 35%, rgba(242,201,174,0.6) 60%, transparent 100%)",
                    boxShadow: "0 0 10px 3px rgba(255,214,180,0.6)",
                  }}
                />
              </div>
            </motion.div>
          )}

          {/* The count, in the hero title's spot in the lower left; it gives way to the title */}
          <motion.div
            className="absolute left-5 sm:left-10 lg:left-14 bottom-10 sm:bottom-12 lg:bottom-14"
            initial={{ opacity: 0, y: 10 }}
            animate={leaving ? { opacity: 0, y: -8 } : { opacity: 1, y: 0 }}
            transition={{ duration: leaving ? 0.35 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className="font-display font-light leading-[0.9] tracking-[-0.04em] text-[clamp(3.4rem,10vw,10rem)] tabular-nums"
              style={{ color: "#f8f5ef", textShadow: halo }}
              aria-hidden="true"
            >
              <span ref={countRef}>00</span>
              <span className="text-[#f2c9ae] text-[0.45em] align-top ml-1">%</span>
            </div>
            <p
              className="mt-5 sm:mt-7 font-mono text-[10px] sm:text-sm font-medium uppercase tracking-[0.18em] sm:tracking-[0.32em] whitespace-nowrap"
              style={{ color: "#f8f5ef", textShadow: halo }}
            >
              Makati City <span className="mx-2 sm:mx-3 text-[#f8f5ef]/60">·</span> {weatherTemp}
            </p>
          </motion.div>

          {/* A hairline along the bottom edge that fills with the count */}
          <div className="absolute left-0 right-0 bottom-0 h-px bg-white/10">
            <div ref={barRef} className="h-full bg-[#f2c9ae]/70 origin-left" style={{ transform: "scaleX(0)" }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
