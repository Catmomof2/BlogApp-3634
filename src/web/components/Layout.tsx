import { Link, useLocation } from "wouter";
import { useState } from "react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/essays", label: "Essays" },
  { href: "/stories", label: "Stories" },
  { href: "/poems", label: "Poems" },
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

      {/* ── FIX 5: Expanded footer with grouped navigation ── */}
      <footer style={{ borderTop: '1px solid #2a2a2a', padding: '3.5rem 0 2rem' }}>
        <div className="max-w-6xl mx-auto px-6">
          {/* Top row: brand + nav groups */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-10">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1.1rem', color: '#e8e0d0', fontStyle: 'italic', marginBottom: '0.5rem' }}>
                Amanda Hines
              </div>
              <div style={{ fontFamily: 'Source Serif 4, Georgia, serif', fontSize: '0.85rem', color: '#4a4040', lineHeight: 1.65, maxWidth: '200px' }}>
                Essays & short fiction exploring the texture of ordinary life.
              </div>
            </div>

            {/* Read */}
            <div>
              <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#c9a84c', marginBottom: '1rem' }}>
                Read
              </div>
              {[
                { href: '/essays', label: 'Essays' },
                { href: '/stories', label: 'Short Stories' },
                { href: '/poems', label: 'Poems' },
              ].map(l => (
                <Link key={l.href} href={l.href}>
                  <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.68rem', letterSpacing: '0.06em', color: '#5a5050', marginBottom: '0.6rem', cursor: 'pointer', transition: 'color 0.2s' }}
                    className="hover:text-[#c9a84c]">
                    {l.label}
                  </div>
                </Link>
              ))}
            </div>

            {/* About */}
            <div>
              <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#c9a84c', marginBottom: '1rem' }}>
                About
              </div>
              {[
                { href: '/about', label: 'About Amanda' },
                { href: '/contact', label: 'Contact' },
              ].map(l => (
                <Link key={l.href} href={l.href}>
                  <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.68rem', letterSpacing: '0.06em', color: '#5a5050', marginBottom: '0.6rem', cursor: 'pointer', transition: 'color 0.2s' }}
                    className="hover:text-[#c9a84c]">
                    {l.label}
                  </div>
                </Link>
              ))}
            </div>

            {/* Stay in touch */}
            <div>
              <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#c9a84c', marginBottom: '1rem' }}>
                Stay in touch
              </div>
              <Link href="/contact">
                <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.68rem', letterSpacing: '0.06em', color: '#5a5050', marginBottom: '0.6rem', cursor: 'pointer' }}
                  className="hover:text-[#c9a84c]">
                  Newsletter
                </div>
              </Link>
              <Link href="/contact">
                <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.68rem', letterSpacing: '0.06em', color: '#5a5050', cursor: 'pointer' }}
                  className="hover:text-[#c9a84c]">
                  Send a Message
                </div>
              </Link>
            </div>
          </div>

          {/* Bottom bar */}
          <div style={{ borderTop: '1px solid #1a1a1a', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', letterSpacing: '0.08em', color: '#3a3030' }}>
                © {new Date().getFullYear()} Amanda Hines — All rights reserved
              </div>
              <div className="flex gap-5">
                {navLinks.map(l => (
                  <Link key={l.href} href={l.href}>
                    <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#3a3030', cursor: 'pointer' }}
                      className="hover:text-[#5a5050]">
                      {l.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
