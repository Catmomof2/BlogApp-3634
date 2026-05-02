import { Link } from "wouter";
import { Post, formatDate } from "@/lib/api";

interface Props {
  post: Post;
  featured?: boolean;
}

export default function PostCard({ post, featured = false }: Props) {
  const tags = post.tags.split(',').map(t => t.trim()).filter(Boolean);

  if (featured) {
    return (
      <Link href={`/post/${post.slug}`}>
        <article style={{
          borderTop: '1px solid #2a2a2a',
          padding: '2.5rem 0',
          cursor: 'pointer',
          transition: 'all 0.2s',
        }}
        className="group"
        >
          <div className="flex items-start justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.65rem',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: post.category === 'essay' ? '#c9a84c' : '#8b6bb1',
                  border: `1px solid ${post.category === 'essay' ? '#c9a84c55' : '#8b6bb155'}`,
                  padding: '0.15rem 0.5rem',
                }}>
                  {post.category}
                </span>
                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', color: '#4a4040', letterSpacing: '0.05em' }}>
                  {formatDate(post.createdAt)}
                </span>
              </div>
              <h2 style={{
                fontFamily: 'Playfair Display, Georgia, serif',
                fontSize: featured ? '1.8rem' : '1.3rem',
                fontWeight: 600,
                color: '#e8e0d0',
                lineHeight: 1.25,
                marginBottom: '0.75rem',
                transition: 'color 0.2s',
              }} className="group-hover:text-[#c9a84c]">
                {post.title}
              </h2>
              <p style={{
                fontFamily: 'Source Serif 4, Georgia, serif',
                fontSize: '0.95rem',
                color: '#8a8070',
                lineHeight: 1.7,
                marginBottom: '1rem',
              }}>
                {post.excerpt}
              </p>
              <div className="flex flex-wrap gap-2">
                {tags.slice(0, 3).map(t => (
                  <span key={t} className="tag-pill">{t}</span>
                ))}
              </div>
            </div>
            <div style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: '0.65rem',
              color: '#4a4040',
              letterSpacing: '0.05em',
              whiteSpace: 'nowrap',
              marginTop: '0.25rem',
            }}>
              {post.readingTime} min read
            </div>
          </div>
        </article>
      </Link>
    );
  }

  return (
    <Link href={`/post/${post.slug}`}>
      <article style={{
        background: '#111111',
        border: '1px solid #2a2a2a',
        padding: '1.75rem',
        cursor: 'pointer',
        transition: 'border-color 0.2s',
      }}
      className="group hover:border-[#c9a84c55]"
      >
        <div className="flex items-center gap-3 mb-3">
          <span style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.62rem',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: post.category === 'essay' ? '#c9a84c' : '#8b6bb1',
          }}>
            {post.category}
          </span>
          <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', color: '#4a4040' }}>
            {formatDate(post.createdAt)}
          </span>
        </div>
        <h3 style={{
          fontFamily: 'Playfair Display, Georgia, serif',
          fontSize: '1.2rem',
          fontWeight: 600,
          color: '#e8e0d0',
          lineHeight: 1.3,
          marginBottom: '0.6rem',
          transition: 'color 0.2s',
        }} className="group-hover:text-[#c9a84c]">
          {post.title}
        </h3>
        <p style={{
          fontFamily: 'Source Serif 4, Georgia, serif',
          fontSize: '0.9rem',
          color: '#8a8070',
          lineHeight: 1.65,
          marginBottom: '1rem',
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {post.excerpt}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {tags.slice(0, 2).map(t => (
              <span key={t} className="tag-pill">{t}</span>
            ))}
          </div>
          <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', color: '#4a4040' }}>
            {post.readingTime}m
          </span>
        </div>
      </article>
    </Link>
  );
}
