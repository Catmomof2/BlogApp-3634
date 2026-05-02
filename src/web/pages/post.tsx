import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import Layout from "@/components/Layout";
import NewsletterSignup from "@/components/NewsletterSignup";
import { api, Post, formatDate } from "@/lib/api";
import { marked } from "marked";

interface Props {
  slug: string;
}

export default function PostPage({ slug }: Props) {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [, navigate] = useLocation();

  useEffect(() => {
    setLoading(true);
    api.getPost(slug).then(data => {
      if ((data as any).error) {
        setNotFound(true);
      } else {
        setPost(data);
      }
      setLoading(false);
    });
  }, [slug]);

  if (loading) {
    return (
      <Layout>
        <div style={{ textAlign: 'center', padding: '8rem 0', fontFamily: 'DM Mono, monospace', fontSize: '0.72rem', color: '#4a4040' }}>
          Loading...
        </div>
      </Layout>
    );
  }

  if (notFound || !post) {
    return (
      <Layout>
        <div style={{ textAlign: 'center', padding: '8rem 0' }}>
          <h1 style={{ fontFamily: 'Playfair Display, Georgia, serif', color: '#e8e0d0', fontSize: '2rem', marginBottom: '1rem' }}>Not Found</h1>
          <Link href="/">
            <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.72rem', color: '#c9a84c', cursor: 'pointer' }}>← Back home</span>
          </Link>
        </div>
      </Layout>
    );
  }

  const isEssay = post.category === 'essay';
  const accentColor = isEssay ? '#c9a84c' : '#8b6bb1';
  const tags = post.tags.split(',').map(t => t.trim()).filter(Boolean);
  const renderedBody = marked.parse(post.body || '') as string;

  return (
    <Layout>
      {/* Article header */}
      <header style={{ borderBottom: '1px solid #2a2a2a', padding: '5rem 0 4rem' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-3xl">
            {/* Back link */}
            <div style={{ marginBottom: '2rem' }}>
              <button onClick={() => navigate(isEssay ? '/essays' : '/stories')}
                style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#4a4040', background: 'none', border: 'none', cursor: 'pointer' }}>
                ← {isEssay ? 'Essays' : 'Stories'}
              </button>
            </div>

            {/* Category badge */}
            <div className="flex items-center gap-3 mb-4">
              <span style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.65rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: accentColor,
                border: `1px solid ${accentColor}55`,
                padding: '0.2rem 0.6rem',
              }}>
                {post.category}
              </span>
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', color: '#4a4040' }}>
                {formatDate(post.createdAt)}
              </span>
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', color: '#4a4040' }}>
                {post.readingTime} min read
              </span>
            </div>

            {/* Title */}
            <h1 style={{
              fontFamily: 'Playfair Display, Georgia, serif',
              fontSize: 'clamp(2rem, 5vw, 3rem)',
              fontWeight: 600,
              color: '#e8e0d0',
              lineHeight: 1.2,
              marginBottom: '1.5rem',
              letterSpacing: '-0.01em',
            }}>
              {post.title}
            </h1>

            {/* Excerpt */}
            <p style={{
              fontFamily: 'Source Serif 4, Georgia, serif',
              fontSize: '1.1rem',
              color: '#8a8070',
              lineHeight: 1.75,
              fontStyle: 'italic',
              borderLeft: `3px solid ${accentColor}`,
              paddingLeft: '1.25rem',
            }}>
              {post.excerpt}
            </p>
          </div>
        </div>
      </header>

      {/* Article body */}
      <article>
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="max-w-2xl prose-dark"
            dangerouslySetInnerHTML={{ __html: renderedBody }}
          />
        </div>
      </article>

      {/* Tags */}
      {tags.length > 0 && (
        <div style={{ borderTop: '1px solid #2a2a2a', padding: '2rem 0' }}>
          <div className="max-w-6xl mx-auto px-6 max-w-2xl">
            <div className="flex flex-wrap gap-2">
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', color: '#4a4040', marginRight: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Tags:
              </span>
              {tags.map(tag => (
                <Link href={isEssay ? `/essays?tag=${tag}` : `/stories?tag=${tag}`} key={tag}>
                  <span className="tag-pill cursor-pointer">{tag}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Newsletter */}
      <section style={{ borderTop: '1px solid #2a2a2a', padding: '5rem 0' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-xl">
            <NewsletterSignup />
          </div>
        </div>
      </section>
    </Layout>
  );
}
