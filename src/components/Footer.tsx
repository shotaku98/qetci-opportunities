export function Footer() {
  return (
    <footer className="border-t border-brand-line bg-brand-bg">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-medium text-white">
              Quantum Education, Training & Career Initiative
            </p>
            <p className="mt-1 text-xs text-brand-mute">
              Accelerating the quantum ecosystem in India.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs text-brand-mute">
            <a className="transition hover:text-white" href="https://qetci.org">
              qetci.org
            </a>
            <a
              className="transition hover:text-white"
              href="https://qetci.org/privacy"
            >
              Privacy
            </a>
            <a
              className="transition hover:text-white"
              href="https://qetci.org/contact"
            >
              Contact
            </a>
          </div>
        </div>
        <div className="brand-gradient-bar mt-8 h-[2px] w-full opacity-60" />
        <p className="mt-4 text-[11px] text-brand-mute/70">
          © {new Date().getFullYear()} QETCI. Job postings are aggregated; ownership and
          eligibility remain with the source organization.
        </p>
      </div>
    </footer>
  );
}
