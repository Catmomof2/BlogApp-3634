import Layout from "@/components/Layout";
import { Link } from "wouter";
import NewsletterSignup from "@/components/NewsletterSignup";

export default function AboutPage() {
  return (
    <Layout>
      {/* Header */}
      <section style={{ borderBottom: '1px solid #2a2a2a', padding: '5rem 0 4rem' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#c9a84c', marginBottom: '1rem' }}>
            About
          </div>
          <h1 style={{
            fontFamily: 'Playfair Display, Georgia, serif',
            fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
            fontWeight: 400,
            color: '#e8e0d0',
            lineHeight: 1.15,
          }}>
            Amanda Hines
          </h1>
        </div>
      </section>

      {/* Bio */}
      <section>
        <div className="max-w-6xl mx-auto px-6 py-16">
          <div className="grid md:grid-cols-5 gap-16">
            {/* Portrait placeholder */}
            <div className="md:col-span-2">
              <div style={{
                border: '1px solid #2a2a2a',
                aspectRatio: '3/4',
                overflow: 'hidden',
                position: 'relative',
              }}>
                <img
                  src="/author.png"
                  alt="Amanda Hines"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center top',
                    display: 'block',
                    filter: 'grayscale(20%) contrast(1.05)',
                  }}
                />
                {/* Subtle dark vignette overlay */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to bottom, transparent 60%, #080808cc 100%)',
                  pointerEvents: 'none',
                }} />
              </div>
            </div>

            {/* Text */}
            <div className="md:col-span-3">
              <div className="prose-dark">
                <p style={{ fontSize: '1.15rem', lineHeight: 1.85, marginBottom: '1.5rem', color: '#d4c9b0' }}>
                  I'm a writer living somewhere between the noise and the quiet. I write essays about the things that don't announce themselves — the ordinary moments that turn out to matter, the silences that hold more weight than the words around them.
                </p>
                <p style={{ fontSize: '1.05rem', lineHeight: 1.85, marginBottom: '1.5rem', color: '#8a8070' }}>
                  My short stories tend to find the people nobody notices — the last tenant who refuses to leave, the friends who meet at 3 a.m. for reasons they don't name. I'm interested in the gap between what people say and what they mean, and in the lives that unfold in that gap.
                </p>
                <p style={{ fontSize: '1.05rem', lineHeight: 1.85, marginBottom: '1.5rem', color: '#8a8070' }}>
                  I write slowly and take the work seriously. I believe in sentences that earn their place, in the paragraph that makes you set the book down for a moment, in the kind of reading that stays with you after the page is turned.
                </p>
                <p style={{ fontSize: '1.05rem', lineHeight: 1.85, color: '#8a8070' }}>
                  This site is where the writing lives. Essays come when they're ready. Stories arrive when they have something to say. There is no schedule, only the work.
                </p>
              </div>

              <div style={{ marginTop: '3rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                <Link href="/essays">
                  <span style={{
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '0.72rem',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: '#c9a84c',
                    borderBottom: '1px solid #c9a84c',
                    paddingBottom: '2px',
                    cursor: 'pointer',
                  }}>
                    Read the Essays →
                  </span>
                </Link>
                <Link href="/stories">
                  <span style={{
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '0.72rem',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: '#8b6bb1',
                    borderBottom: '1px solid #8b6bb155',
                    paddingBottom: '2px',
                    cursor: 'pointer',
                  }}>
                    Read the Stories →
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quote */}
      <section style={{ borderTop: '1px solid #2a2a2a', borderBottom: '1px solid #2a2a2a', padding: '4rem 0' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mx-auto text-center">
            <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: 'clamp(1.3rem, 3vw, 1.8rem)', fontStyle: 'italic', color: '#c9a84c', lineHeight: 1.6 }}>
              "The only thing worth writing about is what it feels like to be a person — the particular texture of any given life, examined without flinching."
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section style={{ padding: '5rem 0' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-xl mx-auto">
            <NewsletterSignup />
          </div>
        </div>
      </section>
    </Layout>
  );
}
