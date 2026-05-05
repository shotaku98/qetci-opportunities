export function Hero({
  eyebrow,
  title,
  highlight,
  trailing,
  description,
  count,
  countLabel,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  trailing?: string;
  description: string;
  count: number;
  countLabel: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-brand-line">
      <div className="relative mx-auto max-w-6xl px-6 py-20 md:py-28">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-brand-mute backdrop-blur">
          <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-brand-green" />
          {eyebrow}
        </span>
        <h1 className="mt-6 max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-white md:text-5xl">
          {title}{" "}
          {highlight ? (
            <span className="bg-gradient-to-r from-brand-blue via-white to-brand-green bg-clip-text text-transparent">
              {highlight}
            </span>
          ) : null}
          {trailing ? <span> {trailing}</span> : null}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-brand-ink/80 md:text-lg">
          {description}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-brand-mute">
          <span className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-brand-orange" />
            {count} {countLabel}
          </span>
          <span className="opacity-70">Updated regularly · Maintained by QETCI</span>
        </div>
      </div>
    </section>
  );
}
