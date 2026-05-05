"use client";

import { useState, type ReactNode } from "react";

export type ItemRowMeta = { label: string; value: string };

export type ItemRowProps = {
  id: string;
  title: string;
  org: string;
  location: string;
  chip: { label: string; tone?: "blue" | "orange" | "green" | "neutral" };
  logo_url: string | null;
  url: string;
  blurb: string;
  /** Compact meta shown beside the chip in the collapsed header (e.g. Posted date). */
  headerMeta?: string | null;
  /** Detail rows shown only inside the expanded panel. */
  details: ItemRowMeta[];
  ctaLabel?: string;
  open: boolean;
  onToggle: () => void;
};

const TONE: Record<NonNullable<ItemRowProps["chip"]["tone"]>, string> = {
  blue: "bg-brand-blue/15 text-brand-blue ring-brand-blue/40",
  orange: "bg-brand-orange/15 text-brand-orange ring-brand-orange/40",
  green: "bg-brand-green/15 text-brand-green ring-brand-green/40",
  neutral: "bg-white/10 text-brand-ink/80 ring-white/20",
};

export function ItemRow(props: ItemRowProps) {
  const [logoBroken, setLogoBroken] = useState(false);
  const tone = TONE[props.chip.tone ?? "neutral"];

  return (
    <li className="overflow-hidden rounded-xl border border-brand-line bg-brand-bgRow/70 transition hover:border-white/20">
      <button
        onClick={props.onToggle}
        aria-expanded={props.open}
        className="flex w-full items-start gap-5 px-6 py-5 text-left"
      >
        {/* logo top-left, ~66px (10% bigger than 60) */}
        <div className="mt-0.5 flex h-[66px] w-[66px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-white">
          {props.logo_url && !logoBroken ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={props.logo_url}
              alt={`${props.org} logo`}
              className="h-full w-full object-contain p-1.5"
              onError={() => setLogoBroken(true)}
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="text-[16px] font-semibold text-brand-purple">
              {props.org.slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10.5px] font-medium uppercase tracking-wider ring-1 ring-inset ${tone}`}
            >
              {props.chip.label}
            </span>
            {props.headerMeta ? (
              <span className="text-[11.5px] text-brand-mute">
                {props.headerMeta}
              </span>
            ) : null}
          </div>
          <h3 className="mt-2 text-[17px] font-semibold leading-snug text-white">
            {props.title}
          </h3>
          <p className="mt-1 text-sm text-brand-mute">
            {props.org}
            {props.location ? (
              <span className="opacity-70"> · {props.location}</span>
            ) : null}
          </p>
        </div>
      </button>

      {props.open ? (
        <ExpandPanel {...props} />
      ) : null}
    </li>
  );
}

function ExpandPanel(props: ItemRowProps) {
  return (
    <div className="animate-slideDown border-t border-white/5 px-6 pb-6 pt-5">
      {props.blurb ? (
        <p className="max-w-3xl text-sm leading-relaxed text-brand-ink/85">
          {props.blurb}
        </p>
      ) : null}
      {props.details.length > 0 ? (
        <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-2 text-xs sm:grid-cols-2">
          {props.details.map((d) => (
            <div key={d.label} className="flex gap-2">
              <dt className="text-brand-mute">{d.label}:</dt>
              <dd className="text-brand-ink/90">{d.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <div className="mt-6">
        <a
          href={props.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-2 rounded-md bg-brand-blue px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-blue/90"
        >
          {props.ctaLabel ?? "View original posting"}
          <span aria-hidden>↗</span>
        </a>
      </div>
    </div>
  );
}

export function ItemList({ children }: { children: ReactNode }) {
  return <ul className="mt-8 space-y-3">{children}</ul>;
}
