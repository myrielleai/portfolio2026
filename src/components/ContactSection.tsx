import ContactForm from "./ContactForm";
import { portfolioData } from "../data/portfolioData";

// "Get in touch" on its own: a short invitation on the left, the Formspree form on the right.
export default function ContactSection() {
  const { email } = portfolioData;
  return (
    <section id="get-in-touch" className="w-full bg-[var(--bg)] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-32">
        <div className="rounded-[28px] border border-[var(--border)] bg-[var(--surface-muted)] p-3.5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 rounded-[20px] bg-[var(--surface)] p-6 sm:p-10 lg:p-14 shadow-[0_2px_10px_rgba(20,18,40,0.06)]">
            <div className="lg:col-span-5">
              <h2 className="reveal font-display font-bold tracking-tight text-[var(--heading)] text-3xl sm:text-5xl leading-[1.1]">
                Have a project in mind?
              </h2>
              <p className="reveal mt-5 max-w-md text-[var(--text)] leading-relaxed">
                Tell me what you're building: a website, an AI feature, or both. Send a message here or email me directly.
              </p>
              <a href={`mailto:${email}`} className="reveal mt-8 inline-block font-display text-lg font-semibold text-[var(--heading)] underline decoration-[var(--accent)] decoration-2 underline-offset-[6px] hover:text-[var(--accent)] transition-colors break-all">
                {email}
              </a>
            </div>
            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
