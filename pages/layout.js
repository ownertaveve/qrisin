import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

export default function Layout({ children }) {
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

  // Load saved theme preference on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    
    if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
      document.documentElement.setAttribute("data-theme", "dark");
      setDarkMode(true);
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      setDarkMode(false);
    }
  }, []);

  const toggleTheme = () => {
    if (darkMode) {
      document.documentElement.setAttribute("data-theme", "light");
      localStorage.setItem("theme", "light");
      setDarkMode(false);
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("theme", "dark");
      setDarkMode(true);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      {/* NAVBAR */}
      <nav className="custom-navbar">
        <div className="app-container">
          <div className="nav-wrapper">
            {/* BRAND LOGO */}
            <Link href="/" style={{ textDecoration: "none" }}>
              <div className="brand-logo">
                <div className="brand-badge-icon">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="3" width="7" height="7" rx="1.5" />
                    <rect x="14" y="3" width="7" height="7" rx="1.5" />
                    <rect x="14" y="14" width="7" height="7" rx="1.5" />
                    <rect x="3" y="14" width="7" height="7" rx="1.5" />
                    <path d="M7 7h.01" />
                    <path d="M17 7h.01" />
                    <path d="M7 17h.01" />
                    <path d="M17 17h.01" />
                  </svg>
                </div>
                <span>
                  <span className="brand-text-highlight">QRIS</span>in
                </span>
                <span
                  style={{
                    fontSize: "0.65rem",
                    fontWeight: 700,
                    padding: "0.15rem 0.45rem",
                    borderRadius: "4px",
                    background: "var(--primary-light)",
                    color: "var(--primary)",
                    marginLeft: "2px",
                  }}
                >
                  PRO
                </span>
              </div>
            </Link>

            {/* DESKTOP NAV LINKS */}
            <div className="nav-links nav-links-desktop">
              <Link
                href="/"
                className={`nav-link-item ${router.pathname === "/" ? "active" : ""}`}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                Generator
              </Link>
              <Link
                href="/docs"
                className={`nav-link-item ${router.pathname === "/docs" ? "active" : ""}`}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
                  <path d="M6 6h10" />
                  <path d="M6 10h10" />
                  <path d="M6 14h6" />
                </svg>
                API Docs & Tester
              </Link>

              <button
                className="theme-toggle-btn"
                onClick={toggleTheme}
                title={darkMode ? "Beralih ke Light Mode" : "Beralih ke Dark Mode"}
                aria-label="Toggle Theme"
              >
                {darkMode ? (
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2" />
                    <path d="M12 20v2" />
                    <path d="m4.93 4.93 1.41 1.41" />
                    <path d="m17.66 17.66 1.41 1.41" />
                    <path d="M2 12h2" />
                    <path d="M20 12h2" />
                    <path d="m6.34 17.66-1.41 1.41" />
                    <path d="m19.07 4.93-1.41 1.41" />
                  </svg>
                ) : (
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                  </svg>
                )}
              </button>

              <a
                href="https://github.com/ownertaveve/qrisin"
                target="_blank"
                rel="noreferrer"
                className="nav-cta-btn"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
                GitHub Star
              </a>
            </div>

            {/* MOBILE HAMBURGER & THEME */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }} className="d-lg-none">
              <button
                className="theme-toggle-btn"
                onClick={toggleTheme}
                aria-label="Toggle Theme"
              >
                {darkMode ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2">
                    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                  </svg>
                )}
              </button>
              <button
                className="mobile-toggle-btn"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Open Navigation"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  {mobileMenuOpen ? (
                    <path d="M18 6 6 18M6 6l12 12" />
                  ) : (
                    <path d="M4 12h16M4 6h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>

          {/* MOBILE DROPDOWN */}
          {mobileMenuOpen && (
            <div
              style={{
                marginTop: "1rem",
                padding: "1rem 0",
                borderTop: "1px solid var(--border-subtle)",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`nav-link-item ${router.pathname === "/" ? "active" : ""}`}
                style={{ width: "100%" }}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                Generator QRIS
              </Link>
              <Link
                href="/docs"
                onClick={() => setMobileMenuOpen(false)}
                className={`nav-link-item ${router.pathname === "/docs" ? "active" : ""}`}
                style={{ width: "100%" }}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
                  <path d="M6 6h10" />
                  <path d="M6 10h10" />
                  <path d="M6 14h6" />
                </svg>
                API Dokumentasi & Playground
              </Link>
              <a
                href="https://github.com/ownertaveve/qrisin"
                target="_blank"
                rel="noreferrer"
                className="nav-cta-btn"
                style={{ justifyContent: "center", marginTop: "0.5rem" }}
              >
                GitHub Repository
              </a>
            </div>
          )}
        </div>
      </nav>

      {/* MAIN BODY CONTENT */}
      <main style={{ flex: "1 0 auto", padding: "2.5rem 0" }}>
        <div className="app-container">{children}</div>
      </main>

      {/* FOOTER */}
      <footer className="custom-footer">
        <div className="app-container">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1.5rem",
              paddingBottom: "1.5rem",
            }}
          >
            <div>
              <div className="brand-logo" style={{ fontSize: "1.25rem", marginBottom: "0.4rem" }}>
                <span className="brand-text-highlight">QRIS</span>in
              </div>
              <p style={{ fontSize: "0.88rem", maxWidth: "420px" }}>
                Solusi generator QRIS Dinamis & API gratis untuk merchant, developer e-commerce, kasir online, dan bot otomatis di Indonesia.
              </p>
            </div>

            <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
              <Link href="/" style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: "0.9rem", fontWeight: 500 }}>
                Generator
              </Link>
              <Link href="/docs" style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: "0.9rem", fontWeight: 500 }}>
                Dokumentasi API
              </Link>
              <a
                href="https://github.com/ownertaveve/qrisin"
                target="_blank"
                rel="noreferrer"
                style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: "0.9rem", fontWeight: 500 }}
              >
                GitHub
              </a>
            </div>
          </div>

          <div
            style={{
              borderTop: "1px solid var(--border-subtle)",
              paddingTop: "1.5rem",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "0.82rem",
              color: "var(--text-muted)",
              gap: "0.5rem",
            }}
          >
            <div>
              © {new Date().getFullYear()} <strong>QRISin</strong>. Developed with ❤️ by{" "}
              <a
                href="https://github.com/ownertaveve"
                target="_blank"
                rel="noreferrer"
                style={{ color: "var(--primary)", fontWeight: 600, textDecoration: "none" }}
              >
                ownertaveve
              </a>
            </div>
            <div>
              Standar EMVCo &amp; ASPI QRIS • 100% Client-Side Privacy
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
