import { useEffect, useState } from "react";
import { Link } from "wouter";
import Layout from "@/components/Layout";
import PostCard from "@/components/PostCard";
import NewsletterSignup from "@/components/NewsletterSignup";
import { api, Post } from "@/lib/api";

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    api.getPosts({ status: 'published' }).then(data => {
      setPosts(data);
      setLoading(false);
    });
  }, [seeded]);

  const handleSeed = async () => {
    await api.seed();
    setSeeded(s => !s);
  };

  const featured = posts[0];
  const essays = posts.filter(p => p.category === 'essay').slice(0, 3);
  const stories = posts.filter(p => p.category === 'story').slice(0, 3);
  const poems = posts.filter(p => p.category === 'poem').slice(0, 4);

  return (
    <Layout>

      {/* ── FIX 1 & 2: Hero — always visible, strong headline + service summary ── */}
      <section style={{ borderBottom: '1px solid #2a2a2a', padding: '6rem 0 5rem' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-3xl animate-fade-in-up">
            <div style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: '0.65rem',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#c9a84c',
              marginBottom: '1.5rem',
            }}>
              Essays & Short Stories by Amanda Hines
            </div>

            {/* ── FIX 2: Unambiguous headline — who, what, why ── */}
            <h1 style={{
              fontFamily: 'Playfair Display, Georgia, serif',
              fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
              fontWeight: 400,
              color: '#e8e0d0',
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              marginBottom: '1.5rem',
            }}>
              Personal essays &<br />
              <em style={{ color: '#c9a84c', fontStyle: 'italic' }}>short fiction</em><br />
              worth sitting with.
            </h1>

            {/* ── FIX 2: Short service summary ── */}
            <p style={{
              fontFamily: 'Source Serif 4, Georgia, serif',
              fontSize: '1.1rem',
              color: '#8a8070',
              lineHeight: 1.75,
              maxWidth: '520px',
              marginBottom: '2rem',
            }}>
              Amanda Hines writes about memory, solitude, and the texture of everyday life —
              and stories about the people we become when no one's watching.
              New writing published regularly.
            </p>

            {/* ── FIX 3: Single primary CTA + secondary ── */}
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/essays">
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.75rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#080808',
                  background: '#c9a84c',
                  padding: '0.75rem 1.75rem',
                  cursor: 'pointer',
                  display: 'inline-block',
                  transition: 'opacity 0.2s',
                }}>
                  Start Reading →
                </span>
              </Link>
              <Link href="/about">
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.72rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#8a8070',
                  borderBottom: '1px solid #2a2a2a',
                  paddingBottom: '2px',
                  cursor: 'pointer',
                }}>
                  About Amanda
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FIX 4: Trust strip — author bio + credential signals ── */}
      <section style={{ background: '#0e0e0e', borderBottom: '1px solid #2a2a2a', padding: '2.5rem 0' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            {/* Photo */}
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              overflow: 'hidden',
              border: '1px solid #2a2a2a',
              flexShrink: 0,
            }}>
              <img
                src="/author.png"
                alt="Amanda Hines"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', filter: 'grayscale(15%)' }}
              />
            </div>
            {/* Bio */}
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1rem', color: '#e8e0d0', marginBottom: '0.35rem' }}>
                Amanda Hines — Writer
              </div>
              <p style={{ fontFamily: 'Source Serif 4, Georgia, serif', fontSize: '0.9rem', color: '#8a8070', lineHeight: 1.65, maxWidth: '600px' }}>
                Published essayist and fiction writer. Writing that explores the quiet moments ordinary life is made of —
                the unfinished letters, the 3 a.m. phone calls, the weight of the things we almost said.
              </p>
            </div>
            {/* Trust signals */}
            <div className="flex flex-wrap md:flex-col gap-3 md:items-end text-right">
              {[
                { label: 'Essays', count: `${posts.filter(p => p.category === 'essay').length || '—'}` },
                { label: 'Stories', count: `${posts.filter(p => p.category === 'story').length || '—'}` },
                { label: 'Poems', count: `${posts.filter(p => p.category === 'poem').length || '—'}` },
              ].map(s => (
                <div key={s.label} style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1.4rem', color: '#c9a84c', fontWeight: 600, lineHeight: 1 }}>{s.count}</div>
                  <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.58rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#4a4040' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Seed button if no posts */}
      {!loading && posts.length === 0 && (
        <div className="max-w-6xl mx-auto px-6 py-16 text-center">
          <p style={{ fontFamily: 'Source Serif 4, Georgia, serif', color: '#8a8070', marginBottom: '1rem' }}>
            No posts yet. Load sample content to see the site in action.
          </p>
          <button
            onClick={handleSeed}
            style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: '0.72rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#c9a84c',
              border: '1px solid #c9a84c',
              padding: '0.6rem 1.5rem',
              background: 'transparent',
              cursor: 'pointer',
            }}
          >
            Load Sample Posts
          </button>
        </div>
      )}

      {/* Featured Post */}
      {featured && (
        <section style={{ borderBottom: '1px solid #2a2a2a' }}>
          <div className="max-w-6xl mx-auto px-6 py-12">
            <div className="flex items-center gap-3 mb-6">
              <span className="gold-divider" />
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8a8070' }}>
                Latest
              </span>
            </div>
            <PostCard post={featured} featured />
          </div>
        </section>
      )}

      {/* Essays + Stories split */}
      {(essays.length > 0 || stories.length > 0) && (
        <section style={{ borderBottom: '1px solid #2a2a2a' }}>
          <div className="max-w-6xl mx-auto px-6 py-16">
            <div className="grid md:grid-cols-2 gap-16">
              {/* Essays */}
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <span className="gold-divider" />
                    <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#c9a84c' }}>
                      Essays
                    </span>
                  </div>
                  <Link href="/essays">
                    <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', letterSpacing: '0.08em', color: '#4a4040', cursor: 'pointer' }}>
                      All →
                    </span>
                  </Link>
                </div>
                <div className="flex flex-col gap-0">
                  {essays.map(post => (
                    <Link href={`/post/${post.slug}`} key={post.id}>
                      <div style={{ padding: '1.25rem 0', borderBottom: '1px solid #1a1a1a', cursor: 'pointer' }} className="group">
                        <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', color: '#4a4040', marginBottom: '0.4rem' }}>
                          {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1.05rem', color: '#e8e0d0', transition: 'color 0.2s', lineHeight: 1.35 }} className="group-hover:text-[#c9a84c]">
                          {post.title}
                        </div>
                        <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', color: '#4a4040', marginTop: '0.35rem' }}>
                          {post.readingTime} min read
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Stories */}
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <span style={{ width: '60px', height: '1px', background: '#8b6bb1', display: 'block' }} />
                    <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8b6bb1' }}>
                      Stories
                    </span>
                  </div>
                  <Link href="/stories">
                    <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', letterSpacing: '0.08em', color: '#4a4040', cursor: 'pointer' }}>
                      All →
                    </span>
                  </Link>
                </div>
                <div className="flex flex-col gap-0">
                  {stories.map(post => (
                    <Link href={`/post/${post.slug}`} key={post.id}>
                      <div style={{ padding: '1.25rem 0', borderBottom: '1px solid #1a1a1a', cursor: 'pointer' }} className="group">
                        <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', color: '#4a4040', marginBottom: '0.4rem' }}>
                          {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1.05rem', color: '#e8e0d0', transition: 'color 0.2s', lineHeight: 1.35 }} className="group-hover:text-[#8b6bb1]">
                          {post.title}
                        </div>
                        <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', color: '#4a4040', marginTop: '0.35rem' }}>
                          {post.readingTime} min read
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Poems section */}
      {poems.length > 0 && (
        <section style={{ borderBottom: '1px solid #2a2a2a', background: '#080808' }}>
          <div className="max-w-6xl mx-auto px-6 py-16">
            {/* Section header */}
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-3">
                <span style={{ width: '60px', height: '1px', background: '#7eb8a4', display: 'block' }} />
                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7eb8a4' }}>
                  Poems
                </span>
              </div>
              <Link href="/poems">
                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', letterSpacing: '0.08em', color: '#4a4040', cursor: 'pointer' }}>
                  All poems →
                </span>
              </Link>
            </div>

            {/* Poem cards — horizontal scroll on mobile, grid on desktop */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px" style={{ background: '#1a1a1a' }}>
              {poems.map((poem, i) => (
                <Link href={`/post/${poem.slug}`} key={poem.id}>
                  <div
                    style={{
                      background: '#080808',
                      padding: '2rem 1.75rem',
                      cursor: 'pointer',
                      minHeight: '220px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'background 0.2s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#0f0f0f')}
                    onMouseLeave={e => (e.currentTarget.style.background = '#080808')}
                  >
                    <div>
                      {/* Roman numeral decoration */}
                      <div style={{
                        fontFamily: 'Playfair Display, Georgia, serif',
                        fontSize: '0.75rem',
                        color: '#7eb8a4',
                        opacity: 0.5,
                        marginBottom: '1rem',
                        letterSpacing: '0.08em',
                      }}>
                        {['I', 'II', 'III', 'IV'][i]}
                      </div>
                      <h3 style={{
                        fontFamily: 'Playfair Display, Georgia, serif',
                        fontSize: '1.1rem',
                        fontWeight: 400,
                        color: '#e8e0d0',
                        lineHeight: 1.3,
                        marginBottom: '0.75rem',
                      }}>
                        {poem.title}
                      </h3>
                      <p style={{
                        fontFamily: 'Source Serif 4, Georgia, serif',
                        fontSize: '0.85rem',
                        color: '#6a6060',
                        lineHeight: 1.6,
                        fontStyle: 'italic',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}>
                        {poem.excerpt}
                      </p>
                    </div>
                    <div style={{
                      marginTop: '1.5rem',
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '0.58rem',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: '#7eb8a4',
                    }}>
                      Read →
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section>
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="max-w-xl mx-auto">
            <NewsletterSignup />
          </div>
        </div>
      </section>

    </Layout>
  );
}
