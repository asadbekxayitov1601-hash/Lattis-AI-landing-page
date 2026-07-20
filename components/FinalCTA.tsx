import WaitlistForm from "./WaitlistForm";

/**
 * FinalCTA — server component; the only client code is the embedded
 * WaitlistForm (large variant).
 */
export default function FinalCTA() {
  return (
    <section className="container-page py-24 md:py-32">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Early access</p>
        <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight text-white md:text-5xl">
          Own your inference.
        </h2>
        <p className="mt-5 text-base leading-relaxed text-slate-soft">
          Join the waitlist and be first to run large models on hardware you
          already trust.
        </p>
        <div className="mt-10">
          <WaitlistForm />
        </div>
      </div>

      <p className="mt-24 text-center font-mono text-xs text-slate-dim">
        © {new Date().getFullYear()} Lattis AI
      </p>
    </section>
  );
}
