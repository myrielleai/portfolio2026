import { useEffect, useState } from "react";
import { ArrowLeft, Menu, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { portfolioData } from "../data/portfolioData";
import { scrollToSection } from "../utils/scrollTo";

// Floating pill navigation: the original wordmark and small mono links (with the underline that
// draws in on hover), plus the dark "Get in touch" button and the live Makati time.
export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overHero, setOverHero] = useState(true);
  const [hidden, setHidden] = useState(false); // tucked away while scrolling down, back on the way up
  const [time, setTime] = useState("");

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 120);
        lastY = y;
      }
      setScrolled(y > 40);
      const hero = document.getElementById("showcase");
      setOverHero(!!hero && hero.getBoundingClientRect().bottom > 60);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Manila" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);

  const navLinks = [
    { label: "ABOUT", href: "#about" },
    { label: "WORK", href: "#projects" },
    { label: "CERTIFICATES", href: "#certifications" },
  ];

  // On the works and certificates pages the pill also gets a Back button
  const path = window.location.pathname.replace(/\/$/, "");
  const onSubpage = path.endsWith("/works") || path.endsWith("/certificates");
  const goBack = () => {
    // back to the section you came from if you opened the page from the home page, otherwise home
    let fromHome = false;
    try { fromHome = !!sessionStorage.getItem("return-to"); } catch { /* no storage */ }
    if (fromHome && window.history.length > 1) window.history.back();
    else window.history.pushState({}, "", "/");
  };

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setIsOpen(false);
    scrollToSection(href);
  };

  return (
    <>
      <header
        className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] sm:w-auto pointer-events-none transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] ${hidden && !isOpen ? "-translate-y-[140%]" : "translate-y-0"}`}
      >
        <div
          className={`pointer-events-auto rounded-2xl border bg-[var(--scrim)] backdrop-blur-md backdrop-saturate-150 transition-[box-shadow,border-color] duration-500 ${
            scrolled
              ? "border-[var(--border-strong)] shadow-[0_10px_34px_-10px_rgba(40,18,10,0.18)]"
              : "border-[var(--border)]/70 shadow-none"
          }`}
        >
          <div className={`flex items-center gap-2 sm:gap-6 py-1.5 pr-1.5 ${onSubpage ? "pl-1.5" : "pl-5"}`}>
            {onSubpage && (
              <button
                onClick={goBack}
                aria-label="Back"
                className="group inline-flex items-center gap-1.5 h-10 pl-2.5 pr-3 rounded-xl border border-[var(--border)] bg-[var(--surface)]/60 font-mono text-xs font-semibold tracking-widest text-[var(--text-muted)] hover:text-[var(--heading)] hover:border-[var(--border-strong)] transition-colors"
              >
                <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
                <span className="hidden sm:inline">BACK</span>
              </button>
            )}
            {/* the name, as on the original site */}
            <a
              href="#"
              onClick={go("")}
              className="font-display text-xl font-bold tracking-tight text-[var(--heading)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
            >
              {portfolioData.name.toLowerCase()}<span className="text-[var(--accent)]">.</span>
            </a>

            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={go(link.href)}
                  className="group relative py-1 font-mono text-xs font-semibold tracking-widest text-[var(--text-muted)] hover:text-[var(--heading)] transition-colors"
                >
                  {link.label}
                  <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-[var(--heading)] transition-all duration-300 group-hover:w-full" />
                </a>
              ))}
            </nav>

            <div className="hidden md:block h-4 w-px bg-[var(--border-strong)]" />
            <div className="hidden md:block"><ThemeToggle /></div>

            <a
              href="#get-in-touch"
              onClick={go("#get-in-touch")}
              className="group ml-auto md:ml-0 inline-flex items-center gap-2.5 h-10 pl-4 pr-2.5 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] text-[15px] font-medium shadow-[0_8px_22px_-8px_var(--accent)] hover:-translate-y-px hover:shadow-[0_12px_28px_-8px_var(--accent)] transition-[transform,box-shadow] whitespace-nowrap"
            >
              Get in touch
              <span className="w-[18px] h-[18px] rounded-full grid place-items-center bg-white/20 transition-transform duration-300 group-hover:translate-x-0.5">
                <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><path d="M3 1.5 5.5 4 3 6.5" stroke="currentColor" fill="none" strokeWidth="1.3" /></svg>
              </span>
            </a>

            <div className="flex md:hidden items-center gap-1">
              <ThemeToggle />
              <button
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Toggle menu"
                aria-expanded={isOpen}
                className="h-10 w-10 grid place-items-center rounded-xl text-[var(--text)] hover:bg-[var(--surface-muted)] transition-colors"
              >
                {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {isOpen && (
            <div className="md:hidden border-t border-[var(--border)] px-3 py-2 flex flex-col animate-fadeIn">
              {navLinks.map((link) => (
                <a key={link.href} href={link.href} onClick={go(link.href)} className="px-2 py-3 font-mono text-xs font-semibold tracking-widest text-[var(--text)] hover:text-[var(--accent)] border-b border-[var(--border)]/60 last:border-0">
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Live local time, top right */}
      <div
        className={`hidden ${onSubpage ? "xl:flex" : "lg:flex"} fixed top-7 right-6 z-50 items-center gap-2 text-[13px] font-semibold pointer-events-none transition-[color,transform,opacity] duration-500 ${hidden ? "-translate-y-16 opacity-0" : ""} ${overHero ? "text-[#f8f5ef] [text-shadow:0_1px_8px_rgba(0,0,0,0.35)]" : "text-[var(--heading)]"}`}
        aria-label={`Local time in Makati, Philippines: ${time}`}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="7" cy="7" r="5.5" /><path d="M7 4v3l2 1.5" /></svg>
        <span className="tabular-nums">{time}</span>
        <span className={`font-medium ${overHero ? "text-[#f8f5ef]/75" : "text-[var(--text-muted)]"}`}>Makati, PH</span>
      </div>
    </>
  );
}
