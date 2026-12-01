import { useState } from "react";
import { portfolioData } from "../data/portfolioData";

// Contact form that sends through Formspree (https://formspree.io).
// Put your form's ID (the part after /f/ in its endpoint) in VITE_FORMSPREE_ID — in a .env file
// locally and in the Vercel project's environment variables — or straight into FALLBACK_ID below.
const FALLBACK_ID = "";
// accepts just the ID ("abcdwxyz") or the whole endpoint pasted in ("https://formspree.io/f/abcdwxyz")
const FORM_ID = ((import.meta.env.VITE_FORMSPREE_ID as string | undefined) || FALLBACK_ID)
  .trim()
  .replace(/^["']|["']$/g, "")
  .replace(/^.*\/f\//, "")
  .replace(/\/+$/, "");
const ENDPOINT = FORM_ID ? `https://formspree.io/f/${FORM_ID}` : undefined;

type Status = "idle" | "sending" | "sent" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const { email } = portfolioData;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!FORM_ID) {
      setStatus("error");
      setError(`The form isn't connected yet. Please email me at ${email}.`);
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const res = await fetch(ENDPOINT!, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        setStatus("sent");
        form.reset();
      } else {
        const data = await res.json().catch(() => null);
        const msg = data?.errors?.map((x: { message: string }) => x.message).join(", ");
        setStatus("error");
        setError(msg || `Something went wrong. Please try again, or email me at ${email}.`);
      }
    } catch (err) {
      // The request never got out (often an ad blocker or privacy shield blocking formspree.io).
      // Fall back to a plain form post: the browser sends it as a normal page visit and shows
      // Formspree's confirmation page, which most blockers let through.
      console.warn("Formspree request failed, sending as a normal form post instead:", err);
      form.submit();
    }
  };

  const field =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-base text-[var(--heading)] placeholder:text-[var(--text-muted)] outline-none transition-colors focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/30";
  const label = "block mb-1.5 text-[13px] font-medium text-[var(--text)]";

  if (status === "sent") {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur p-6 sm:p-8" role="status">
        <p className="font-display text-2xl font-bold tracking-tight text-[var(--heading)]">Thank you, your message is on its way.</p>
        <p className="mt-2 text-[var(--text)]">I'll get back to you at the email you left.</p>
        <button onClick={() => setStatus("idle")} className="mt-5 text-sm font-semibold text-[var(--accent)] underline underline-offset-4">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} action={ENDPOINT} method="POST" className="grid grid-cols-1 sm:grid-cols-2 gap-4" noValidate={false}>
      <input type="hidden" name="_subject" value="New message from your portfolio" />
      {/* honeypot: bots fill this, people never see it */}
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div>
        <label htmlFor="cf-name" className={label}>Name</label>
        <input id="cf-name" name="name" required autoComplete="name" className={field} placeholder="Your name" />
      </div>
      <div>
        <label htmlFor="cf-email" className={label}>Email</label>
        <input id="cf-email" name="email" type="email" required autoComplete="email" className={field} placeholder="you@example.com" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="cf-message" className={label}>Message</label>
        <textarea id="cf-message" name="message" required rows={4} className={`${field} resize-y min-h-[120px]`} placeholder="Tell me about your project" />
      </div>
      <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="group inline-flex items-center gap-2.5 h-12 pl-5 pr-3 rounded-xl bg-[#18171f] text-white text-[15px] font-medium border border-white/10 hover:-translate-y-px transition-transform disabled:opacity-60 disabled:translate-y-0"
        >
          {status === "sending" ? "Sending…" : "Send message"}
          <span className="w-[18px] h-[18px] rounded-full grid place-items-center bg-white/20 transition-transform duration-300 group-hover:translate-x-0.5">
            <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><path d="M3 1.5 5.5 4 3 6.5" stroke="currentColor" fill="none" strokeWidth="1.3" /></svg>
          </span>
        </button>
        {status === "error" && <p className="text-sm text-[#e5484d]" role="alert">{error}</p>}
      </div>
    </form>
  );
}
