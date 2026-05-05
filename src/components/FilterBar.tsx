"use client";

export function FilterBar({
  options,
  active,
  onChange,
  title,
  subtitle,
}: {
  options: string[];
  active: string;
  onChange: (next: string) => void;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-white">
          {title}
        </h2>
        <p className="mt-2 text-sm text-brand-mute">{subtitle}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((t) => {
          const isActive = active === t;
          return (
            <button
              key={t}
              onClick={() => onChange(t)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                isActive
                  ? "border-brand-blue bg-brand-blue/20 text-white"
                  : "border-white/10 bg-white/[0.03] text-brand-mute hover:border-white/25 hover:text-white"
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>
    </div>
  );
}
