const NAV_TABS = [
  { label: "Overview", href: "#overview" },
  { label: "Run Demo", href: "#demo" },
  { label: "Systems", href: "#systems" },
  { label: "Innovation Lab", href: "#innovation-lab" },
  { label: "Launch", href: "#launch" },
  { label: "Direction", href: "#direction" },
  { label: "Contact", href: "#contact" },
  // Route links, not in-page anchors , these leave the console homepage.
  { label: "Meet Joseph", href: "/career" },
  { label: "Portfolio", href: "/portfolio/" },
];

interface SystemBarProps {
  onReplayBoot?: () => void;
}

export default function SystemBar({ onReplayBoot }: SystemBarProps) {
  return (
    <header className="system-bar">
      <div className="system-bar__inner container">
        <div className="system-bar__brand mono">
          <img src="/logo-mark.png" alt="Walker & Riley" className="system-bar__logo" />
          CONSOLE
          <span className="status-light" />
        </div>

        <div className="system-bar__chips mono">
          <span>
            Status: <strong>Online</strong>
          </span>
          <span>
            SnapQuote: <strong>Operational</strong>
          </span>
          <span>
            IronBook: <strong>Operational</strong>
          </span>
        </div>

        <nav className="system-bar__nav mono" aria-label="Console sections">
          {NAV_TABS.map((tab) => (
            <a key={tab.href} href={tab.href}>
              {tab.label}
            </a>
          ))}
        </nav>

        {onReplayBoot && (
          <button type="button" className="system-bar__replay mono" onClick={onReplayBoot}>
            Replay boot
          </button>
        )}
      </div>
    </header>
  );
}
