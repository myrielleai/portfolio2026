import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import FeaturedWork from "./FeaturedWork";
import { portfolioData, type Project } from "../data/portfolioData";

const EASE = [0.22, 1, 0.36, 1] as const;

// Web & Full-Stack on the home page: just the four strongest, as a 2×2 grid, in this order (the rest live on /works)
const WEB_SHOWCASE = ["RoomMe", "Sphera", "UChannel", "BookSwap"];

const GROUPS: { id: Project["category"]; label: string; title: string }[] = [
  { id: "ai", label: "Specialty", title: "AI & Machine Learning" },
  { id: "web", label: "Also building", title: "Web & Full-Stack" },
];


function GroupHeading({ title, count, onPurple = false }: { title: string; count: number; onPurple?: boolean }) {
  return (
    <div className={`mb-8 flex flex-col items-center gap-2 border-b pb-6 text-center sm:mb-10 ${onPurple ? "border-[var(--on-ai-band)]/15" : "border-[var(--border)]"}`}>
      <div>
        <h3 className={`font-display text-3xl font-bold tracking-tight sm:text-4xl ${onPurple ? "!text-[var(--on-ai-band)]" : "text-[var(--heading)]"}`}>{title}</h3>
      </div>
      <span className={`font-mono text-xs tabular-nums ${onPurple ? "text-[var(--on-ai-band)]/60" : "text-[var(--text-muted)]"}`}>
        {String(count).padStart(2, "0")} {count === 1 ? "project" : "projects"}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */
export default function Projects() {
  const projects = portfolioData.projects;

  return (
    <section
      id="projects"
      className="w-full overflow-x-clip border-b border-[var(--border)] bg-[var(--bg)] py-24 transition-colors duration-300 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Header */}
        <div className="mb-16 lg:mb-20">
          <div>
            <span className="mb-3 block font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              01 // Portfolio
            </span>
            <h2 className="font-display text-5xl font-bold leading-[1.05] tracking-tight text-[var(--heading)] sm:text-6xl lg:text-8xl">
              Selected Works
            </h2>
          </div>
        </div>

        {/* Groups */}
        <div className="space-y-20 lg:space-y-28">
          {GROUPS.map((group) => {
            const items = projects.filter((p) => p.category === group.id);
            if (!items.length) return null;
            const featured = items.filter((p) => p.featured);
            const rest = group.id === "web"
              ? WEB_SHOWCASE.map((t) => items.find((p) => p.title === t)).filter((p): p is Project => !!p)
              : items.filter((p) => !p.featured);
            const isAi = group.id === "ai";

            return (
              <div key={group.id} className={isAi ? "relative flex min-h-screen flex-col justify-center py-16 lg:py-24" : ""}>
                {/* Full-width purple band behind the AI group */}
                {isAi && (
                  <div
                    aria-hidden
                    className="absolute inset-y-0 left-1/2 w-screen -translate-x-1/2 bg-[var(--ai-band)] transition-colors duration-300"
                  />
                )}
                <div className="relative">
                <GroupHeading title={group.title} count={group.id === "web" ? rest.length : items.length} onPurple={isAi} />

                {isAi && featured.length > 1 ? (
                  // AI & ML: the featured projects sit side by side
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-8 items-stretch">
                    {featured.map((p, i) => (
                      <FeaturedWork key={p.title} project={p} number={String(i + 1).padStart(2, "0")} compact />
                    ))}
                  </div>
                ) : (
                  featured.map((p, i) => (
                    <FeaturedWork key={p.title} project={p} number={String(i + 1).padStart(2, "0")} />
                  ))
                )}

                {rest.length > 0 && (
                  // Web & Full-Stack: the same cards as AI & ML, two per row, so each screenshot
                  // sits right on top of its own details
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 items-stretch">
                    {rest.map((p, i) => (
                      <FeaturedWork key={p.title} project={p} number={String(i + 1).padStart(2, "0")} compact />
                    ))}
                  </div>
                )}
                </div>
              </div>
            );
          })}
        </div>

        {/* View all */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mt-16 flex justify-center sm:mt-24"
        >
          <button
            onClick={() => {
              // so the browser's back button lands on this section again, not the top of the page
              try { sessionStorage.setItem("return-to", "projects-cta"); } catch { /* no storage: back goes to the top */ }
              window.history.pushState({}, "", "/works");
            }}
            id="projects-cta"
            className="group inline-flex cursor-pointer items-center gap-3 rounded-full bg-[var(--accent)] px-8 py-4 font-mono text-xs font-semibold tracking-widest text-[var(--on-accent)] shadow-[0_12px_30px_-10px_var(--accent)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_var(--accent)]"
          >
            VIEW ALL WORKS
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
