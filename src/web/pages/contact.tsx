import { useState } from "react";
import Layout from "@/components/Layout";
import NewsletterSignup from "@/components/NewsletterSignup";
import { api } from "@/lib/api";

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const inputStyle = {
    background: '#0d0d0d',
    border: '1px solid #2a2a2a',
    color: '#e8e0d0',
    fontFamily: 'Source Serif 4, Georgia, serif',
    fontSize: '0.95rem',
    padding: '0.85rem 1rem',
    outline: 'none',
    width: '100%',
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('loading');
    try {
      await api.contact(name, email, message);
      setState('success');
    } catch {
      setState('error');
    }
  };

  return (
    <Layout>
      {/* Header */}
      <section style={{ borderBottom: '1px solid #2a2a2a', padding: '5rem 0 4rem' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#c9a84c', marginBottom: '1rem' }}>
            Contact
          </div>
          <h1 style={{
            fontFamily: 'Playfair Display, Georgia, serif',
            fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
            fontWeight: 400,
            color: '#e8e0d0',
            lineHeight: 1.15,
            marginBottom: '1rem',
          }}>
            Get in touch
          </h1>
          <p style={{ fontFamily: 'Source Serif 4, Georgia, serif', fontSize: '1rem', color: '#8a8070', lineHeight: 1.7, maxWidth: '480px' }}>
            For correspondence, commissions, readings, or simply a note about something you read — I do read every message.
          </p>
        </div>
      </section>

      {/* Form + Newsletter */}
      <section>
        <div className="max-w-6xl mx-auto px-6 py-16">
          <div className="grid md:grid-cols-2 gap-16">
            {/* Contact form */}
            <div>
              <div className="flex items-center gap-3 mb-8">
                <span className="gold-divider" />
                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8a8070' }}>
                  Send a message
                </span>
              </div>

              {state === 'success' ? (
                <div style={{ background: '#111111', border: '1px solid #c9a84c55', padding: '2.5rem', textAlign: 'center' }}>
                  <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1.3rem', color: '#c9a84c', marginBottom: '0.5rem', fontStyle: 'italic' }}>
                    Message received.
                  </div>
                  <div style={{ fontFamily: 'Source Serif 4, Georgia, serif', fontSize: '0.95rem', color: '#8a8070' }}>
                    Thank you for writing. I'll be in touch.
                  </div>
                </div>
              ) : (
                <form onSubmit={submit} className="flex flex-col gap-4">
                  <div>
                    <label style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8a8070', display: 'block', marginBottom: '0.5rem' }}>
                      Name
                    </label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} required style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8a8070', display: 'block', marginBottom: '0.5rem' }}>
                      Email
                    </label>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8a8070', display: 'block', marginBottom: '0.5rem' }}>
                      Message
                    </label>
                    <textarea
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      required
                      rows={7}
                      style={{ ...inputStyle, resize: 'vertical' }}
                    />
                  </div>
                  {state === 'error' && (
                    <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.7rem', color: '#c97a4c' }}>
                      Something went wrong. Please try again.
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={state === 'loading'}
                    style={{
                      background: '#c9a84c',
                      color: '#080808',
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '0.72rem',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      padding: '0.9rem 2rem',
                      border: 'none',
                      cursor: 'pointer',
                      alignSelf: 'flex-start',
                      opacity: state === 'loading' ? 0.6 : 1,
                      transition: 'opacity 0.2s',
                    }}
                  >
                    {state === 'loading' ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>

            {/* Newsletter */}
            <div>
              <div className="flex items-center gap-3 mb-8">
                <span className="gold-divider" />
                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8a8070' }}>
                  Newsletter
                </span>
              </div>
              <NewsletterSignup />
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
