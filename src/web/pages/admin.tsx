import { useEffect, useState, useRef } from "react";
import { Link } from "wouter";
import { api, Post, formatDate } from "@/lib/api";

type View = 'list' | 'new' | 'edit';

const emptyForm = {
  title: '',
  slug: '',
  excerpt: '',
  body: '',
  category: 'essay',
  tags: '',
  status: 'draft',
  coverImage: '',
};

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').trim();
}

export default function AdminPage() {
  const [view, setView] = useState<View>('list');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [preview, setPreview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{ url: string; name: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const loadPosts = async () => {
    setLoading(true);
    const all = await Promise.all([
      api.getPosts({ status: 'published' }),
      api.getPosts({ status: 'draft' }),
    ]);
    setPosts([...all[0], ...all[1]].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    setLoading(false);
  };

  useEffect(() => { loadPosts(); }, []);

  const startNew = () => {
    setForm(emptyForm);
    setEditId(null);
    setView('new');
    setSaved(false);
  };

  const startEdit = (post: Post) => {
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      body: post.body,
      category: post.category,
      tags: post.tags,
      status: post.status,
      coverImage: post.coverImage,
    });
    setEditId(post.id);
    setView('edit');
    setSaved(false);
  };

  const handleSave = async (status?: string) => {
    setSaving(true);
    const data = { ...form, status: status || form.status };
    if (!data.slug) data.slug = slugify(data.title);
    if (editId) {
      await api.updatePost(editId, data);
    } else {
      const created = await api.createPost(data);
      setEditId(created.id);
      setView('edit');
    }
    setSaved(true);
    setSaving(false);
    await loadPosts();
    setTimeout(() => setSaved(false), 2500);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json() as { url: string; error?: string };
      if (data.error) { alert(data.error); return; }
      setUploadedFiles(prev => [...prev, { url: data.url, name: file.name }]);
      // Also set as cover image if none set yet
      if (!form.coverImage) setForm(f => ({ ...f, coverImage: data.url }));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const insertImageIntoBody = (url: string, name: string) => {
    const md = `\n![${name}](${url})\n`;
    const ta = bodyRef.current;
    if (ta) {
      const start = ta.selectionStart ?? form.body.length;
      const end = ta.selectionEnd ?? form.body.length;
      const newBody = form.body.slice(0, start) + md + form.body.slice(end);
      setForm(f => ({ ...f, body: newBody }));
      setTimeout(() => { ta.focus(); ta.setSelectionRange(start + md.length, start + md.length); }, 0);
    } else {
      setForm(f => ({ ...f, body: f.body + md }));
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this post?')) return;
    await api.deletePost(id);
    await loadPosts();
    if (editId === id) setView('list');
  };

  const filtered = posts.filter(p => filterStatus === 'all' || p.status === filterStatus);

  const adminBg = '#060606';
  const panelBg = '#0e0e0e';
  const borderCol = '#1e1e1e';

  const inputStyle: React.CSSProperties = {
    background: '#0a0a0a',
    border: `1px solid ${borderCol}`,
    color: '#e8e0d0',
    fontFamily: 'Source Serif 4, Georgia, serif',
    fontSize: '0.95rem',
    padding: '0.7rem 0.9rem',
    outline: 'none',
    width: '100%',
    transition: 'border-color 0.2s',
  };

  const labelStyle: React.CSSProperties = {
    fontFamily: 'DM Mono, monospace',
    fontSize: '0.6rem',
    letterSpacing: '0.12em',
    textTransform: 'uppercase' as const,
    color: '#4a4040',
    display: 'block',
    marginBottom: '0.4rem',
  };

  return (
    <div style={{ minHeight: '100vh', background: adminBg, color: '#e8e0d0', display: 'flex', flexDirection: 'column' }}>
      {/* Admin Header */}
      <header style={{ borderBottom: `1px solid ${borderCol}`, padding: '0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.5rem' }}>
          <div className="flex items-center gap-6">
            <Link href="/">
              <span style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1rem', color: '#e8e0d0', cursor: 'pointer', fontStyle: 'italic' }}>
                Amanda Hines
              </span>
            </Link>
            <span style={{ color: borderCol }}>›</span>
            <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#c9a84c' }}>
              CMS
            </span>
          </div>
          <div className="flex items-center gap-3">
            {(view === 'new' || view === 'edit') && (
              <button onClick={() => setView('list')} style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#4a4040', background: 'none', border: 'none', cursor: 'pointer' }}>
                ← All Posts
              </button>
            )}
            {view === 'list' && (
              <button onClick={startNew} style={{
                background: '#c9a84c',
                color: '#080808',
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.65rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                padding: '0.5rem 1rem',
                border: 'none',
                cursor: 'pointer',
              }}>
                + New Post
              </button>
            )}
          </div>
        </div>
      </header>

      <div style={{ flex: 1, display: 'flex' }}>
        {/* List View */}
        {view === 'list' && (
          <div style={{ flex: 1, padding: '2rem 1.5rem', maxWidth: '900px', margin: '0 auto', width: '100%' }}>
            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[
                { label: 'Total', value: posts.length, filter: 'all' },
                { label: 'Published', value: posts.filter(p => p.status === 'published').length, filter: 'published' },
                { label: 'Drafts', value: posts.filter(p => p.status === 'draft').length, filter: 'draft' },
              ].map(s => (
                <button key={s.filter} onClick={() => setFilterStatus(s.filter as any)} style={{
                  background: filterStatus === s.filter ? '#1a1a1a' : panelBg,
                  border: `1px solid ${filterStatus === s.filter ? '#c9a84c55' : borderCol}`,
                  padding: '1rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}>
                  <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1.8rem', color: filterStatus === s.filter ? '#c9a84c' : '#e8e0d0', fontWeight: 600 }}>{s.value}</div>
                  <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#4a4040' }}>{s.label}</div>
                </button>
              ))}
            </div>

            {/* Post list */}
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem', fontFamily: 'DM Mono, monospace', fontSize: '0.72rem', color: '#4a4040' }}>Loading...</div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem', border: `1px dashed ${borderCol}` }}>
                <div style={{ fontFamily: 'Source Serif 4, Georgia, serif', color: '#4a4040', marginBottom: '1rem' }}>No posts yet.</div>
                <button onClick={startNew} style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.1em', color: '#c9a84c', border: '1px solid #c9a84c', padding: '0.5rem 1rem', background: 'none', cursor: 'pointer' }}>
                  Write your first post
                </button>
              </div>
            ) : (
              <div style={{ border: `1px solid ${borderCol}` }}>
                {filtered.map((post, i) => (
                  <div key={post.id} style={{
                    borderBottom: i < filtered.length - 1 ? `1px solid ${borderCol}` : 'none',
                    padding: '1rem 1.25rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    background: panelBg,
                    transition: 'background 0.15s',
                  }}
                  className="hover:bg-[#141414]"
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="flex items-center gap-2 mb-1">
                        <span style={{
                          fontFamily: 'DM Mono, monospace',
                          fontSize: '0.58rem',
                          letterSpacing: '0.1em',
                          textTransform: 'uppercase',
                          color: post.status === 'published' ? '#5a9a5a' : '#8a6a30',
                          border: `1px solid ${post.status === 'published' ? '#5a9a5a44' : '#8a6a3044'}`,
                          padding: '0.1rem 0.4rem',
                        }}>{post.status}</span>
                        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.58rem', color: post.category === 'essay' ? '#c9a84c' : '#8b6bb1', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                          {post.category}
                        </span>
                      </div>
                      <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1rem', color: '#e8e0d0', lineHeight: 1.3, marginBottom: '0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {post.title}
                      </div>
                      <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.58rem', color: '#4a4040' }}>
                        {formatDate(post.createdAt)} · {post.readingTime} min
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {post.status === 'published' && (
                        <a href={`/post/${post.slug}`} target="_blank" rel="noreferrer" style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', color: '#4a4040', textDecoration: 'none', padding: '0.3rem 0.6rem', border: `1px solid ${borderCol}` }}>
                          View
                        </a>
                      )}
                      <button onClick={() => startEdit(post)} style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', color: '#c9a84c', background: 'none', border: `1px solid #c9a84c44`, padding: '0.3rem 0.6rem', cursor: 'pointer' }}>
                        Edit
                      </button>
                      <button onClick={() => handleDelete(post.id)} style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', color: '#7a4040', background: 'none', border: `1px solid #7a404044`, padding: '0.3rem 0.6rem', cursor: 'pointer' }}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Editor View */}
        {(view === 'new' || view === 'edit') && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {/* Editor toolbar */}
            <div style={{ borderBottom: `1px solid ${borderCol}`, padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: panelBg }}>
              <div className="flex items-center gap-4">
                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#4a4040' }}>
                  {view === 'new' ? 'New Post' : 'Editing'}
                </span>
                {saved && (
                  <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', color: '#5a9a5a', letterSpacing: '0.08em' }}>
                    ✓ Saved
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreview(!preview)}
                  style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: preview ? '#c9a84c' : '#4a4040', background: 'none', border: `1px solid ${preview ? '#c9a84c44' : borderCol}`, padding: '0.4rem 0.8rem', cursor: 'pointer' }}>
                  {preview ? 'Edit' : 'Preview'}
                </button>
                <button
                  onClick={() => handleSave('draft')}
                  disabled={saving}
                  style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#8a8070', background: 'none', border: `1px solid ${borderCol}`, padding: '0.4rem 0.8rem', cursor: 'pointer', opacity: saving ? 0.5 : 1 }}>
                  Save Draft
                </button>
                <button
                  onClick={() => handleSave('published')}
                  disabled={saving}
                  style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#080808', background: '#c9a84c', border: 'none', padding: '0.4rem 0.8rem', cursor: 'pointer', opacity: saving ? 0.5 : 1 }}>
                  {saving ? 'Saving...' : 'Publish'}
                </button>
              </div>
            </div>

            <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
              {/* Left: Meta fields */}
              {!preview && (
                <div style={{ width: '260px', borderRight: `1px solid ${borderCol}`, padding: '1.25rem', overflowY: 'auto', background: panelBg, flexShrink: 0 }}>
                  <div className="flex flex-col gap-4">
                    <div>
                      <label style={labelStyle}>Category</label>
                      <select
                        value={form.category}
                        onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                        style={{ ...inputStyle, appearance: 'none' }}
                      >
                        <option value="essay">Essay</option>
                        <option value="story">Short Story</option>
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>Status</label>
                      <select
                        value={form.status}
                        onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                        style={{ ...inputStyle, appearance: 'none' }}
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>URL Slug</label>
                      <input
                        type="text"
                        value={form.slug}
                        onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                        placeholder="auto-generated"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Tags (comma-separated)</label>
                      <input
                        type="text"
                        value={form.tags}
                        onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
                        placeholder="memory, loss, identity"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Excerpt</label>
                      <textarea
                        value={form.excerpt}
                        onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))}
                        rows={4}
                        placeholder="Short description shown in listings..."
                        style={{ ...inputStyle, resize: 'vertical' }}
                      />
                    </div>

                    {/* ---- File Upload ---- */}
                    <div style={{ paddingTop: '0.5rem', borderTop: `1px solid ${borderCol}` }}>
                      <label style={labelStyle}>Images</label>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleUpload}
                        style={{ display: 'none' }}
                        id="file-upload-input"
                      />
                      <label
                        htmlFor="file-upload-input"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.5rem',
                          border: `1px dashed ${borderCol}`,
                          padding: '0.75rem',
                          cursor: uploading ? 'wait' : 'pointer',
                          fontFamily: 'DM Mono, monospace',
                          fontSize: '0.62rem',
                          letterSpacing: '0.08em',
                          textTransform: 'uppercase',
                          color: uploading ? '#4a4040' : '#8a8070',
                          transition: 'border-color 0.2s, color 0.2s',
                          background: '#0a0a0a',
                        }}
                        onMouseEnter={e => { if (!uploading) { (e.currentTarget as HTMLElement).style.borderColor = '#c9a84c'; (e.currentTarget as HTMLElement).style.color = '#c9a84c'; } }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = borderCol; (e.currentTarget as HTMLElement).style.color = uploading ? '#4a4040' : '#8a8070'; }}
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                          <polyline points="17 8 12 3 7 8"/>
                          <line x1="12" y1="3" x2="12" y2="15"/>
                        </svg>
                        {uploading ? 'Uploading...' : 'Upload Image'}
                      </label>

                      {/* Uploaded files list */}
                      {uploadedFiles.length > 0 && (
                        <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          {uploadedFiles.map((f, i) => (
                            <div key={i} style={{
                              background: '#0a0a0a',
                              border: `1px solid ${borderCol}`,
                              overflow: 'hidden',
                            }}>
                              <img
                                src={f.url}
                                alt={f.name}
                                style={{ width: '100%', height: '80px', objectFit: 'cover', display: 'block' }}
                              />
                              <div style={{ padding: '0.4rem 0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}>
                                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.55rem', color: '#4a4040', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                                  {f.name}
                                </span>
                                <button
                                  onClick={() => insertImageIntoBody(f.url, f.name)}
                                  style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.55rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: '#c9a84c', background: 'none', border: `1px solid #c9a84c44`, padding: '0.2rem 0.45rem', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}
                                >
                                  Insert
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {editId && (
                      <div style={{ paddingTop: '1rem', borderTop: `1px solid ${borderCol}` }}>
                        <button onClick={() => handleDelete(editId)} style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#7a4040', background: 'none', border: `1px solid #7a404044`, padding: '0.4rem 0.8rem', cursor: 'pointer', width: '100%' }}>
                          Delete Post
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Right: Main writing area */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
                {preview ? (
                  <div style={{ padding: '3rem 4rem', maxWidth: '750px' }}>
                    <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: form.category === 'essay' ? '#c9a84c' : '#8b6bb1', marginBottom: '1rem' }}>
                      {form.category} — Preview
                    </div>
                    <h1 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '2.5rem', color: '#e8e0d0', lineHeight: 1.2, marginBottom: '1.5rem', fontWeight: 600 }}>
                      {form.title || 'Untitled'}
                    </h1>
                    {form.excerpt && (
                      <p style={{ fontFamily: 'Source Serif 4, Georgia, serif', fontSize: '1.1rem', color: '#8a8070', lineHeight: 1.75, fontStyle: 'italic', borderLeft: '3px solid #c9a84c', paddingLeft: '1.25rem', marginBottom: '2rem' }}>
                        {form.excerpt}
                      </p>
                    )}
                    <div
                      className="prose-dark"
                      dangerouslySetInnerHTML={{ __html: (typeof marked.parse(form.body) === 'string' ? marked.parse(form.body) : '') as string }}
                    />
                  </div>
                ) : (
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '1.5rem 2rem' }}>
                    {/* Title */}
                    <input
                      type="text"
                      value={form.title}
                      onChange={e => {
                        const t = e.target.value;
                        setForm(f => ({ ...f, title: t, slug: f.slug || slugify(t) }));
                      }}
                      placeholder="Title"
                      style={{
                        fontFamily: 'Playfair Display, Georgia, serif',
                        fontSize: '2rem',
                        fontWeight: 600,
                        color: '#e8e0d0',
                        background: 'transparent',
                        border: 'none',
                        outline: 'none',
                        width: '100%',
                        borderBottom: `1px solid ${borderCol}`,
                        paddingBottom: '1rem',
                        marginBottom: '1.25rem',
                      }}
                    />
                    {/* Body */}
                    <textarea
                      ref={bodyRef}
                      value={form.body}
                      onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
                      placeholder="Write in Markdown...&#10;&#10;# Heading&#10;&#10;Start writing your essay or story here. Use **bold**, *italic*, and ## subheadings. Horizontal rules (---) separate scenes in fiction."
                      style={{
                        flex: 1,
                        fontFamily: 'Source Serif 4, Georgia, serif',
                        fontSize: '1rem',
                        color: '#c8bfb0',
                        background: 'transparent',
                        border: 'none',
                        outline: 'none',
                        resize: 'none',
                        lineHeight: 1.85,
                        minHeight: '60vh',
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Need to import marked here
import { marked } from "marked";
