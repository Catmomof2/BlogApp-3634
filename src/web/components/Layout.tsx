import { Link, useLocation } from "wouter";
import { useState } from "react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/essays", label: "Essays" },
  { href: "/stories", label: "Stories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#080808', color: '#e8e0d0' }}>
      {/* Nav */}
      <header style={{ borderBottom: '1px solid #2a2a2a' }}>
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          {/* Logo */}
          <Link href="/">
            <div className="cursor-pointer">
              <div className="font-display text-xl" style={{ fontFamily: 'Playfair Display, Georgia, serif', color: '#e8e0d0', letterSpacing: '-0.01em' }}>
                Amanda Hines
              </div>
              <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8a8070' }}>
                Essays & Stories
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map(l => (
              <Link key={l.href} href={l.href}>
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.72rem',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: location === l.href ? '#c9a84c' : '#8a8070',
                  borderBottom: location === l.href ? '1px solid #c9a84c' : '1px solid transparent',
                  paddingBottom: '2px',
                  cursor: 'pointer',
                  transition: 'color 0.2s, border-color 0.2s',
                }}>
                  {l.label}
                </span>
              </Link>
            ))}
            <Link href="/admin">
              <span style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.7rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#c9a84c',
                border: '1px solid #c9a84c55',
                padding: '0.3rem 0.8rem',
                cursor: 'pointer',
              }}>
                Write
              </span>
            </Link>
          </nav>

          {/* Mobile hamburger */}
          <button
            className="md:hidden"
            style={{ color: '#8a8070' }}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg width="22" height="16" viewBox="0 0 22 16" fill="none">
              <line x1="0" y1="1" x2="22" y2="1" stroke="currentColor" strokeWidth="1.5"/>
              <line x1="0" y1="8" x2="22" y2="8" stroke="currentColor" strokeWidth="1.5"/>
              <line x1="0" y1="15" x2="22" y2="15" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div style={{ background: '#111111', borderTop: '1px solid #2a2a2a', padding: '1.5rem 1.5rem' }}>
            {navLinks.map(l => (
              <Link key={l.href} href={l.href}>
                <div
                  onClick={() => setMenuOpen(false)}
                  style={{
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '0.8rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: location === l.href ? '#c9a84c' : '#8a8070',
                    padding: '0.75rem 0',
                    borderBottom: '1px solid #2a2a2a',
                    cursor: 'pointer',
                  }}
                >
                  {l.label}
                </div>
              </Link>
            ))}
            <Link href="/admin">
              <div onClick={() => setMenuOpen(false)} style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.8rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#c9a84c', padding: '0.75rem 0', cursor: 'pointer' }}>
                Admin
              </div>
            </Link>
          </div>
        )}
      </header>

      {/* Main */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid #2a2a2a', padding: '2.5rem 0' }}>
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div style={{ fontFamily: 'Playfair Display, Georgia, serif', color: '#8a8070', fontSize: '0.95rem', fontStyle: 'italic' }}>
            Amanda Hines
          </div>
          <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.1em', color: '#8a8070', textTransform: 'uppercase' }}>
            Essays & Short Stories
          </div>
          <div className="flex gap-6">
            {navLinks.map(l => (
              <Link key={l.href} href={l.href}>
                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#4a4040', cursor: 'pointer' }}>
                  {l.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
