import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import PostCard from "@/components/PostCard";
import { api, Post } from "@/lib/api";

interface Props {
  category: 'essay' | 'story';
}

export default function ArchivePage({ category }: Props) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getPosts({ status: 'published', category }),
      api.getTags(),
    ]).then(([postsData, tagsData]) => {
      setPosts(postsData);
      // Filter tags that appear in this category's posts
      const postTags = new Set<string>();
      postsData.forEach(p => p.tags.split(',').map(t => t.trim()).filter(Boolean).forEach(t => postTags.add(t)));
      setTags(tagsData.filter(t => postTags.has(t)));
      setLoading(false);
    });
  }, [category]);

  const filtered = activeTag
    ? posts.filter(p => p.tags.split(',').map(t => t.trim()).includes(activeTag))
    : posts;

  const isEssay = category === 'essay';
  const accentColor = isEssay ? '#c9a84c' : '#8b6bb1';
  const title = isEssay ? 'Essays' : 'Short Stories';
  const subtitle = isEssay
    ? 'Personal essays on memory, culture, and the texture of everyday life.'
    : 'Fiction exploring the lives of ordinary people in extraordinary moments.';

  return (
    <Layout>
      {/* Page header */}
      <section style={{ borderBottom: '1px solid #2a2a2a', padding: '5rem 0 4rem' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: accentColor, marginBottom: '1rem' }}>
            Archive
          </div>
          <h1 style={{
            fontFamily: 'Playfair Display, Georgia, serif',
            fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
            fontWeight: 400,
            color: '#e8e0d0',
            lineHeight: 1.15,
            marginBottom: '1rem',
          }}>
            {title}
          </h1>
          <p style={{ fontFamily: 'Source Serif 4, Georgia, serif', fontSize: '1rem', color: '#8a8070', lineHeight: 1.7, maxWidth: '480px' }}>
            {subtitle}
          </p>
        </div>
      </section>

      {/* Tag filters */}
      {tags.length > 0 && (
        <section style={{ borderBottom: '1px solid #2a2a2a', padding: '1.25rem 0' }}>
          <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center gap-2">
            <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.62rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#4a4040', marginRight: '0.5rem' }}>
              Filter:
            </span>
            <button
              onClick={() => setActiveTag(null)}
              className={`tag-pill ${activeTag === null ? 'active' : ''}`}
            >
              All
            </button>
            {tags.map(tag => (
              <button
                key={tag}
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                className={`tag-pill ${activeTag === tag ? 'active' : ''}`}
              >
                {tag}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Posts */}
      <section>
        <div className="max-w-6xl mx-auto px-6 py-12">
          {loading ? (
            <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.72rem', color: '#4a4040', textAlign: 'center', padding: '4rem 0' }}>
              Loading...
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ fontFamily: 'Source Serif 4, Georgia, serif', color: '#8a8070', textAlign: 'center', padding: '4rem 0' }}>
              {activeTag ? `No ${category === 'essay' ? 'essays' : 'stories'} tagged "${activeTag}".` : `No ${category === 'essay' ? 'essays' : 'stories'} published yet.`}
            </div>
          ) : (
            <div>
              {/* Large featured first post */}
              {filtered[0] && (
                <PostCard post={filtered[0]} featured />
              )}
              {/* Grid of rest */}
              {filtered.length > 1 && (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
                  {filtered.slice(1).map(post => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
