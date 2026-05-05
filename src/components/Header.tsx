"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGE_NAV = [
  { label: "Jobs", href: "/" },
  { label: "Events", href: "/events" },
  { label: "Resources", href: "/resources" },
];

const EXTERNAL_NAV = [
  { label: "About", href: "https://qetci.org/about" },
  { label: "Reach Us", href: "https://qetci.org/contact" },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-brand-line/80 bg-brand-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-2.5">
        <a
          href="https://qetci.org"
          className="flex items-center gap-2.5"
          aria-label="QETCI home"
        >
          <Image
            src="/brand/qetci-logo-white.png"
            alt="QETCI"
            width={96}
            height={24}
            priority
            style={{ height: "auto" }}
            className="h-6 w-auto"
          />
          <span className="hidden border-l border-white/15 pl-2.5 text-[12px] font-medium uppercase tracking-[0.18em] text-brand-mute md:inline">
            Opportunities
          </span>
        </a>

        <nav className="flex items-center gap-1" aria-label="Sections">
          {PAGE_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition ${
                  active
                    ? "bg-white/10 text-white"
                    : "text-brand-mute hover:bg-white/5 hover:text-white"
                }`}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <nav className="hidden items-center gap-5 text-[12px] font-medium text-brand-mute md:flex">
          {EXTERNAL_NAV.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="transition hover:text-white"
              target="_blank"
              rel="noopener noreferrer"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="brand-gradient-bar h-[2px] w-full opacity-80" />
    </header>
  );
}
