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
  const rest = posts.slice(1, 5);
  const essays = posts.filter(p => p.category === 'essay').slice(0, 3);
  const stories = posts.filter(p => p.category === 'story').slice(0, 3);

  return (
    <Layout>
      {/* Hero */}
      <section style={{ borderBottom: '1px solid #2a2a2a', padding: '6rem 0 5rem' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-3xl animate-fade-in-up">
            <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#c9a84c', marginBottom: '1.5rem' }}>
              Essays & Short Stories
            </div>
            <h1 style={{
              fontFamily: 'Playfair Display, Georgia, serif',
              fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
              fontWeight: 400,
              color: '#e8e0d0',
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              marginBottom: '1.5rem',
            }}>
              Writing that lives<br />
              <em style={{ color: '#c9a84c', fontStyle: 'italic' }}>in the quiet</em><br />
              between things.
            </h1>
            <p style={{
              fontFamily: 'Source Serif 4, Georgia, serif',
              fontSize: '1.1rem',
              color: '#8a8070',
              lineHeight: 1.75,
              maxWidth: '520px',
            }}>
              I'm Amanda Hines. I write essays about memory, solitude, and the way ordinary life accumulates meaning — and stories about the people we become when no one's watching.
            </p>
            <div className="flex items-center gap-6 mt-8">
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
                  Read Essays →
                </span>
              </Link>
              <Link href="/stories">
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
                  Read Stories →
                </span>
              </Link>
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
                  {essays.map((post, i) => (
                    <Link href={`/post/${post.slug}`} key={post.id}>
                      <div style={{
                        padding: '1.25rem 0',
                        borderBottom: '1px solid #1a1a1a',
                        cursor: 'pointer',
                      }} className="group">
                        <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', color: '#4a4040', marginBottom: '0.4rem' }}>
                          {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div style={{
                          fontFamily: 'Playfair Display, Georgia, serif',
                          fontSize: '1.05rem',
                          color: '#e8e0d0',
                          transition: 'color 0.2s',
                          lineHeight: 1.35,
                        }} className="group-hover:text-[#c9a84c]">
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
                      <div style={{
                        padding: '1.25rem 0',
                        borderBottom: '1px solid #1a1a1a',
                        cursor: 'pointer',
                      }} className="group">
                        <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', color: '#4a4040', marginBottom: '0.4rem' }}>
                          {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div style={{
                          fontFamily: 'Playfair Display, Georgia, serif',
                          fontSize: '1.05rem',
                          color: '#e8e0d0',
                          transition: 'color 0.2s',
                          lineHeight: 1.35,
                        }} className="group-hover:text-[#8b6bb1]">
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
