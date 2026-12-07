import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { portfolioData } from "../data/portfolioData";
import CreationAdamFooterBg from "./CreationAdamFooterBg";

const WORDS = ["create", "build", "craft", "design", "make"];

// One-screen footer: a cream panel on top (headline + contact) that casts a shadow onto
// the Creation of Adam fresco, which fills only the bottom half of the viewport.
export default function Footer() {
  const { name, email, linkedinUrl, instagramUrl } = portfolioData;
  const [time, setTime] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  const wordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % WORDS.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  // Live Makati time, written the same way as the navbar's clock
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Manila" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);

  const navLink =
    "group relative py-1 font-mono text-xs font-semibold tracking-widest text-[var(--text-muted)] hover:text-[var(--heading)] transition-colors";

  return (
    <footer
      id="contact"
      className="w-full h-[100svh] min-h-[640px] bg-[var(--bg)] relative overflow-hidden transition-colors duration-300"
    >
      {/* Bottom half: Creation of Adam fresco */}
      <div className="absolute inset-x-0 bottom-0 h-1/2">
        <CreationAdamFooterBg targetRef={wordRef} wordIndex={wordIndex} />
      </div>

      {/* Top half: cream panel that sits over the fresco and casts a shadow onto it */}
      <div className="absolute inset-x-0 top-0 h-1/2 z-[5] bg-[var(--bg)] shadow-[0_18px_40px_-6px_rgba(20,10,40,0.28),0_4px_10px_-2px_rgba(20,10,40,0.12)] transition-colors duration-300" />

      {/* Headline + contact, centred in the top half */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-x-0 top-0 h-1/2 z-10 flex flex-col items-center justify-center text-center px-6"
      >
        <h2 className="text-[var(--heading)] font-switzer font-bold text-[38px] sm:text-[52px] lg:text-[64px] tracking-[-0.03em] leading-[1.1]">
          Let's{" "}
          {/* The slot takes the width of the current word, so the line stays centred */}
          <span ref={wordRef} className="relative inline-block align-bottom h-[1.1em] overflow-y-clip overflow-x-visible">
            <span className="invisible">{WORDS[wordIndex]}</span>
            <AnimatePresence mode="wait">
              <motion.span
                key={WORDS[wordIndex]}
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-100%", opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.215, 0.61, 0.355, 1] }}
                className="absolute left-1/2 -translate-x-1/2 bottom-0 text-[var(--accent)] whitespace-nowrap"
              >
                {WORDS[wordIndex]}
              </motion.span>
            </AnimatePresence>
          </span>
          <br />
          with intention and purpose.
        </h2>

        <p className="mt-5 max-w-[34rem] text-[15px] sm:text-[17px] leading-relaxed text-[var(--text-muted)]">
          Websites, AI features, or both. Tell me what you're building and I'll get back to you.
        </p>

        <div className="mt-6 flex items-center justify-center gap-x-6 gap-y-3 flex-wrap">
          <a
            href={`mailto:${email}`}
            className="group inline-flex items-center gap-2.5 h-10 pl-4 pr-2.5 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] text-[15px] font-medium shadow-[0_8px_22px_-8px_var(--accent)] hover:-translate-y-px hover:shadow-[0_12px_28px_-8px_var(--accent)] transition-[transform,box-shadow] whitespace-nowrap"
          >
            {email}
            <span className="w-[18px] h-[18px] rounded-full grid place-items-center bg-white/20 transition-transform duration-300 group-hover:translate-x-0.5">
              <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><path d="M3 1.5 5.5 4 3 6.5" stroke="currentColor" fill="none" strokeWidth="1.3" /></svg>
            </span>
          </a>
          <span className="inline-flex items-center gap-6">
          <a href={instagramUrl || "https://instagram.com"} target="_blank" rel="noreferrer" className={navLink}>
            INSTAGRAM
            <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-[var(--heading)] transition-all duration-300 group-hover:w-full" />
          </a>
          <a href={linkedinUrl} target="_blank" rel="noreferrer" className={navLink}>
            LINKEDIN
            <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-[var(--heading)] transition-all duration-300 group-hover:w-full" />
          </a>
          </span>
        </div>
      </motion.div>

      {/* Bottom line, in the style of the navbar's clock */}
      <div className="absolute inset-x-6 lg:inset-x-16 bottom-5 lg:bottom-6 z-20 flex items-center justify-between gap-4 text-[13px] font-semibold text-[var(--heading)]">
        <span className="inline-flex items-center gap-2">
          © {new Date().getFullYear()} {name}
          <span className="hidden sm:inline font-medium text-[var(--text-muted)]">All rights reserved</span>
        </span>
        <span className="hidden md:inline font-medium italic text-[var(--text-muted)]">It's a leap of faith.</span>
        <span
          className="inline-flex items-center gap-2 md:text-[#f8f5ef] md:[text-shadow:0_1px_8px_rgba(0,0,0,0.35)]"
          aria-label={`Local time in Makati, Philippines: ${time}`}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="7" cy="7" r="5.5" /><path d="M7 4v3l2 1.5" /></svg>
          <span className="tabular-nums">{time}</span>
          <span className="font-medium text-[var(--text-muted)] md:text-[#f8f5ef]/80">Makati, PH</span>
        </span>
      </div>
    </footer>
  );
}
