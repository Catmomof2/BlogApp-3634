import { useEffect, useState } from "react";
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { api, Post, formatDate } from "@/lib/api";

export default function PoemsPage() {
  const [poems, setPoems] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getPosts({ status: "published" }).then(data => {
      setPoems(data.filter(p => p.category === "poem"));
      setLoading(false);
    });
  }, []);

  return (
    <Layout>
      {/* Header */}
      <section style={{ borderBottom: "1px solid #2a2a2a", padding: "5rem 0 4rem" }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl">
            <div style={{
              fontFamily: "DM Mono, monospace",
              fontSize: "0.65rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#7eb8a4",
              marginBottom: "1.25rem",
            }}>
              Poems
            </div>
            <h1 style={{
              fontFamily: "Playfair Display, Georgia, serif",
              fontSize: "clamp(2rem, 5vw, 3.5rem)",
              fontWeight: 400,
              color: "#e8e0d0",
              lineHeight: 1.15,
              marginBottom: "1.25rem",
            }}>
              Words arranged<br />
              <em style={{ color: "#7eb8a4" }}>carefully.</em>
            </h1>
            <p style={{
              fontFamily: "Source Serif 4, Georgia, serif",
              fontSize: "1rem",
              color: "#8a8070",
              lineHeight: 1.75,
              maxWidth: "480px",
            }}>
              Short poems about attention, absence, and the way ordinary things carry extraordinary weight.
            </p>
          </div>
        </div>
      </section>

      {/* Poem list */}
      <section>
        <div className="max-w-6xl mx-auto px-6 py-16">
          {loading ? (
            <p style={{ fontFamily: "DM Mono, monospace", fontSize: "0.72rem", color: "#4a4040" }}>Loading…</p>
          ) : poems.length === 0 ? (
            <p style={{ fontFamily: "Source Serif 4, Georgia, serif", color: "#8a8070" }}>No poems yet.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-px" style={{ border: "1px solid #1e1e1e", background: "#1e1e1e" }}>
              {poems.map(poem => (
                <Link href={`/post/${poem.slug}`} key={poem.id}>
                  <div style={{
                    background: "#0a0a0a",
                    padding: "2.5rem",
                    cursor: "pointer",
                    transition: "background 0.2s",
                  }}
                    onMouseEnter={e => (e.currentTarget.style.background = "#111")}
                    onMouseLeave={e => (e.currentTarget.style.background = "#0a0a0a")}
                  >
                    <div style={{
                      fontFamily: "DM Mono, monospace",
                      fontSize: "0.6rem",
                      letterSpacing: "0.1em",
                      color: "#7eb8a4",
                      marginBottom: "0.75rem",
                      textTransform: "uppercase",
                    }}>
                      {formatDate(poem.createdAt)}
                    </div>
                    <h2 style={{
                      fontFamily: "Playfair Display, Georgia, serif",
                      fontSize: "1.25rem",
                      fontWeight: 400,
                      color: "#e8e0d0",
                      marginBottom: "0.75rem",
                      lineHeight: 1.25,
                    }}>
                      {poem.title}
                    </h2>
                    <p style={{
                      fontFamily: "Source Serif 4, Georgia, serif",
                      fontSize: "0.9rem",
                      color: "#8a8070",
                      lineHeight: 1.65,
                      fontStyle: "italic",
                    }}>
                      {poem.excerpt}
                    </p>
                    <div style={{
                      marginTop: "1.5rem",
                      fontFamily: "DM Mono, monospace",
                      fontSize: "0.6rem",
                      color: "#7eb8a4",
                      letterSpacing: "0.08em",
                    }}>
                      Read poem →
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
