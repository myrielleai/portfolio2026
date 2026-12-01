import { useEffect, useMemo, useRef, useState } from "react";
import { CONTRIB_SNAPSHOT, GITHUB_USER, SNAPSHOT_DATE, type ContribYear } from "../data/githubContributions";

// GitHub contribution graph, drawn as a "Fig." in the same style as the Process section.
// Uses the bundled snapshot right away, then tries to refresh it live (works on the deployed site).

type Day = { date: string; count: number };
const DAY_MS = 86400000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const parse = (s: string) => Date.parse(s + "T00:00:00Z");

function expand(years: ContribYear[]): Day[] {
  return years
    .slice()
    .sort((a, b) => a.year - b.year)
    .flatMap((y) => y.counts.map((count, i) => ({ date: iso(parse(y.start) + i * DAY_MS), count })));
}

function fmtDate(s: string) {
  const d = new Date(parse(s));
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export default function GithubActivity() {
  const [years, setYears] = useState<ContribYear[]>(CONTRIB_SNAPSHOT);
  const [live, setLive] = useState(false);
  const [hover, setHover] = useState<{ d: Day; x: number; y: number } | null>(null);
  const [visible, setVisible] = useState(false);
  const figRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Try a live refresh; quietly keep the snapshot if it fails or is blocked
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=all`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j: { contributions?: { date: string; count: number }[] }) => {
        const today = iso(Date.now());
        const grouped = new Map<number, { date: string; count: number }[]>();
        for (const c of j.contributions ?? []) {
          if (c.date > today) continue;
          const y = Number(c.date.slice(0, 4));
          if (!grouped.has(y)) grouped.set(y, []);
          grouped.get(y)!.push(c);
        }
        const fresh: ContribYear[] = [...grouped.entries()]
          .map(([year, list]) => {
            list.sort((a, b) => a.date.localeCompare(b.date));
            return { year, start: list[0].date, counts: list.map((c) => c.count) };
          })
          .filter((y) => y.counts.some((c) => c > 0));
        if (fresh.length) { setYears(fresh); setLive(true); }
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    const el = figRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const all = useMemo(() => expand(years), [years]);
  // the graph shows the last 12 months; the headline counts everything
  const total = useMemo(() => all.reduce((n, d) => n + d.count, 0), [all]);
  const days = useMemo(() => all.slice(-365), [all]);

  const max = Math.max(1, ...days.map((d) => d.count));
  const level = (c: number) => (c === 0 ? 0 : c >= max * 0.75 ? 4 : c >= max * 0.45 ? 3 : c >= max * 0.2 ? 2 : 1);

  // Lay days out in week columns, Sunday first, like GitHub
  const { weeks, monthLabels } = useMemo(() => {
    if (!days.length) return { weeks: [] as (Day | null)[][], monthLabels: [] as { col: number; label: string }[] };
    const lead = new Date(parse(days[0].date)).getUTCDay();
    const cells: (Day | null)[] = [...Array(lead).fill(null), ...days];
    const w: (Day | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) w.push(cells.slice(i, i + 7));
    const labels: { col: number; label: string }[] = [];
    let last = -1;
    w.forEach((col, ci) => {
      const first = col.find((c) => c && Number(c.date.slice(8)) <= 7);
      if (first) {
        const m = Number(first.date.slice(5, 7)) - 1;
        if (m !== last) { labels.push({ col: ci, label: MONTHS[m] }); last = m; }
      }
    });
    return { weeks: w, monthLabels: labels };
  }, [days]);

  useEffect(() => {
    const clear = () => setHover(null);
    window.addEventListener("scroll", clear, { passive: true });
    return () => window.removeEventListener("scroll", clear);
  }, []);

  // Keep the newest weeks in view on narrow screens
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [weeks.length]);

  const shades = [
    "var(--surface-muted)",
    "color-mix(in srgb, var(--accent) 28%, var(--surface))",
    "color-mix(in srgb, var(--accent) 52%, var(--surface))",
    "color-mix(in srgb, var(--accent) 76%, var(--surface))",
    "var(--accent)",
  ];

  // geometry of the SVG (in its own units)
  const STEP = 15, CELL = 12, LEFT = 30, TOP = 16;
  const VBW = LEFT + weeks.length * STEP;
  const VBH = TOP + 7 * STEP;

  // drawn once per data change; hovering doesn't touch these
  const cells = useMemo(() => (
    <>
      {["Mon", "Wed", "Fri"].map((l, i) => (
        <text key={l} x={0} y={TOP + (1 + i * 2) * STEP + CELL - 2} fontSize={10} fill="var(--text-muted)">{l}</text>
      ))}
      {monthLabels.map((m) => (
        <text key={m.col + m.label} x={LEFT + m.col * STEP} y={10} fontSize={10} fill="var(--text-muted)">{m.label}</text>
      ))}
      {weeks.map((col, ci) =>
        col.map((d, ri) => {
          if (!d) return null;
          const lv = level(d.count);
          return (
            <rect
              key={d.date}
              x={LEFT + ci * STEP}
              y={TOP + ri * STEP}
              width={CELL}
              height={CELL}
              rx={2.5}
              fill={shades[lv]}
              stroke={lv === 0 ? "var(--border)" : "none"}
              strokeWidth={1}
            />
          );
        })
      )}
    </>
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [weeks, monthLabels, max]);

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const k = VBW / r.width;
    const x = (e.clientX - r.left) * k - LEFT, y = (e.clientY - r.top) * k - TOP;
    const ci = Math.floor(x / STEP), ri = Math.floor(y / STEP);
    const d = ci >= 0 && ri >= 0 && ri < 7 && x % STEP <= CELL && y % STEP <= CELL ? weeks[ci]?.[ri] : null;
    if (!d) { setHover((h) => (h ? null : h)); return; }
    setHover((h) => (h?.d.date === d.date ? h : {
      d,
      x: r.left + (LEFT + ci * STEP + CELL / 2) / k,
      y: r.top + (TOP + ri * STEP) / k,
    }));
  };

  const updated = live ? "Live from GitHub" : `Updated ${fmtDate(SNAPSHOT_DATE)}`;

  return (
    <section id="github" className="w-full bg-[var(--bg)] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-32">
        <h2 className="reveal mb-12 lg:mb-16 font-display font-bold tracking-tight text-[var(--heading)] text-3xl sm:text-5xl lg:text-6xl leading-[1.12] max-w-[18ch]">
          <span className="tabular-nums">{total.toLocaleString()}</span> contributions on GitHub.
        </h2>

        <figure className="m-0" ref={figRef}>
          <div className="rounded-[28px] border border-[var(--border)] bg-[var(--surface-muted)] p-3.5">
            <div className="relative rounded-[18px] bg-[var(--surface)] shadow-[0_2px_10px_rgba(20,18,40,0.06)] p-5 sm:p-8">
              <div ref={scrollRef} className="overflow-x-auto pb-2 -mx-1 px-1">
                {/* One SVG for the whole year (rather than ~365 animated boxes), revealed in a single
                    sweep, so scrolling past it stays smooth */}
                <div
                  className="min-w-[640px] transition-[clip-path] duration-[1200ms] ease-out"
                  style={{ clipPath: visible ? "inset(0 0 0 0)" : "inset(0 100% 0 0)" }}
                >
                  <svg
                    viewBox={`0 0 ${VBW} ${VBH}`}
                    className="block w-full h-auto"
                    onMouseMove={onMove}
                    onMouseLeave={() => setHover(null)}
                    role="img"
                    aria-label={`GitHub contributions over the last 12 months: ${days.reduce((n, d) => n + d.count, 0)} in total`}
                  >
                    {cells}
                  </svg>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[12px] text-[var(--text-muted)]">
                <a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer" className="hover:text-[var(--heading)] transition-colors">
                  github.com/{GITHUB_USER} · {updated}
                </a>
                <span className="flex items-center gap-1.5" aria-hidden="true">
                  Less
                  {shades.map((c, i) => (
                    <i key={i} className="w-[11px] h-[11px] rounded-[2px]" style={{ background: c, outline: i === 0 ? "1px solid var(--border)" : "none", outlineOffset: -1 }} />
                  ))}
                  More
                </span>
              </div>
            </div>
          </div>
          <figcaption className="mt-3 text-right text-[13px] text-[var(--text-muted)]">
            <b className="font-semibold text-[var(--heading)] mr-2">Fig. 2</b>
            Contributions per day, last 12 months
          </figcaption>
        </figure>

      </div>

      {hover && (
        <div
          className="fixed z-[60] pointer-events-none -translate-x-1/2 -translate-y-full rounded-lg bg-[#18171f] text-white text-xs font-medium px-2.5 py-1.5 whitespace-nowrap shadow-lg"
          style={{ left: hover.x, top: hover.y - 8 }}
        >
          {hover.d.count === 0 ? "No" : hover.d.count} contribution{hover.d.count === 1 ? "" : "s"} on {fmtDate(hover.d.date)}
        </div>
      )}
    </section>
  );
}
