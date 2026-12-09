import { useRef } from "react";
import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { portfolioData } from "../data/portfolioData";


interface WordProps {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}

function Word({ children, progress, range }: WordProps) {
  // Function form keeps this on the JS side (range form gets handed to the native scroll timeline)
  const opacity = useTransform(progress, (v) => {
    const t = Math.min(1, Math.max(0, (v - range[0]) / (range[1] - range[0])));
    return 0.18 + t * 0.82;
  });
  const filter = useTransform(progress, (v) => {
    const t = Math.min(1, Math.max(0, (v - range[0]) / (range[1] - range[0])));
    return `blur(${((1 - t) * 6).toFixed(2)}px)`;
  });
  
  // Clean punctuation to match the word "intention" precisely
  const isPurple = children.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "") === "intention";

  
  return (
    <span className="relative inline-block mx-[0.2em] my-[0.08em]">
      <motion.span
        style={{ opacity, filter, color: isPurple ? "var(--accent)" : "var(--heading)" }}
        className="inline-block select-none font-display font-bold tracking-tight"
      >
        {children}
      </motion.span>
    </span>
  );
}

// The full-screen statement after the introduction: it stays pinned while each word comes into
// focus as you scroll, ending on "intention." in the accent colour.
function ScrollStatement() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const text =
    "I design and develop digital experiences where logic and emotion work together. My approach blends clean systems and human-centered interaction to create products that feel immersive and memorable. I believe great design is more than functionality — it’s atmosphere, movement, clarity, and emotion crafted with intention.";

  const words = text.split(" ");
  const totalWords = words.length;

  return (
    <div
      ref={containerRef}
      className="relative h-[180vh] w-full bg-[var(--bg)] border-b border-[var(--border)] transition-colors duration-300"
    >
      <div className="sticky top-0 h-screen w-full flex items-center justify-center px-6 lg:px-16 overflow-hidden">
        {/* (a soft radial gradient rather than a blur filter: same glow, but the browser doesn't re-blur it
            on every frame while the words light up) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[760px] h-[760px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(180,83,42,0.1)_0%,rgba(180,83,42,0.06)_35%,rgba(180,83,42,0)_70%)]" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold font-display leading-[1.35] tracking-tight text-center">
            {words.map((word, i) => (
              <Word
                key={i}
                progress={scrollYProgress}
                range={[i / totalWords, (i + 1) / totalWords]}
              >
                {word}
              </Word>
            ))}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <div id="about">
    <section className="w-full bg-[var(--bg)] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-24 lg:pt-36">
        <h2 className="reveal font-display font-bold tracking-tight text-[var(--heading)] text-3xl sm:text-5xl lg:text-6xl leading-[1.12]">
          Hey! I'm {portfolioData.name}.
        </h2>
      </div>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-12 lg:pt-16 pb-24 lg:pb-36 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
        {/* Portrait */}
        <figure className="lg:col-span-5 m-0 reveal">
          <div className="rounded-[28px] border border-[var(--border)] bg-[var(--surface-muted)] p-3.5 max-w-md mx-auto lg:mx-0">
            <div className="relative overflow-hidden rounded-[18px] aspect-[4/5] bg-[var(--surface)]">
              <img
                src="/about.webp"
                alt={portfolioData.name}
                loading="lazy"
                decoding="async"
                width={320}
                height={400}
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.03]"
              />
            </div>
          </div>
        </figure>

        {/* Introduction + statement */}
        <div className="lg:col-span-7">
          <div className="space-y-5 max-w-xl text-base sm:text-lg lg:text-xl leading-relaxed text-[var(--text-muted)]">
            <p className="reveal">
              I'm a <strong className="text-[var(--heading)] font-semibold">Developer and Designer</strong> building toward the future of intelligent digital experiences. I specialize in <strong className="text-[var(--heading)] font-semibold">AI engineering and model training</strong>, from annotating datasets to training and deploying models, backed by a full-stack development practice that turns them into real products.
            </p>
            <p className="reveal">
              I also bring a background in architecture and design, which fundamentally shapes how I approach user interaction and visual storytelling.
            </p>
            <p className="reveal">
              My focus right now is creating digital experiences that seamlessly merge intelligent systems with intentional, thoughtful design.
            </p>
          </div>

        </div>
      </div>
    </section>
    <ScrollStatement />
    </div>
  );
}
