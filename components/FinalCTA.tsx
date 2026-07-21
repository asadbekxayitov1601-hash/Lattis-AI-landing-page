import WaitlistForm from "./WaitlistForm";

/**
 * FinalCTA — server component; the only client code is the embedded
 * WaitlistForm (large variant).
 */
export default function FinalCTA() {
  return (
    <section
      id="early-access"
      className="container-page scroll-mt-24 py-24 md:py-32"
    >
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
      {/* © line lives in the site Footer now */}
    </section>
  );
}
