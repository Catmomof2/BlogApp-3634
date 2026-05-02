import { useState } from "react";
import { api } from "@/lib/api";

export default function NewsletterSignup({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('loading');
    try {
      await api.subscribe(email, name);
      setState('success');
    } catch {
      setState('error');
      setErrorMsg('You\'re already subscribed, or something went wrong.');
    }
  };

  if (state === 'success') {
    return (
      <div style={{
        background: '#111111',
        border: '1px solid #c9a84c55',
        padding: compact ? '1.5rem' : '2.5rem',
        textAlign: 'center',
      }}>
        <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1.2rem', color: '#c9a84c', marginBottom: '0.5rem', fontStyle: 'italic' }}>
          You're in.
        </div>
        <div style={{ fontFamily: 'Source Serif 4, Georgia, serif', fontSize: '0.9rem', color: '#8a8070' }}>
          New essays and stories will find their way to you.
        </div>
      </div>
    );
  }

  return (
    <div style={{
      background: '#111111',
      border: '1px solid #2a2a2a',
      padding: compact ? '1.5rem' : '3rem',
    }}>
      {!compact && (
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#c9a84c', marginBottom: '1rem' }}>
            Newsletter
          </div>
          <h3 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1.6rem', color: '#e8e0d0', marginBottom: '0.75rem', lineHeight: 1.3 }}>
            New writing, when it's ready.
          </h3>
          <p style={{ fontFamily: 'Source Serif 4, Georgia, serif', fontSize: '0.95rem', color: '#8a8070', lineHeight: 1.7 }}>
            No schedule. No noise. Just a quiet note when something new arrives — an essay, a story, a thought worth sharing.
          </p>
        </div>
      )}
      {compact && (
        <h4 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1.1rem', color: '#e8e0d0', marginBottom: '1rem', fontStyle: 'italic' }}>
          Get new writing in your inbox
        </h4>
      )}
      <form onSubmit={submit} className="flex flex-col gap-3">
        {!compact && (
          <input
            type="text"
            placeholder="Your name (optional)"
            value={name}
            onChange={e => setName(e.target.value)}
            style={{
              background: '#0d0d0d',
              border: '1px solid #2a2a2a',
              color: '#e8e0d0',
              fontFamily: 'Source Serif 4, Georgia, serif',
              fontSize: '0.95rem',
              padding: '0.75rem 1rem',
              outline: 'none',
              width: '100%',
            }}
          />
        )}
        <div className="flex gap-2">
          <input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={{
              background: '#0d0d0d',
              border: '1px solid #2a2a2a',
              color: '#e8e0d0',
              fontFamily: 'Source Serif 4, Georgia, serif',
              fontSize: '0.95rem',
              padding: '0.75rem 1rem',
              outline: 'none',
              flex: 1,
            }}
          />
          <button
            type="submit"
            disabled={state === 'loading'}
            style={{
              background: '#c9a84c',
              color: '#080808',
              fontFamily: 'DM Mono, monospace',
              fontSize: '0.7rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              padding: '0.75rem 1.25rem',
              border: 'none',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'opacity 0.2s',
              opacity: state === 'loading' ? 0.6 : 1,
            }}
          >
            {state === 'loading' ? '...' : 'Subscribe'}
          </button>
        </div>
        {state === 'error' && (
          <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.7rem', color: '#c97a4c' }}>
            {errorMsg}
          </div>
        )}
      </form>
    </div>
  );
}
