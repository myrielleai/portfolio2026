import { ArrowUpRight } from "lucide-react";
import { certifications, sortKey, type Cert } from "../data/certifications";

// Certifications: four highlights as cards, then everything else grouped by subject.

export function CertCard({ c }: { c: Cert }) {
  return (
    <div className="flex flex-1 flex-col rounded-[22px] border border-[var(--border)] bg-[var(--surface-muted)] p-3">
      <div className="rounded-[14px] bg-[var(--surface)] p-5 shadow-[0_2px_10px_rgba(20,18,40,0.06)] min-h-[170px] flex flex-1 flex-col">
        <span className="text-[13px] font-semibold text-[var(--accent)]">{c.issuer || "Coursera"}</span>
        <span className="mt-2 font-display text-lg font-bold leading-snug tracking-tight text-[var(--heading)]">{c.title}</span>
        {c.date && <span className="mt-auto pt-4 text-[13px] text-[var(--text-muted)]">{c.date}</span>}
      </div>
    </div>
  );
}

export default function Certifications() {
  const featured = certifications.filter((c) => c.featured).sort((a, b) => sortKey(b) - sortKey(a));
  const openAll = () => {
    // so the browser's back button lands on this section again
    try { sessionStorage.setItem("return-to", "certificates-cta"); } catch { /* no storage */ }
    window.history.pushState({}, "", "/certificates");
  };

  return (
    <section id="certifications" className="w-full bg-[var(--bg)] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-32">
        <h2 className="reveal mb-12 lg:mb-16 font-display font-bold tracking-tight text-[var(--heading)] text-3xl sm:text-5xl lg:text-6xl leading-[1.12] max-w-[20ch]">
          <span className="tabular-nums">{certifications.length}</span> certifications, from Stanford, IBM, Google and more.
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featured.map((c) => <div key={c.url} className="reveal flex"><CertCard c={c} /></div>)}
        </div>

        <div className="mt-16 flex justify-center sm:mt-20">
          <button
            id="certificates-cta"
            onClick={openAll}
            className="group inline-flex cursor-pointer items-center gap-3 rounded-full bg-[var(--accent)] px-8 py-4 font-mono text-xs font-semibold tracking-widest text-[var(--on-accent)] shadow-[0_12px_30px_-10px_var(--accent)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_var(--accent)]"
          >
            VIEW ALL CERTIFICATES
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
