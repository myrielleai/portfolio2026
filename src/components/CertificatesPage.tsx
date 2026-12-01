import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { CertCard } from "./Certifications";
import { certifications, CERT_GROUPS, sortKey, type Cert } from "../data/certifications";

const EASE = [0.22, 1, 0.36, 1] as const;
type Filter = "All" | Cert["group"];

// Every certificate, searchable and filterable by subject, newest first.
export default function CertificatesPage({ ready = true }: { ready?: boolean }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");

  const sorted = useMemo(() => [...certifications].sort((a, b) => sortKey(b) - sortKey(a)), []);
  const q = query.trim().toLowerCase();
  const results = sorted.filter(
    (c) =>
      (filter === "All" || c.group === filter) &&
      (!q || `${c.title} ${c.issuer ?? ""} ${c.group}`.toLowerCase().includes(q))
  );
  const grouped = filter === "All" && !q;
  const count = (g: Filter) => (g === "All" ? certifications.length : certifications.filter((c) => c.group === g).length);
  const reset = () => { setFilter("All"); setQuery(""); };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[var(--bg)] text-[var(--text)] transition-colors duration-300">
      {/* Same floating navbar as the home page */}
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-12 pt-28 pb-12 lg:pt-32 lg:pb-16">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.8, ease: EASE }}
          className="font-display font-bold tracking-tight text-[var(--heading)] text-4xl sm:text-6xl lg:text-7xl leading-[1.05] max-w-[16ch]"
        >
          {certifications.length} certifications.
        </motion.h1>
        <p className="mt-5 max-w-xl text-[var(--text)]">
          Courses from universities and companies like Stanford, IBM, Google and the University of Michigan, all completed on Coursera.
        </p>

        {/* Search + filters */}
        <div className="sticky top-[84px] z-40 mt-10 -mx-4 px-4 py-3 sm:mx-0 sm:px-0 bg-[var(--bg)]/90 backdrop-blur-md">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <label className="relative flex-1 lg:max-w-sm">
              <span className="sr-only">Search certificates</span>
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by course or school"
                className="w-full h-11 appearance-none [&::-webkit-search-cancel-button]:hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-10 pr-10 text-base text-[var(--heading)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/30"
              />
              {query && (
                <button onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 w-8 grid place-items-center rounded-lg text-[var(--text-muted)] hover:text-[var(--heading)]">
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
            <div className="flex gap-2 overflow-x-auto pb-1 -mb-1" role="group" aria-label="Filter by subject">
              {(["All", ...CERT_GROUPS] as Filter[]).map((g) => (
                <button
                  key={g}
                  onClick={() => setFilter(g)}
                  aria-pressed={filter === g}
                  className={`flex-none h-10 px-4 rounded-full border text-sm font-medium whitespace-nowrap transition-colors ${
                    filter === g
                      ? "bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent)]"
                      : "border-[var(--border)] text-[var(--text)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {g} <span className={filter === g ? "opacity-80" : "text-[var(--text-muted)]"}>{count(g)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-6 mb-6 text-[13px] text-[var(--text-muted)]" aria-live="polite">
          {grouped ? `All ${results.length} certificates, newest first` : `${results.length} of ${certifications.length} certificates`}
        </p>

        {results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-10 text-center">
            <p className="font-display text-xl font-bold text-[var(--heading)]">No certificates match that.</p>
            <button onClick={reset} className="mt-3 text-sm font-semibold text-[var(--accent)] underline underline-offset-4">Clear search and filters</button>
          </div>
        ) : grouped ? (
          <div className="space-y-14">
            {CERT_GROUPS.map((g) => {
              const list = results.filter((c) => c.group === g);
              return (
                <section key={g}>
                  <h2 className="mb-5 font-display text-2xl font-bold tracking-tight text-[var(--heading)]">
                    {g} <span className="ml-1 text-base font-medium text-[var(--text-muted)]">{list.length}</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {list.map((c) => <div key={c.url} className="flex"><CertCard c={c} /></div>)}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {results.map((c) => <div key={c.url} className="flex"><CertCard c={c} /></div>)}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
